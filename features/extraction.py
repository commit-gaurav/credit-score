"""Financial feature extraction from synthetic transaction histories.

Implements the four core alternative credit signals defined in PLAN.md:
1. Income stability (0.0 to 1.0): Consistency of monthly income across calendar observation periods.
2. Bill-payment consistency (0.0 to 1.0): Ratio of recorded bills paid on time.
3. Payment regularity (0.0 to 1.0): Fraction of calendar observation months with incoming payments.
4. Financial liquidity buffer (0.0 to 6.0 months): Liquid balance relative to essential monthly outflows.

Rules enforced:
- Explicit missing-data handling (missing transactions never silently treated as missed payments).
- Gap-month imputation: Calendar months with no income are explicitly imputed as 0.0 income.
- Essential living outflows include utility bills (electricity, water, cooking gas) alongside general debits.
- Demographic attributes are strictly excluded from all calculations.
- Liquidity buffer is capped at exactly 6.0 months.
"""

import math
from typing import Any, Dict, List, Tuple


def get_calendar_month_sequence(transactions: List[Dict[str, Any]]) -> List[str]:
    """Return a sorted consecutive list of 'YYYY-MM' strings spanning from min to max date.

    Builds the full chronological calendar sequence between the earliest and latest
    recorded transactions. For example, if transactions span from '2026-01-10' to '2026-04-15',
    this returns ['2026-01', '2026-02', '2026-03', '2026-04'] so that gap months (Feb, Mar)
    can be properly accounted for.

    Args:
        transactions: List of transaction records with 'date' fields.

    Returns:
        List[str]: Consecutive 'YYYY-MM' month strings.
    """
    valid_ym: List[Tuple[int, int]] = []
    for tx in transactions:
        d = str(tx.get("date", "")).strip()
        if len(d) >= 7 and d[:4].isdigit() and d[5:7].isdigit() and d[4] in ("-", "/"):
            valid_ym.append((int(d[:4]), int(d[5:7])))

    if not valid_ym:
        # Fallback: extract distinct 7-character date prefixes if non-standard format
        raw_months = sorted(list({str(tx.get("date", ""))[:7] for tx in transactions if tx.get("date")}))
        return raw_months

    valid_ym.sort()
    start_y, start_m = valid_ym[0]
    end_y, end_m = valid_ym[-1]

    months: List[str] = []
    curr_y, curr_m = start_y, start_m
    while (curr_y < end_y) or (curr_y == end_y and curr_m <= end_m):
        months.append(f"{curr_y:04d}-{curr_m:02d}")
        curr_m += 1
        if curr_m > 12:
            curr_m = 1
            curr_y += 1

    return months


def calculate_income_stability(transactions: List[Dict[str, Any]]) -> float:
    """Calculate normalized monthly income stability (0.0 to 1.0) with gap-month imputation.

    Formula:
        stability = max(0.0, 1.0 - (standard_deviation / mean_monthly_income))
        Higher value indicates more predictable, consistent monthly cash inflow.

    Missing-data & Gap-month handling:
        - Builds full calendar month sequence from min to max transaction dates.
        - Any calendar month with NO recorded income is explicitly imputed with 0.0 income,
          properly penalizing income volatility for missed months.
        - If no income transactions exist across all months: returns 0.0.
        - If only 1 month exists: standard deviation is 0.0 (perfect consistency across
          available observation), returns 1.0.

    Args:
        transactions: List of transaction records.

    Returns:
        float: Income stability score rounded to 4 decimals, bounded in [0.0, 1.0].
    """
    month_seq = get_calendar_month_sequence(transactions)
    if not month_seq:
        return 0.0

    # Initialize full calendar sequence with 0.0 income (gap-month imputation)
    income_by_month: Dict[str, float] = {m: 0.0 for m in month_seq}
    has_any_income = False

    for tx in transactions:
        if tx.get("category") == "Income" or tx.get("type") == "Credit":
            month_key = str(tx.get("date", ""))[:7]
            amt = float(tx.get("amount", 0.0))
            if amt > 0.0 and month_key in income_by_month:
                income_by_month[month_key] += amt
                has_any_income = True

    if not has_any_income:
        return 0.0

    monthly_totals = list(income_by_month.values())
    count = len(monthly_totals)
    if count == 1:
        # Only one month observed; no cross-month variance observable
        return 1.0

    mean_income = sum(monthly_totals) / count
    if mean_income <= 0.0:
        return 0.0

    # Sample standard deviation (ddof=1)
    variance = sum((x - mean_income) ** 2 for x in monthly_totals) / (count - 1)
    std_dev = math.sqrt(variance)

    # Coefficient of variation = std_dev / mean
    cv = std_dev / mean_income

    # Normalized score: 1.0 means perfectly flat income; drops towards 0 as variance rises
    stability = max(0.0, min(1.0, 1.0 - cv))
    return round(stability, 4)


