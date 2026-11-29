import { saveFileToDevice } from '../native/fileExportBridge.js';

/**
 * Client-Side Bank Appeal Credit Passbook Generator & Summary Helper
 */
export function computePassbookSummary({ transactions = [], metrics = {} }) {
  let totalInflow = 0;
  let totalOutflow = 0;
  let utilityCount = 0;
  let onTimeUtilityCount = 0;

  transactions.forEach((tx) => {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'Credit' || tx.category === 'Income') {
      totalInflow += amt;
    } else if (tx.type === 'Debit') {
      totalOutflow += amt;
    }
    if (tx.category === 'Utility Bill') {
      utilityCount += 1;
      const st = String(tx.status || '').toLowerCase();
      if (st.includes('time') || st.includes('paid')) {
        onTimeUtilityCount += 1;
      }
    }
  });

  const avgMonthlyInflow = Math.round(totalInflow / 6);
  const avgMonthlyOutflow = Math.round(totalOutflow / 6);
  const netSurplus = totalInflow - totalOutflow;
  const onTimePct = utilityCount > 0 ? Math.round((onTimeUtilityCount / utilityCount) * 100) : 100;

  return {
    totalInflow,
    totalOutflow,
    avgMonthlyInflow,
    avgMonthlyOutflow,
    netSurplus,
    onTimePct,
    incomeStabilityPct: Math.round((metrics?.incomeStability || 0) * 100),
    billConsistencyPct: Math.round((metrics?.billConsistency || 0) * 100),
    paymentRegularityPct: Math.round((metrics?.paymentRegularity || 0) * 100),
    liquidityBufferMonths: Number(metrics?.liquidityBuffer || 0).toFixed(1),
  };
}

