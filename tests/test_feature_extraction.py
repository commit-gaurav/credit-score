"""Unit tests for Slice 11: Core Feature Extractor Bug Fixes.

Verifies:
1. Fix 1: Silent Gap Months Bug
   - Proves that an applicant with gap months (missed income in intermediate months)
     has imputed 0.0 income, resulting in significantly lower income stability
     and lower payment regularity.
2. Fix 2: Essential Outflows Bug
   - Proves that utility bills (electricity, water, etc.) are included in monthly
     essential outflows, increasing monthly burn rate and realistically lowering
     the emergency liquidity buffer.
3. Backward Compatibility
   - Proves that the three existing synthetic personas (Ramesh, Sunita, Aarav)
     continue to calculate cleanly with bounded, realistic outputs.
"""

from pathlib import Path
import sys
import unittest

# Ensure project root is in sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from data.personas import get_personas
from features.extraction import (
    calculate_bill_consistency,
    calculate_income_stability,
    calculate_liquidity_buffer,
    calculate_payment_regularity,
    extract_features,
    get_calendar_month_sequence,
)


class TestFeatureExtractorBugFixes(unittest.TestCase):
    """Test suite proving fixes for gap months and utility bill inclusion."""

    def test_calendar_month_sequence_generation(self):
        """Test that get_calendar_month_sequence creates a full consecutive sequence."""
        txs = [
            {"date": "2026-01-10", "amount": 1000.0},
            {"date": "2026-04-20", "amount": 1000.0},
        ]
        seq = get_calendar_month_sequence(txs)
        expected = ["2026-01", "2026-02", "2026-03", "2026-04"]
        self.assertEqual(seq, expected, "Should generate all 4 consecutive months including Feb and Mar")

    def test_fix1_silent_gap_months_lowers_stability_and_regularity(self):
        """FIX 1 PROOF: Gap months with zero income drop stability and regularity realistically."""
        # Case A: Steady continuous income over 4 consecutive months
        steady_txs = [
            {"date": "2026-01-10", "category": "Income", "type": "Credit", "amount": 20000.0, "status": "Completed"},
            {"date": "2026-02-10", "category": "Income", "type": "Credit", "amount": 20000.0, "status": "Completed"},
            {"date": "2026-03-10", "category": "Income", "type": "Credit", "amount": 20000.0, "status": "Completed"},
            {"date": "2026-04-10", "category": "Income", "type": "Credit", "amount": 20000.0, "status": "Completed"},
        ]
        stability_steady = calculate_income_stability(steady_txs)
        regularity_steady = calculate_payment_regularity(steady_txs)

        self.assertEqual(stability_steady, 1.0, "Continuous flat income should score 1.0 stability")
        self.assertEqual(regularity_steady, 1.0, "Continuous income should score 1.0 regularity")

        # Case B: Gap months (Earned in Jan and Apr, but completely missed Feb and Mar)
        gap_txs = [
            {"date": "2026-01-10", "category": "Income", "type": "Credit", "amount": 20000.0, "status": "Completed"},
            # Feb 2026: 0 income
            # Mar 2026: 0 income
            {"date": "2026-04-10", "category": "Income", "type": "Credit", "amount": 20000.0, "status": "Completed"},
        ]
        stability_gap = calculate_income_stability(gap_txs)
        regularity_gap = calculate_payment_regularity(gap_txs)

        # In the old buggy code: stability was 1.0 and regularity was 1.0!
        # With Fix 1: stability drops significantly because variance includes the two ₹0 months,
        # and regularity drops from 100% to 50% (2 active months out of 4 calendar months).
        self.assertLess(stability_gap, stability_steady, "Income stability MUST drop when gap months occur")
        self.assertEqual(stability_gap, 0.0, "50% zero-income months should drive stability to 0.0")
        self.assertEqual(regularity_gap, 0.50, "Regularity must be 2 active months / 4 calendar months = 0.50")

    def test_fix2_utility_bills_included_in_outflows_increase_burn_rate(self):
        """FIX 2 PROOF: Utility bills increase burn rate and reduce emergency buffer months."""
        # Case A: Only utility bills recorded (e.g., electricity and water)
        utility_only_txs = [
            {"date": "2026-01-15", "category": "Utility Bill", "type": "Debit", "amount": 5000.0, "status": "Paid on time"},
            {"date": "2026-02-15", "category": "Utility Bill", "type": "Debit", "amount": 5000.0, "status": "Paid on time"},
        ]
        liquid_savings = 10000.0

        # In old buggy code: utility bills were excluded, burn rate was ₹0, buffer falsely returned 6.0 months!
        # With Fix 2: average burn rate is ₹5,000/month, so ₹10,000 savings gives exactly 2.0 months buffer.
        buffer_utility = calculate_liquidity_buffer(utility_only_txs, liquid_savings)
        self.assertEqual(buffer_utility, 2.0, "₹10,000 savings with ₹5,000/mo utility outflows must yield 2.0 months")

        # Case B: General outflows + utility bills vs general outflows alone
        general_outflows_only = [
            {"date": "2026-01-20", "category": "Essential Outflow", "type": "Debit", "amount": 10000.0, "status": "Completed"},
        ]
        with_utility_bills = [
            {"date": "2026-01-20", "category": "Essential Outflow", "type": "Debit", "amount": 10000.0, "status": "Completed"},
            {"date": "2026-01-25", "category": "Utility Bill", "type": "Debit", "amount": 5000.0, "status": "Paid on time"},
        ]
        savings = 30000.0
        buffer_without_utility = calculate_liquidity_buffer(general_outflows_only, savings)
        buffer_with_utility = calculate_liquidity_buffer(with_utility_bills, savings)

        # Buffer without utility: 30000 / 10000 = 3.0 months
        # Buffer with utility: 30000 / 15000 = 2.0 months
        self.assertGreater(buffer_without_utility, buffer_with_utility, "Including utility bills must increase burn rate and reduce buffer")
        self.assertEqual(buffer_without_utility, 3.0)
        self.assertEqual(buffer_with_utility, 2.0)

    def test_existing_personas_calculate_cleanly(self):
        """Verify that existing synthetic personas (Ramesh, Sunita, Aarav) extract valid features."""
        personas = get_personas()
        for persona_id, p in personas.items():
            feats = extract_features(p["transactions"], p["liquid_balance"])
            self.assertIn("income_stability", feats)
            self.assertIn("bill_payment_consistency", feats)
            self.assertIn("payment_regularity", feats)
            self.assertIn("financial_liquidity_buffer", feats)

            # Check bounds
            self.assertTrue(0.0 <= feats["income_stability"] <= 1.0, f"{persona_id} income_stability out of bounds")
            self.assertTrue(0.0 <= feats["bill_payment_consistency"] <= 1.0, f"{persona_id} bill_consistency out of bounds")
            self.assertTrue(0.0 <= feats["payment_regularity"] <= 1.0, f"{persona_id} payment_regularity out of bounds")
            self.assertTrue(0.0 <= feats["financial_liquidity_buffer"] <= 6.0, f"{persona_id} liquidity_buffer out of bounds")


if __name__ == "__main__":
    unittest.main()
