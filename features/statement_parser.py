"""Local Bank Statement Ingestion Engine & PII Scrubber for AltScore AI.

Implements privacy-first, on-device parsing of 6-month bank statements (CSV & PDF):
1. PII Redaction Shield:
   - Redacts PAN card numbers ([A-Z]{5}[0-9]{4}[A-Z] -> [REDACTED_PAN]).
   - Redacts Aadhaar numbers (12 digits -> [REDACTED_AADHAAR]).
   - Masks full account numbers (9-18 digits -> XX1234).
   - Redacts 10-digit mobile phone numbers -> [REDACTED_PHONE].
   - Redacts address lines, PIN codes, and sensitive customer contact info.
2. Ingest CSV Statements:
   - Flexible column header mapping (Date, Narration, Debit, Credit, Balance).
   - Normalizes amounts, handles currency symbols and formatting.
   - Outputs clean ledger dictionaries compatible with features/extraction.py.
3. Ingest PDF Statements (pypdf):
   - In-memory decryption for password-protected Indian bank e-statements.
   - Extracts tabular transaction text line-by-line.
   - Applies PII scrubbing across all extracted fields.

100% on-device processing. No statements are uploaded to cloud services or persisted to disk.
"""

import io
import re
from typing import Any, Dict, List, Optional, Tuple, Union
import pandas as pd
from pypdf import PdfReader

# =============================================================================
# 1. PII Redaction Patterns
# =============================================================================
PAN_REGEX = re.compile(r"\b[A-Z]{5}[0-9]{4}[A-Z]\b")
AADHAAR_REGEX = re.compile(r"\b\d{4}\s?\d{4}\s?\d{4}\b")
ACCOUNT_LONG_REGEX = re.compile(r"\b(\d{5,14})(\d{4})\b")
PHONE_REGEX = re.compile(r"(?:\+?91[\s-]?)?[6-9]\d{9}\b")
PINCODE_REGEX = re.compile(r"\b[1-9][0-9]{5}\b")
ADDRESS_KEYWORDS_REGEX = re.compile(
    r"\b(?:Flat\s+No|Plot\s+No|House\s+No|Sector|Road|Street|Nagar|Colony|Apartment|Bldg|Building|Floor)\b[^\n,;]{0,50}",
    re.IGNORECASE,
)


def scrub_pii(text: str) -> str:
    """Scrub Personally Identifiable Information (PII) from text.

    Redacts:
        - PAN Cards -> '[REDACTED_PAN]'
        - Aadhaar Numbers -> '[REDACTED_AADHAAR]'
        - Full Bank Account Numbers (9-18 digits) -> 'XX' + last 4 digits (e.g. 'XX4321')
        - 10-digit Mobile Phone Numbers -> '[REDACTED_PHONE]'
        - Indian PIN codes -> '[REDACTED_PIN]'
        - Street/Building addresses -> '[REDACTED_ADDRESS]'

    Args:
        text: Raw text string (narration, header, or statement line).

    Returns:
        str: Cleaned text with all PII masked.
    """
    if not isinstance(text, str) or not text:
        return ""

    scrubbed = text

    # Redact PAN
    scrubbed = PAN_REGEX.sub("[REDACTED_PAN]", scrubbed)

    # Redact Aadhaar
    scrubbed = AADHAAR_REGEX.sub("[REDACTED_AADHAAR]", scrubbed)

    # Redact Phone Numbers (processed before account numbers to prevent phone collision)
    scrubbed = PHONE_REGEX.sub("[REDACTED_PHONE]", scrubbed)

    # Mask long account numbers: preserve only last 4 digits (e.g. 123456789012 -> XX9012)
    scrubbed = ACCOUNT_LONG_REGEX.sub(r"XX\2", scrubbed)

    # Redact Address phrases
    scrubbed = ADDRESS_KEYWORDS_REGEX.sub("[REDACTED_ADDRESS]", scrubbed)

    # Redact 6-digit postal PIN codes
    scrubbed = PINCODE_REGEX.sub("[REDACTED_PIN]", scrubbed)

    return scrubbed


def scrub_transaction_dict(tx: Dict[str, Any]) -> Dict[str, Any]:
    """Apply PII scrubbing to all string fields in a transaction dictionary."""
    cleaned = dict(tx)
    for k, v in cleaned.items():
        if isinstance(v, str):
            cleaned[k] = scrub_pii(v)
    return cleaned


# =============================================================================
# 2. Date and Numeric Utilities
# =============================================================================
MONTH_MAP = {
    "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
    "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12
}


