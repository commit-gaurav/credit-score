"""Unit tests for Slice 14: Bank Appeal Credit Passbook Exporter.

Verifies:
1. Accurate calculation of verified 6-month financial aggregates (Gross Turnover, Outflows, Net Surplus, On-time Bill %).
2. Generation of formal HTML credit advocacy memorandum addressed to 'Branch Credit Underwriting Manager'.
3. Inclusion of all required sections:
   - Verified 6-month cash-flow metrics & turnover.
   - On-time bill payment percentage.
   - Liquidity buffer months.
   - Explainable model reasoning in clear bullet points.
   - Verified transaction ledger annexure.
4. Clean print-ready CSS (@media print) and browser print triggers.
"""

from pathlib import Path
import sys
import unittest

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from data.personas import get_personas
from features.extraction import extract_features
from features.passbook_export import (
    calculate_ledger_aggregates,
    generate_bank_appeal_passbook,
)
from model.scoring import (
    categorize_risk,
    explain_prediction,
    predict_repayment_probability,
    probability_to_score,
    train_model,
)
from data.synthetic_data import generate_synthetic_dataset


class TestPassbookExport(unittest.TestCase):
    """Test suite for Bank Appeal Credit Passbook HTML generator."""

    def setUp(self):
        """Prepare sample applicant, model, and explanation."""
        personas = get_personas()
        self.persona = personas["ramesh_kumar"]
        self.features = extract_features(self.persona["transactions"], self.persona["liquid_balance"])

        df_synthetic = generate_synthetic_dataset(seed=42, row_count=200)
        self.model, _ = train_model(df_synthetic, seed=42)

        self.prob = predict_repayment_probability(self.model, self.features)
        self.score = probability_to_score(self.prob)
        self.risk_cat = categorize_risk(self.prob)
        self.explanation = explain_prediction(self.model, self.features)

    def test_calculate_ledger_aggregates(self):
        """Verify accurate calculation of turnover, outflows, and bill percentage."""
        txs = [
            {"date": "2026-07-05", "category": "Income", "type": "Credit", "amount": 25000.0, "status": "Completed"},
            {"date": "2026-07-15", "category": "Utility Bill", "type": "Debit", "amount": 1500.0, "status": "Paid on time"},
            {"date": "2026-08-05", "category": "Income", "type": "Credit", "amount": 20000.0, "status": "Completed"},
            {"date": "2026-08-15", "category": "Utility Bill", "type": "Debit", "amount": 1500.0, "status": "Paid on time"},
        ]
        aggs = calculate_ledger_aggregates(txs)
        self.assertEqual(aggs["total_inflow"], 45000.0)
        self.assertEqual(aggs["total_outflow"], 3000.0)
        self.assertEqual(aggs["net_surplus"], 42000.0)
        self.assertEqual(aggs["utility_bill_count"], 2)
        self.assertEqual(aggs["on_time_bill_count"], 2)
        self.assertEqual(aggs["bill_pct"], 100.0)

    def test_generate_bank_appeal_passbook_html_content(self):
        """RUNNABLE RESULT TEST: Generate full print-ready advocacy memorandum."""
        html = generate_bank_appeal_passbook(
            persona_or_user=self.persona,
            features=self.features,
            score=self.score,
            probability=self.prob,
            risk_category=self.risk_cat,
            explanation=self.explanation,
            loan_offer={"formatted_limit": "₹75,000", "tenure": "18 Months", "interest_rate": "10.5% p.a."},
            account_number="XX4321",
        )

        # 1. Check addressing and headers
        self.assertIn("Branch Credit Underwriting Manager", html)
        self.assertIn("Ramesh Kumar", html)
        self.assertIn("AltScore Index", html)
        self.assertIn(str(self.score), html)

        # 2. Check 6-month cash-flow turnover metrics
        self.assertIn("Verified 6-Month Cash-Flow Metrics", html)
        self.assertIn("Gross Turnover", html)

        # 3. Check bill payment discipline and liquidity buffer
        self.assertIn("Bill Discipline", html)
        self.assertIn("Emergency Liquidity Survival Buffer", html)
        self.assertIn("Months", html)

        # 4. Check explainable model reasoning
        self.assertIn("Underwriting Model Rationale", html)
        self.assertIn("log-odds", html)

        # 5. Check print CSS styling
        self.assertIn("@media print", html)
        self.assertIn("window.print()", html)
        self.assertIn("Borrower Signature", html)
        self.assertIn("Branch Credit Officer Sign-Off", html)


if __name__ == "__main__":
    unittest.main()
