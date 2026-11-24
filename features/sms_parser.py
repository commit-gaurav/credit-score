"""Local on-device Bank SMS & Email Alert Ingestion Engine for AltScore AI.

Implements privacy-first, on-device parsing of Indian bank transactional SMS and emails:
1. Strict Header Whitelist: Whitelists registered Indian financial headers (e.g., HDFCBK,
   SBIINB, ICICIB, AXISBK, PAYTM). Discards any personal message originating from a 10-digit
   mobile number (+91...).
2. Regex Information Extraction: Extracts transaction amount (INR/Rs./₹), date, debit/credit
   type, and masked account number (XX1234).
3. Time-Delta Cadence Clustering: Detects unlabelled periodic transactions repeating every
   7±2 days (weekly gig settlements) or 30±4 days (monthly bills/rent) and flags them as recurring.
4. Multi-Account Isolation: Groups and filters transactions strictly by masked account number.

Zero cloud API calls. All parsing happens 100% locally in-memory.
"""

from datetime import datetime
import re
from typing import Any, Dict, List, Optional, Set, Tuple

# Registered Indian Bank & FinTech TRAI Header Tokens (Uppercase)
REGISTERED_BANK_HEADERS: Set[str] = {
    "HDFCBK", "HDFC", "SBIINB", "SBIPSG", "SBI", "SBICRD",
    "ICICIB", "ICICIBK", "ICICI", "AXISBK", "AXIS",
    "KOTAKB", "KOTAK", "PAYTM", "PYTM", "AIRTEL",
    "INDUSI", "INDUS", "PNBSMS", "PNB", "IDFCFB", "IDFC",
    "YESBNK", "YESBANK", "CANBNK", "BOIIND", "UNIONB",
    "BOBTXN", "BARODA", "FEDERAL", "SCISMS", "CITIBK"
}

# Regex for detecting 10-digit Indian personal phone numbers
PERSONAL_PHONE_REGEX = re.compile(r"(?:(?:\+?91[\s-]?)?[6-9]\d{9})\b")

# Regex to identify Indian TRAI sender headers like 'AD-HDFCBK' or 'VK-SBIINB'
SENDER_HEADER_REGEX = re.compile(r"\b([A-Za-z]{2}-([A-Za-z]{3,8}))\b|\b([A-Za-z]{4,8})\b")

# Financial transaction keyword patterns
AMOUNT_REGEX = re.compile(
    r"(?:(?:Rs\.?|INR|₹)\s*([0-9,]+(?:\.[0-9]{1,2})?))|"
    r"(?:(?:debited|credited|spent|withdrawn|transferred)\s*(?:by|with|of)?\s*(?:Rs\.?|INR|₹)?\s*([0-9,]+(?:\.[0-9]{1,2})?))",
    re.IGNORECASE,
)

ACCOUNT_REGEX = re.compile(
    r"(?:A/c|account|acct|card)[\s\w.:]*[*Xx]+([0-9]{3,4})|"
    r"ending(?:\s+in)?\s*[*Xx]*([0-9]{3,4})|"
    r"[*Xx]{2,}([0-9]{3,4})",
    re.IGNORECASE,
)

DATE_REGEX = re.compile(
    r"\b([0-3]?[0-9][-/.](?:[0-1]?[0-9]|[A-Za-z]{3})[-/.](?:20\d{2}|\d{2}))\b|"
    r"\b(20\d{2}[-/][0-1][0-9][-/][0-3][0-9])\b"
)

MONTH_MAP = {
    "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
    "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12
}


def is_personal_message(text: str) -> bool:
    """Check if message is from a personal 10-digit mobile number or personal chat.

    Args:
        text: Raw SMS message line or header block.

    Returns:
        bool: True if identified as a personal mobile number or informal chat.
    """
    # Look for explicit personal sender indicators like "From: +9198200..." or "Sender: 9876543210"
    first_line = text.strip().split("\n")[0]
    if PERSONAL_PHONE_REGEX.search(first_line):
        return True

    # If message starts with a 10-digit phone number
    stripped = text.strip()
    if PERSONAL_PHONE_REGEX.match(stripped):
        return True

    return False


def identify_bank_header(text: str) -> Optional[str]:
    """Identify and validate registered Indian bank TRAI header.

    Examples:
        'AD-HDFCBK: Rs 500 debited...' -> 'HDFCBK'
        'From: VK-SBIINB\nDear Customer...' -> 'SBIINB'
        'PAYTM: Received Rs 200...' -> 'PAYTM'
        'From: +91-9820012345...' -> None (personal sender)

    Args:
        text: SMS message text or header.

    Returns:
        Optional[str]: Normalized header token if valid bank header, else None.
    """
    if is_personal_message(text):
        return None

    # Search for TRAI prefix (e.g. AD-HDFCBK or standalone HDFCBK)
    for match in SENDER_HEADER_REGEX.finditer(text):
        full_match = match.group(0).upper()
        # Check sub-token after hyphen (e.g. 'HDFCBK' from 'AD-HDFCBK')
        token = match.group(2).upper() if match.group(2) else full_match
        if token in REGISTERED_BANK_HEADERS:
            return token
        if full_match in REGISTERED_BANK_HEADERS:
            return full_match

    return None