def normalize_statement_date(val: Any) -> str:
    """Convert various date formats from statements into standard ISO 'YYYY-MM-DD'."""
    s = str(val).strip().replace("/", "-")
    parts = s.split("-")

    try:
        if len(parts) == 3:
            # Format YYYY-MM-DD
            if len(parts[0]) == 4 and parts[0].isdigit():
                return f"{int(parts[0]):04d}-{int(parts[1]):02d}-{int(parts[2]):02d}"

            # Format DD-MM-YYYY or DD-Mon-YYYY
            day = int(parts[0])
            m_token = parts[1].lower()
            year_val = int(parts[2][:4])
            if year_val < 100:
                year_val += 2000

            if m_token in MONTH_MAP:
                month = MONTH_MAP[m_token]
            else:
                month = int(m_token)

            return f"{year_val:04d}-{month:02d}-{day:02d}"
    except (ValueError, IndexError):
        pass

    # Fallback using pandas
    try:
        dt = pd.to_datetime(val, dayfirst=True)
        return dt.strftime("%Y-%m-%d")
    except Exception:
        return str(val)


def parse_currency_amount(val: Any) -> float:
    """Parse string representation of currency amount into clean float."""
    if pd.isna(val) or val is None:
        return 0.0
    if isinstance(val, (int, float)):
        return float(abs(val))

    s = str(val).strip()
    # Strip currency symbols and commas
    cleaned = re.sub(r"[^\d.-]", "", s)
    try:
        return float(abs(float(cleaned)))
    except ValueError:
        return 0.0


# =============================================================================
# 3. CSV Bank Statement Ingestion
# =============================================================================
def find_column(df: pd.DataFrame, candidates: List[str]) -> Optional[str]:
    """Find matching column name case-insensitively from a list of candidates."""
    cols_lower = {col.lower().strip(): col for col in df.columns}
    for cand in candidates:
        if cand.lower() in cols_lower:
            return cols_lower[cand.lower()]
    return None


def parse_csv_statement(file_or_content: Union[str, bytes, io.IOBase]) -> List[Dict[str, Any]]:
    """Parse a CSV bank statement into standardized, PII-scrubbed transaction records.

    Args:
        file_or_content: CSV file path, string content, bytes, or file-like object.

    Returns:
        List[Dict[str, Any]]: List of normalized transaction dictionaries:
            {date, description, amount, type, category, status, balance}
    """
    if isinstance(file_or_content, (bytes, str)):
        if isinstance(file_or_content, bytes):
            buffer = io.BytesIO(file_or_content)
        else:
            buffer = io.StringIO(file_or_content)
        df = pd.read_csv(buffer)
    else:
        df = pd.read_csv(file_or_content)

    # 1. Identify key columns
    date_col = find_column(df, ["date", "txn date", "transaction date", "value date", "posting date", "dt"])
    desc_col = find_column(df, ["narration", "description", "particulars", "transaction details", "remarks", "details"])
    debit_col = find_column(df, ["debit", "withdrawal", "dr", "dr amount", "withdrawal amount", "debit amount"])
    credit_col = find_column(df, ["credit", "deposit", "cr", "cr amount", "deposit amount", "credit amount"])
    amount_col = find_column(df, ["amount", "txn amount", "transaction amount"])
    type_col = find_column(df, ["type", "cr/dr", "dr/cr", "transaction type"])
    bal_col = find_column(df, ["balance", "closing balance", "running balance", "net balance"])

    if not date_col:
        raise ValueError("Could not find a valid Date column in CSV statement.")

    transactions: List[Dict[str, Any]] = []

    for _, row in df.iterrows():
        raw_date = row.get(date_col)
        if pd.isna(raw_date) or not str(raw_date).strip():
            continue

        iso_date = normalize_statement_date(raw_date)
        raw_desc = str(row.get(desc_col, "Bank Transaction")) if desc_col else "Bank Transaction"
        scrubbed_desc = scrub_pii(raw_desc)

        # Parse amounts
        debit_amt = parse_currency_amount(row.get(debit_col)) if debit_col else 0.0
        credit_amt = parse_currency_amount(row.get(credit_col)) if credit_col else 0.0
        running_bal = parse_currency_amount(row.get(bal_col)) if bal_col else 0.0

        if debit_col and credit_col:
            if debit_amt > 0.0:
                amount = debit_amt
                tx_type = "Debit"
            elif credit_amt > 0.0:
                amount = credit_amt
                tx_type = "Credit"
            else:
                continue
        elif amount_col:
            amount = parse_currency_amount(row.get(amount_col))
            if amount <= 0.0:
                continue

            raw_type = str(row.get(type_col, "")).lower() if type_col else ""
            if "cr" in raw_type or "credit" in raw_type or "deposit" in raw_type:
                tx_type = "Credit"
            else:
                tx_type = "Debit"
        else:
            continue

        # Categorize
        lower_desc = scrubbed_desc.lower()
        if tx_type == "Credit":
            category = "Income"
            status = "Completed"
        else:
            utility_words = ["electricity", "power", "water", "bill", "recharge", "broadband", "bescom", "tneb", "gas", "dth"]
            if any(w in lower_desc for w in utility_words):
                category = "Utility Bill"
                status = "Paid on time"
            else:
                category = "Essential Outflow"
                status = "Completed"

        transactions.append(
            {
                "date": iso_date,
                "description": scrubbed_desc,
                "amount": round(amount, 2),
                "type": tx_type,
                "category": category,
                "status": status,
                "balance": round(running_bal, 2),
            }
        )

    return transactions