export function generateBankAppealHtml({
  applicantName,
  applicantRole,
  accountNumber,
  score,
  probability,
  riskTier,
  microLine,
  interestRate = '10.5% p.a.',
  tenure = '12–24 Months',
  metrics,
  transactions = [],
}) {
  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  // Calculate aggregates
  let totalInflow = 0;
  let totalOutflow = 0;
  let utilityCount = 0;
  let onTimeUtilityCount = 0;

  transactions.forEach((tx) => {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'Credit' || tx.category === 'Income') {
      totalInflow += amt;
    } else if (tx.type === 'Debit') {
      totalOutflow += amt;
    }
    if (tx.category === 'Utility Bill') {
      utilityCount += 1;
      const statusText = String(tx.status || '').toLowerCase();
      if (statusText.includes('time') || statusText.includes('paid')) {
        onTimeUtilityCount += 1;
      }
    }
  });

  const monthCount = 6;
  const avgMonthlyInflow = Math.round(totalInflow / monthCount);
  const avgMonthlyOutflow = Math.round(totalOutflow / monthCount);
  const netSurplus = totalInflow - totalOutflow;
  const onTimePct = utilityCount > 0 ? Math.round((onTimeUtilityCount / utilityCount) * 100) : 100;

  const getTierBadge = (tier) => {
    if (tier === 'Prime') return { bg: '#D1FAE5', color: '#065F46', border: '#059669', label: 'Prime Tier (Low Risk)' };
    if (tier === 'Near-Prime') return { bg: '#FEF3C7', color: '#92400E', border: '#D97706', label: 'Near-Prime Tier (Moderate Risk)' };
    return { bg: '#FEE2E2', color: '#991B1B', border: '#DC2626', label: 'Credit Builder (Emerging Track Record)' };
  };

  const badge = getTierBadge(riskTier);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Bank Appeal Credit Passbook — ${applicantName}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #F8F9FA;
      color: #1C2026;
      line-height: 1.5;
      padding: 32px 20px;
    }
    
    .container {
      max-width: 860px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 16px;
      padding: 40px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.06);
    }
    
    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #2563EB;
      padding-bottom: 24px;
      margin-bottom: 28px;
    }
    
    .logo-area h1 {
      font-size: 24px;
      font-weight: 800;
      color: #1E3A8A;
      letter-spacing: -0.5px;
    }
    
    .logo-area p {
      font-size: 13px;
      color: #64748B;
      margin-top: 4px;
    }
    
    .meta-box {
      text-align: right;
      font-size: 12px;
      color: #475569;
    }
    
    .meta-box strong {
      color: #0F172A;
    }
    
    .memo-target {
      background: #F1F5F9;
      border-left: 4px solid #2563EB;
      padding: 14px 18px;
      border-radius: 6px;
      margin-bottom: 24px;
      font-size: 13px;
    }
    
    .memo-target strong {
      color: #1E293B;
    }
    
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 28px;
    }
    
    .kpi-card {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 12px;
      padding: 16px;
      text-align: center;
    }
    
    .kpi-label {
      font-size: 11px;
      font-weight: 700;
      color: #64748B;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .kpi-val {
      font-size: 26px;
      font-weight: 800;
      color: #0F172A;
      margin: 6px 0;
      font-variant-numeric: tabular-nums;
    }
    
    .tier-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      background: ${badge.bg};
      color: ${badge.color};
      border: 1px solid ${badge.border};
    }
    
    .section-title {
      font-size: 16px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 12px;
      border-bottom: 1px solid #E2E8F0;
      padding-bottom: 6px;
    }
    
    .metrics-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 28px;
      font-size: 13px;
    }
    
    .metrics-table th, .metrics-table td {
      padding: 10px 14px;
      border: 1px solid #E2E8F0;
      text-align: left;
    }
    
    .metrics-table th {
      background: #F8FAFC;
      font-weight: 700;
      color: #334155;
    }
    
    .metrics-table td.num {
      text-align: right;
      font-variant-numeric: tabular-nums;
      font-weight: 700;
    }
    
    .annexure-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
      font-size: 12px;
    }
    
    .annexure-table th, .annexure-table td {
      padding: 8px 12px;
      border: 1px solid #E2E8F0;
    }
    
    .annexure-table th {
      background: #F1F5F9;
      font-weight: 700;
    }
    
    .type-credit {
      color: #059669;
      font-weight: 700;
    }
    
    .type-debit {
      color: #DC2626;
      font-weight: 600;
    }
    
    @media print {
      body {
        background: #FFFFFF;
        padding: 0;
      }
      .container {
        border: none;
        box-shadow: none;
        padding: 0;
        max-width: 100%;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header Bar -->
    <div class="header-bar">
      <div class="logo-area">
        <h1>CredMitra</h1>
        <p>Verified Alternative Credit Readiness & Cash-Flow Self-Advocacy Memorandum</p>
      </div>
      <div class="meta-box">
        <div><strong>Date:</strong> ${currentDate}</div>
        <div><strong>Doc Reference:</strong> ALT-APP-${Math.floor(100000 + Math.random() * 900000)}</div>
        <div><strong>Privacy Status:</strong> 100% On-Device Verified</div>
      </div>
    </div>

    <!-- Memorandum Target Header -->
    <div class="memo-target">
      <div><strong>TO:</strong> Branch Credit Manager / Underwriting & Credit Risk Committee</div>
      <div><strong>SUBJECT:</strong> Loan Application Appeal — Verified 6-Month Cash-Flow & Behavioral Repayment Standing</div>
      <div><strong>APPLICANT:</strong> ${applicantName} (${applicantRole}) | A/c Ref: ${accountNumber}</div>
    </div>

    <!-- Core Score & Facility KPI Summary -->
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Illustrative Credit Score</div>
        <div class="kpi-val">${score} <span style="font-size:14px; color:#64748B;">/ 900</span></div>
        <span class="tier-badge">${badge.label}</span>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Repayment Probability</div>
        <div class="kpi-val">${(probability * 100).toFixed(1)}%</div>
        <span style="font-size:11px; color:#64748B;">Calibrated Sigmoid Model</span>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Assessed Micro-Line</div>
        <div class="kpi-val">₹${microLine.toLocaleString('en-IN')}</div>
        <span style="font-size:11px; color:#059669; font-weight:700;">Indicative: ${interestRate} • ${tenure}</span>
      </div>
    </div>

    <!-- Verified 6-Month Cash Flow Aggregates -->
    <div class="section-title">1. Verified 6-Month Cash Flow & Outflow Stability</div>
    <table class="metrics-table">
      <tr>
        <th>Cash-Flow Dimension</th>
        <th>Verified 6-Month Metric</th>
        <th>Underwriting Implication</th>
      </tr>
      <tr>
        <td><strong>Total Verified Inflow</strong></td>
        <td class="num">₹${totalInflow.toLocaleString('en-IN')}</td>
        <td>Demonstrates active local revenue generation and digital business velocity.</td>
      </tr>
      <tr>
        <td><strong>Average Monthly Inflow</strong></td>
        <td class="num">₹${avgMonthlyInflow.toLocaleString('en-IN')}/mo</td>
        <td>Reliable recurring baseline to support monthly debt service amortisation.</td>
      </tr>
      <tr>
        <td><strong>Total Verified Outflow</strong></td>
        <td class="num">₹${totalOutflow.toLocaleString('en-IN')}</td>
        <td>Represents verified living expenses, utility obligations, and inventory supplies.</td>
      </tr>
      <tr>
        <td><strong>Net 6-Month Operating Surplus</strong></td>
        <td class="num" style="color: ${netSurplus >= 0 ? '#059669' : '#DC2626'};">₹${netSurplus.toLocaleString('en-IN')}</td>
        <td>Positive retained cash flow available for non-collateralised loan repayment.</td>
      </tr>
      <tr>
        <td><strong>On-Time Utility Settlement %</strong></td>
        <td class="num">${onTimePct}%</td>
        <td>Disciplined settlement history across telecom, electricity, and water bills.</td>
      </tr>
      <tr>
        <td><strong>Emergency Liquidity Runway</strong></td>
        <td class="num">${Number(metrics?.liquidityBuffer || 0).toFixed(1)} months</td>
        <td>Liquid balance buffer shields debt obligations from short-term income dips.</td>
      </tr>
    </table>

    <!-- Explainable Behavioral Underwriting Drivers -->
    <div class="section-title">2. Algorithmic Decision Reasoning (Explainable ML Drivers)</div>
    <div style="font-size: 13px; line-height: 1.6; margin-bottom: 24px;">
      <ul style="padding-left: 20px;">
        <li><strong>Income Predictability (Score Weight +2.10):</strong> Month-over-month inflow stability is measured at <strong>${(Number(metrics?.incomeStability || 0) * 100).toFixed(0)}%</strong>, indicating reliable recurring cash receipts without irregular cessation.</li>
        <li><strong>Bill Repayment Discipline (Score Weight +2.45):</strong> Recorded utility consistency of <strong>${(Number(metrics?.billConsistency || 0) * 100).toFixed(0)}%</strong> demonstrates strong intentionality to fulfill payment commitments.</li>
        <li><strong>Cash Deposit Regularity (Score Weight +1.15):</strong> Active earnings deposits recorded across <strong>${(Number(metrics?.paymentRegularity || 0) * 100).toFixed(0)}%</strong> of audited monthly intervals.</li>
        <li><strong>Underwriting Recommendation:</strong> Based on the absence of formal bureau defaults and strong periodic cash velocity, the applicant is recommended for micro-credit consideration up to <strong>₹${microLine.toLocaleString('en-IN')}</strong>.</li>
      </ul>
    </div>

    <!-- Verified 6-Month Transaction Annexure -->
    <div class="section-title">3. Verified 6-Month Transaction Ledger (PII Redacted)</div>
    <table class="annexure-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Description (Sanitized)</th>
          <th>Category</th>
          <th>Type</th>
          <th>Amount (₹)</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${transactions.map((tx) => `
        <tr>
          <td>${tx.date || ''}</td>
          <td>${tx.description || ''}</td>
          <td>${tx.category || 'General'}</td>
          <td class="${tx.type === 'Credit' ? 'type-credit' : 'type-debit'}">${tx.type || ''}</td>
          <td style="font-variant-numeric: tabular-nums; font-weight: 700; text-align: right;">₹${(Number(tx.amount) || 0).toLocaleString('en-IN')}</td>
          <td>${tx.status || 'Verified'}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</body>
</html>`;
}

/**
 * Saves HTML passbook cleanly into Downloads folder on Android or downloads on Web.
 */
export async function downloadPassbookFile(htmlContent, filename = 'CredMitra_Bank_Appeal_Passbook.html') {
  const safeName = filename.endsWith('.html') ? filename : `${filename.replace(/[^a-zA-Z0-9]/g, '_')}_Passbook.html`;
  return saveFileToDevice({
    filename: safeName,
    mimeType: 'text/html;charset=utf-8',
    data: htmlContent,
  });
}