def parse_normalized_date(date_str: str) -> Optional[str]:
    """Parse various Indian banking date formats into ISO 'YYYY-MM-DD'.

    Handles:
        - '05-Jul-2026' or '05-Jul-26'
        - '05/07/2026' or '05-07-2026'
        - '2026-07-05'

    Args:
        date_str: Raw date substring.

    Returns:
        Optional[str]: Standardized 'YYYY-MM-DD' or None if invalid.
    """
    date_str = date_str.strip().replace("/", "-")
    parts = date_str.split("-")

    try:
        if len(parts) == 3:
            # Check if YYYY-MM-DD
            if len(parts[0]) == 4:
                return f"{int(parts[0]):04d}-{int(parts[1]):02d}-{int(parts[2]):02d}"

            # Day, Month, Year
            day = int(parts[0])
            m_str = parts[1].lower()
            year_val = int(parts[2])
            if year_val < 100:
                year_val += 2000

            if m_str in MONTH_MAP:
                month = MONTH_MAP[m_str]
            else:
                month = int(m_str)

            return f"{year_val:04d}-{month:02d}-{day:02d}"
    except (ValueError, IndexError):
        pass

    return None


def parse_single_sms(message_text: str, fallback_date: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """Parse an individual bank SMS or transaction alert into a structured record.

    Extracts:
        - amount: float
        - type: 'Credit' or 'Debit'
        - date: 'YYYY-MM-DD'
        - account: 'XX1234'
        - header: Registered bank header token
        - description: Extracted narration snippet
        - category: 'Income', 'Utility Bill', or 'Essential Outflow'

    Args:
        message_text: Full text of the SMS message.
        fallback_date: Optional date to use if no date pattern found in SMS.

    Returns:
        Optional[Dict[str, Any]]: Structured dictionary if valid bank SMS, else None.
    """
    # 1. Enforce strict sender whitelist & discard personal chats
    header = identify_bank_header(message_text)
    if not header:
        return None

    # 2. Extract transaction amount
    amt_match = AMOUNT_REGEX.search(message_text)
    if not amt_match:
        return None

    amt_str = amt_match.group(1) or amt_match.group(2)
    try:
        amount = float(amt_str.replace(",", ""))
    except (ValueError, AttributeError):
        return None

    if amount <= 0.0:
        return None

    # 3. Determine Debit vs. Credit
    lower_text = message_text.lower()
    credit_indicators = ["credited", "received", "deposited", "refunded", "settlement", "payout"]
    debit_indicators = ["debited", "spent", "paid", "withdrawn", "sent to", "transferred", "payment of"]

    is_credit = any(ind in lower_text for ind in credit_indicators)
    is_debit = any(ind in lower_text for ind in debit_indicators)

    if is_credit and not is_debit:
        tx_type = "Credit"
    elif is_debit:
        tx_type = "Debit"
    elif "cr" in lower_text:
        tx_type = "Credit"
    else:
        tx_type = "Debit"

    # 4. Extract Masked Account Number
    acc_match = ACCOUNT_REGEX.search(message_text)
    if acc_match:
        last4 = acc_match.group(1) or acc_match.group(2) or acc_match.group(3)
        account = f"XX{last4}"
    else:
        account = f"XX-{header}"

    # 5. Extract Transaction Date
    date_match = DATE_REGEX.search(message_text)
    if date_match:
        raw_date = date_match.group(1) or date_match.group(2)
        parsed_date = parse_normalized_date(raw_date)
    else:
        parsed_date = None

    if not parsed_date:
        parsed_date = fallback_date or datetime.now().strftime("%Y-%m-%d")

    # 6. Infer Category
    if tx_type == "Credit":
        category = "Income"
        status = "Completed"
    else:
        # Check if utility bill keywords present
        utility_keywords = ["bill", "electricity", "water", "recharge", "broadband", "power", "bescom", "tneb", "gas"]
        if any(uk in lower_text for uk in utility_keywords):
            category = "Utility Bill"
            status = "Paid on time"
        else:
            category = "Essential Outflow"
            status = "Completed"

    # 7. Build Description Narration
    cleaned_desc = message_text.strip().replace("\n", " ")
    if len(cleaned_desc) > 80:
        cleaned_desc = cleaned_desc[:77] + "..."

    return {
        "date": parsed_date,
        "amount": round(amount, 2),
        "type": tx_type,
        "category": category,
        "status": status,
        "account": account,
        "header": header,
        "description": cleaned_desc,
        "is_periodic": False,  # Will be evaluated by detect_periodicity
    }


def detect_periodicity(transactions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Detect and tag recurring/periodic transactions using time-delta clustering.

    Requirements:
        Groups unlabelled transactions if they repeat every:
        - 7 ± 2 days (weekly cadence: 5 to 9 days)
        - 30 ± 4 days (monthly cadence: 26 to 34 days)
        with consistent direction and compatible amount variance (within ±35%).

    Args:
        transactions: List of parsed transaction dictionaries.

    Returns:
        List[Dict[str, Any]]: The transactions with updated 'is_periodic' boolean flags.
    """
    if len(transactions) < 2:
        return transactions

    # Sort chronologically
    sorted_txs = sorted(transactions, key=lambda tx: tx.get("date", ""))

    n = len(sorted_txs)
    periodic_indices = set()

    for i in range(n):
        d1_str = sorted_txs[i].get("date", "")
        try:
            d1 = datetime.strptime(d1_str, "%Y-%m-%d")
        except ValueError:
            continue

        amt1 = sorted_txs[i].get("amount", 0.0)
        type1 = sorted_txs[i].get("type", "")

        for j in range(i + 1, n):
            d2_str = sorted_txs[j].get("date", "")
            try:
                d2 = datetime.strptime(d2_str, "%Y-%m-%d")
            except ValueError:
                continue

            delta_days = (d2 - d1).days
            if delta_days > 40:
                # Beyond monthly window; break inner loop for efficiency
                break

            amt2 = sorted_txs[j].get("amount", 0.0)
            type2 = sorted_txs[j].get("type", "")

            # Check cadence and type match
            is_weekly = 5 <= delta_days <= 9
            is_monthly = 26 <= delta_days <= 34

            if (is_weekly or is_monthly) and (type1 == type2):
                # Check amount similarity (within ±35%)
                avg_amt = (amt1 + amt2) / 2.0
                if avg_amt > 0 and (abs(amt1 - amt2) / avg_amt) <= 0.35:
                    periodic_indices.add(i)
                    periodic_indices.add(j)

    for idx in periodic_indices:
        sorted_txs[idx]["is_periodic"] = True

    return sorted_txs


def parse_sms_batch(raw_text: str) -> List[Dict[str, Any]]:
    """Parse a block of multiple raw SMS messages or email transaction alerts.

    Handles text separated by double-newlines, dashes, or numbered lists.
    Discards personal chat messages and applies periodicity detection.

    Args:
        raw_text: Multi-line string containing raw SMS messages.

    Returns:
        List[Dict[str, Any]]: Clean list of parsed transaction records.
    """
    if not raw_text or not raw_text.strip():
        return []

    # Split into candidate message blocks
    # Delimiters: 2+ newlines, dashed lines, or numbered items like "1.", "2."
    raw_blocks = re.split(r"\n\s*\n|(?:\r?\n-+\r?\n)|(?:\r?\n(?=\d+[.)]\s*[A-Z]))", raw_text.strip())

    parsed_records: List[Dict[str, Any]] = []

    for block in raw_blocks:
        b_clean = block.strip()
        if not b_clean:
            continue

        record = parse_single_sms(b_clean)
        if record:
            parsed_records.append(record)

    # Apply time-delta cadence clustering across parsed records
    return detect_periodicity(parsed_records)


def group_by_account(transactions: List[Dict[str, Any]]) -> Dict[str, List[Dict[str, Any]]]:
    """Group transactions by their masked account number.

    Args:
        transactions: List of parsed transaction dictionaries.

    Returns:
        Dict[str, List[Dict[str, Any]]]: Dictionary mapping account IDs (e.g. 'XX4321')
        to their respective transactions.
    """
    grouped: Dict[str, List[Dict[str, Any]]] = {}
    for tx in transactions:
        acc = tx.get("account", "UNKNOWN")
        if acc not in grouped:
            grouped[acc] = []
        grouped[acc].append(tx)
    return grouped


def filter_by_account(transactions: List[Dict[str, Any]], account_id: str) -> List[Dict[str, Any]]:
    """Filter transactions strictly for the specified bank account.

    Args:
        transactions: List of transaction dictionaries.
        account_id: Masked account number to isolate (e.g. 'XX4321').

    Returns:
        List[Dict[str, Any]]: Filtered transactions matching the account.
    """
    return [tx for tx in transactions if tx.get("account") == account_id]