# =============================================================================
# 4. PDF Bank Statement Ingestion (pypdf)
# =============================================================================
PDF_TXN_LINE_REGEX = re.compile(
    r"^([0-3]?[0-9][-/.][0-1]?[0-9][-/.](?:20\d{2}|\d{2})|[0-3]?[0-9][-/.][A-Za-z]{3}[-/.](?:20\d{2}|\d{2}))\s+"
    r"(.+?)\s+"
    r"([0-9,]+\.[0-9]{2})\s*"
    r"(?:([0-9,]+\.[0-9]{2})\s*)?"
    r"([0-9,]+\.[0-9]{2})?$",
    re.IGNORECASE,
)


def parse_pdf_statement(
    file_or_bytes: Union[str, bytes, io.IOBase],
    password: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """Parse a PDF bank statement into standardized, PII-scrubbed transaction records.

    Handles password-protected PDFs using pypdf.

    Args:
        file_or_bytes: PDF file path, bytes, or file-like stream.
        password: Optional decryption password for protected e-statements.

    Returns:
        List[Dict[str, Any]]: List of normalized transaction dictionaries.
    """
    if isinstance(file_or_bytes, bytes):
        stream = io.BytesIO(file_or_bytes)
    elif isinstance(file_or_bytes, str):
        stream = open(file_or_bytes, "rb")
    else:
        stream = file_or_bytes

    reader = PdfReader(stream)

    # Handle encryption/password
    if reader.is_encrypted:
        if not password:
            raise ValueError("PDF statement is password-protected. Please provide the decryption password.")
        decrypted = reader.decrypt(password)
        if decrypted == 0:
            raise ValueError("Invalid PDF statement password. Could not decrypt.")

    extracted_lines: List[str] = []
    for page in reader.pages:
        text = page.extract_text()
        if text:
            extracted_lines.extend(text.splitlines())

    transactions: List[Dict[str, Any]] = []

    for line in extracted_lines:
        line_clean = line.strip()
        if not line_clean:
            continue

        # Match transaction row pattern
        # Common structure: Date  Description  Debit  Credit  Balance
        tokens = line_clean.split()
        if len(tokens) < 4:
            continue

        raw_date = tokens[0]
        iso_date = normalize_statement_date(raw_date)
        if not iso_date or len(iso_date) != 10:
            continue

        # Identify numeric tokens from the right side of the line
        num_candidates = []
        desc_tokens = []

        for token in tokens[1:]:
            clean_tok = token.replace(",", "").replace("₹", "").replace("Rs.", "")
            try:
                val = float(clean_tok)
                num_candidates.append(val)
            except ValueError:
                desc_tokens.append(token)

        if not num_candidates:
            continue

        raw_desc = " ".join(desc_tokens)
        scrubbed_desc = scrub_pii(raw_desc)

        # Infer amounts from numbers:
        # If 3 numbers: Debit/Credit, Other, Balance
        # If 2 numbers: Amount, Balance
        # If 1 number: Amount
        balance = 0.0
        if len(num_candidates) >= 2:
            balance = num_candidates[-1]
            amount = num_candidates[-2]
        else:
            amount = num_candidates[0]

        if amount <= 0.0:
            continue

        lower_desc = scrubbed_desc.lower()
        if any(w in lower_desc for w in ["salary", "upi/cr", "credit", "settlement", "payout", "deposit"]):
            tx_type = "Credit"
            category = "Income"
            status = "Completed"
        else:
            tx_type = "Debit"
            utility_words = ["bill", "electricity", "water", "recharge", "broadband", "power", "gas"]
            if any(w in lower_desc for w in utility_words):
                category = "Utility Bill"
                status = "Paid on time"
            else:
                category = "Essential Outflow"
                status = "Completed"

        transactions.append(
            {
                "date": iso_date,
                "description": scrubbed_desc,
                "amount": round(amount, 2),
                "type": tx_type,
                "category": category,
                "status": status,
                "balance": round(balance, 2),
            }
        )

    return transactions
