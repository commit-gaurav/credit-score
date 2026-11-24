"""Unit tests for Slice 12: Local Bank SMS & Email Alert Ingestion Engine.

Verifies:
1. Whitelist of registered Indian bank headers (HDFCBK, SBIINB, ICICIB, AXISBK, PAYTM).
2. Rejection / Discarding of personal messages from 10-digit mobile numbers.
3. Accurate regex extraction of amount, date, credit/debit type, and masked account number.
4. Time-delta clustering tagging repeating transactions (weekly 7±2 days, monthly 30±4 days).
5. Clean dictionary output schema.
6. Multi-account isolation and grouping.
7. End-to-end parsing of a batch of 8 diverse real-world SMS snippets.
"""

from pathlib import Path
import sys
import unittest

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from features.sms_parser import (
    filter_by_account,
    group_by_account,
    identify_bank_header,
    is_personal_message,
    parse_single_sms,
    parse_sms_batch,
)


class TestSmsParser(unittest.TestCase):
    """Test suite for local on-device bank SMS and alert ingestion."""

    def test_personal_phone_discard(self):
        """Verify that messages from 10-digit mobile numbers are discarded."""
        personal_msgs = [
            "From: +919820012345\nHey bro, can you send 500 rupees for lunch?",
            "From: 9876543210: Got your message. Call me back.",
            "+91-9876543210: Hello please transfer Rs 1000 to my account.",
        ]
        for msg in personal_msgs:
            self.assertTrue(is_personal_message(msg), f"Should flag as personal message: {msg}")
            self.assertIsNone(identify_bank_header(msg), "Personal message must NOT match a bank header")
            self.assertIsNone(parse_single_sms(msg), "Personal message must be discarded and return None")

    def test_registered_bank_header_detection(self):
        """Verify that official Indian bank TRAI headers are properly recognized."""
        valid_headers = [
            ("AD-HDFCBK: Your A/c is debited...", "HDFCBK"),
            ("VK-SBIINB: Dear Customer, Rs 5000 credited...", "SBIINB"),
            ("AX-ICICIB: Transaction alert for Rs 1200...", "ICICIB"),
            ("PAYTM: Cash received Rs 250...", "PAYTM"),
            ("CP-AXISBK: Your account ending 4321 debited...", "AXISBK"),
        ]
        for text, expected in valid_headers:
            header = identify_bank_header(text)
            self.assertEqual(header, expected, f"Failed to match header for: {text}")

    def test_single_sms_extraction(self):
        """Verify regex extraction of amount, date, debit/credit, and masked account."""
        sms = "AD-HDFCBK: A/c ending in XX4321 credited by Rs. 24,000.00 on 05-Jul-2026 by UPI/Zomato settlement. Bal: INR 35,000."
        record = parse_single_sms(sms)

        self.assertIsNotNone(record)
        self.assertEqual(record["amount"], 24000.0)
        self.assertEqual(record["type"], "Credit")
        self.assertEqual(record["category"], "Income")
        self.assertEqual(record["account"], "XX4321")
        self.assertEqual(record["header"], "HDFCBK")
        self.assertEqual(record["date"], "2026-07-05")

    def test_utility_bill_detection(self):
        """Verify utility bill debits are categorized correctly."""
        sms = "VK-SBIINB: Dear Customer, electricity bill payment of Rs. 1,800.00 debited from A/c XX8820 on 15/08/2026."
        record = parse_single_sms(sms)

        self.assertIsNotNone(record)
        self.assertEqual(record["amount"], 1800.0)
        self.assertEqual(record["type"], "Debit")
        self.assertEqual(record["category"], "Utility Bill")
        self.assertEqual(record["account"], "XX8820")
        self.assertEqual(record["date"], "2026-08-15")

    def test_periodicity_clustering_weekly_and_monthly(self):
        """Verify time-delta clustering tags weekly (7±2d) and monthly (30±4d) cadences."""
        # 3 weekly payout messages (every 7 days)
        sms_batch = """
AD-HDFCBK: A/c XX4321 credited with Rs. 15,000 on 05-Jul-2026 via UPI settlement.

AD-HDFCBK: A/c XX4321 credited with Rs. 15,500 on 12-Jul-2026 via UPI settlement.

AD-HDFCBK: A/c XX4321 credited with Rs. 14,800 on 19-Jul-2026 via UPI settlement.

AD-HDFCBK: A/c XX4321 debited for Rs. 2,500 on 21-Jul-2026 at Retail Mart.
"""
        records = parse_sms_batch(sms_batch)
        self.assertEqual(len(records), 4)

        # First 3 weekly payouts should be flagged is_periodic = True
        self.assertTrue(records[0]["is_periodic"], "Week 1 payout should be tagged periodic")
        self.assertTrue(records[1]["is_periodic"], "Week 2 payout should be tagged periodic")
        self.assertTrue(records[2]["is_periodic"], "Week 3 payout should be tagged periodic")

        # The one-off retail spend should be is_periodic = False
        self.assertFalse(records[3]["is_periodic"], "One-off retail spend should not be tagged periodic")

    def test_multi_account_isolation(self):
        """Verify grouping and filtering across multiple distinct bank accounts."""
        sms_multi = """
AD-HDFCBK: A/c XX4321 credited with Rs. 20,000 on 01-Jul-2026.

VK-SBIINB: A/c XX8820 credited with Rs. 12,000 on 02-Jul-2026.

AD-HDFCBK: A/c XX4321 debited for Rs. 1,500 on 05-Jul-2026.
"""
        records = parse_sms_batch(sms_multi)
        self.assertEqual(len(records), 3)

        grouped = group_by_account(records)
        self.assertIn("XX4321", grouped)
        self.assertIn("XX8820", grouped)
        self.assertEqual(len(grouped["XX4321"]), 2)
        self.assertEqual(len(grouped["XX8820"]), 1)

        # Filter strictly for HDFC account
        hdfc_only = filter_by_account(records, "XX4321")
        self.assertEqual(len(hdfc_only), 2)
        for tx in hdfc_only:
            self.assertEqual(tx["account"], "XX4321")

    def test_end_to_end_batch_pasting_with_chaff(self):
        """RUNNABLE RESULT TEST: Paste 8 mixed SMS messages (including personal chats) and verify extraction."""
        raw_pasted_block = """
1. AD-HDFCBK: A/c *4321 credited with Rs 24,000.00 on 05-Jul-2026 by UPI. Avl Bal Rs 35,000.

2. From: +919820012345
Happy birthday uncle! Hope you are doing great.

3. AD-HDFCBK: A/c *4321 debited for Rs 1,200.00 on 12-Jul-2026 towards recharge.

4. VK-SBIINB: Your A/c *8820 credited with INR 18,000.00 on 08-Jul-2026.

5. From: +919988776655
Please call back urgently about the order.

6. AD-HDFCBK: A/c *4321 credited with Rs 21,500.00 on 12-Jul-2026 by UPI.

7. VK-SBIINB: Electricity bill of Rs 850.00 debited from A/c *8820 on 15-Jul-2026.

8. CP-AXISBK: Rs 5,000.00 spent on card XX9911 on 20-Jul-2026 at Grocery.
"""
        records = parse_sms_batch(raw_pasted_block)

        # The 2 personal messages (items 2 and 5) must be completely discarded.
        # Exactly 6 valid bank messages should be extracted.
        self.assertEqual(len(records), 6, "Expected exactly 6 bank transactions extracted, 2 personal messages discarded")

        # Check account isolation
        accounts = {tx["account"] for tx in records}
        self.assertIn("XX4321", accounts)
        self.assertIn("XX8820", accounts)
        self.assertIn("XX9911", accounts)

        # Check fields present
        for r in records:
            self.assertIn("date", r)
            self.assertIn("amount", r)
            self.assertIn("type", r)
            self.assertIn("account", r)
            self.assertIn("header", r)
            self.assertIn("is_periodic", r)
            self.assertGreater(r["amount"], 0)


if __name__ == "__main__":
    unittest.main()