def calculate_bill_consistency(transactions: List[Dict[str, Any]]) -> float:
    """Calculate the ratio of recorded utility bills paid on time (0.0 to 1.0).

    Formula:
        bill_consistency = count(bills with status 'Paid on time') / count(all bills)

    Missing-data handling:
        CRITICAL RULE: Missing transactions must NOT silently count as missed payments.
        If an applicant has 0 recorded utility bills, consistency is NOT set to 0.0.
        Instead, we return 1.0 (no adverse late/unpaid events recorded) and note that
        absence of bills does not imply delinquency.

    Args:
        transactions: List of transaction records.

    Returns:
        float: Bill payment consistency ratio bounded in [0.0, 1.0].
    """
    bills = [tx for tx in transactions if tx.get("category") == "Utility Bill"]

    if not bills:
        # Explicit missing-data handling: no bills recorded != missed payments
        return 1.0

    on_time_count = sum(1 for b in bills if b.get("status") == "Paid on time")
    consistency = on_time_count / len(bills)
    return round(max(0.0, min(1.0, consistency)), 4)


def calculate_payment_regularity(transactions: List[Dict[str, Any]]) -> float:
    """Calculate the fraction of observation periods with a recorded incoming payment (0.0 to 1.0).

    Formula:
        regularity = count(calendar months with >=1 income payment) / count(total calendar observation months)

    Missing-data handling:
        Uses the complete consecutive calendar month sequence from min to max date.
        If no transactions exist across any category, observation span is 0 months; returns 0.0.

    Args:
        transactions: List of transaction records.

    Returns:
        float: Payment regularity ratio bounded in [0.0, 1.0].
    """
    if not transactions:
        return 0.0

    month_seq = get_calendar_month_sequence(transactions)
    if not month_seq:
        return 0.0

    # Months with recorded positive income
    income_months = {
        str(tx.get("date", ""))[:7]
        for tx in transactions
        if (tx.get("category") == "Income" or tx.get("type") == "Credit") and float(tx.get("amount", 0.0)) > 0.0
    }

    # Intersect with valid months in the sequence
    valid_income_months = [m for m in month_seq if m in income_months]

    regularity = len(valid_income_months) / len(month_seq)
    return round(max(0.0, min(1.0, regularity)), 4)


def calculate_liquidity_buffer(
    transactions: List[Dict[str, Any]],
    liquid_balance: float = 0.0,
) -> float:
    """Calculate liquid savings buffer in months of essential outflow, capped at 6.0 months.

    Formula:
        monthly_essential_outflow = sum(essential expenses including utility bills) / count(observation months)
        liquidity_buffer = min(6.0, liquid_balance / monthly_essential_outflow)

    Fix 2 Enforced:
        Essential living outflows explicitly INCLUDE utility bills (electricity, water,
        gas, telecommunications) alongside essential grocery/fuel/business restocking debits.
        This increases the realistic monthly burn rate and prevents artificially inflated buffers.

    Missing-data handling:
        - If average monthly essential outflow is 0.0 or unrecorded:
          - If liquid_balance > 0, buffer is effectively high; returns capped 6.0 months.
          - If liquid_balance <= 0, returns 0.0.
        - Negative liquid balances are floored at 0.0.
        - Result is strictly capped at 6.0 months per PLAN.md specification.

    Args:
        transactions: List of transaction records.
        liquid_balance: Current available cash / savings in bank or wallet (in INR).

    Returns:
        float: Liquidity buffer in months, bounded in [0.0, 6.0].
    """
    if liquid_balance <= 0.0:
        return 0.0

    # Essential outflows explicitly INCLUDE utility bills (power, water, gas) and essential debit expenses
    essential_txs = [
        tx for tx in transactions
        if tx.get("category") in ("Essential Outflow", "Utility Bill") or (tx.get("type") == "Debit")
    ]

    month_seq = get_calendar_month_sequence(transactions)
    month_count = len(month_seq) if month_seq else 1

    total_essential_outflow = sum(float(tx.get("amount", 0.0)) for tx in essential_txs)
    avg_monthly_outflow = total_essential_outflow / month_count

    if avg_monthly_outflow <= 0.0:
        # No essential outflows recorded; liquid balance safely covers > 6 months
        return 6.0

    buffer_months = liquid_balance / avg_monthly_outflow
    # Cap strictly at 6.0 months
    capped_buffer = min(6.0, max(0.0, buffer_months))
    return round(capped_buffer, 2)


def extract_features(
    transactions: List[Dict[str, Any]],
    liquid_balance: float = 0.0,
) -> Dict[str, float]:
    """Extract all four alternative credit features from transaction records.

    Note: Demographic attributes (gender, urban/rural) are deliberately NOT accepted
    or calculated here to prevent demographic bias in model features.

    Args:
        transactions: List of synthetic transaction records.
        liquid_balance: Current liquid balance for liquidity buffer calculation.

    Returns:
        Dict[str, float]: Extracted feature dictionary:
            - income_stability: normalized monthly stability [0.0 - 1.0]
            - bill_payment_consistency: fraction of bills paid on time [0.0 - 1.0]
            - payment_regularity: fraction of months with income [0.0 - 1.0]
            - financial_liquidity_buffer: savings buffer in months [0.0 - 6.0]
    """
    return {
        "income_stability": calculate_income_stability(transactions),
        "bill_payment_consistency": calculate_bill_consistency(transactions),
        "payment_regularity": calculate_payment_regularity(transactions),
        "financial_liquidity_buffer": calculate_liquidity_buffer(transactions, liquid_balance),
    }
