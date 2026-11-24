/**
 * AltScore AI — Live Credit Scoring Math Engine
 *
 * Implements calibrated Logistic Regression log-odds scoring,
 * probability estimation via sigmoid, illustrative 300–900 score mapping,
 * risk categorization, pre-approved micro-line sizing, and feature contributions.
 *
 * Model Formula:
 * logit = β₀ + β₁·x₁ + β₂·x₂ + β₃·x₃ + β₄·x₄
 * Repayment Probability P = 1 / (1 + exp(-logit))
 * Illustrative Score = round(300 + 600 * P) [clamped to 300–900]
 */

export const MODEL_WEIGHTS = {
  intercept: -3.20,
  incomeStability: 2.10,
  billConsistency: 2.45,
  paymentRegularity: 1.15,
  liquidityBuffer: 0.32,
};

export const FEATURE_INFO = {
  incomeStability: {
    name: 'Income Flow Stability',
    shortName: 'Income Stability',
    description: 'Month-over-month cash inflow predictability and variance control',
    weight: 2.10,
    min: 0.0,
    max: 1.0,
    step: 0.01,
    unit: '%',
    formatValue: (v) => `${(v * 100).toFixed(0)}%`,
  },
  billConsistency: {
    name: 'Bill Payment Consistency',
    shortName: 'Bill Consistency',
    description: 'On-time settlement of recurring utility, telecom, and rent obligations',
    weight: 2.45,
    min: 0.0,
    max: 1.0,
    step: 0.01,
    unit: '%',
    formatValue: (v) => `${(v * 100).toFixed(0)}%`,
  },
  paymentRegularity: {
    name: 'Payment Regularity',
    shortName: 'Regularity',
    description: 'Active deposit months without prolonged non-earning calendar gaps',
    weight: 1.15,
    min: 0.0,
    max: 1.0,
    step: 0.01,
    unit: '%',
    formatValue: (v) => `${(v * 100).toFixed(0)}%`,
  },
  liquidityBuffer: {
    name: 'Emergency Liquidity Buffer',
    shortName: 'Liquidity Buffer',
    description: 'Liquid savings runway divided by essential monthly outflow burn rate',
    weight: 0.32,
    min: 0.0,
    max: 6.0,
    step: 0.1,
    unit: 'mo',
    formatValue: (v) => `${v.toFixed(1)} mo`,
  },
};

/**
 * Computes calibrated credit score, repayment probability, risk tier,
 * and pre-approved micro-line from the 4 behavioral features.
 *
 * @param {Object} metrics - { incomeStability, billConsistency, paymentRegularity, liquidityBuffer }
 * @returns {Object} Full calculation breakdown
 */
export function calculateCreditMetrics(metrics) {
  const x1 = Math.max(0, Math.min(1, metrics.incomeStability ?? 0.7));
  const x2 = Math.max(0, Math.min(1, metrics.billConsistency ?? 0.8));
  const x3 = Math.max(0, Math.min(1, metrics.paymentRegularity ?? 0.75));
  const x4 = Math.max(0, Math.min(6, metrics.liquidityBuffer ?? 2.5));

  // Compute exact linear logit contributions
  const contrib1 = MODEL_WEIGHTS.incomeStability * x1;
  const contrib2 = MODEL_WEIGHTS.billConsistency * x2;
  const contrib3 = MODEL_WEIGHTS.paymentRegularity * x3;
  const contrib4 = MODEL_WEIGHTS.liquidityBuffer * x4;

  const logit = MODEL_WEIGHTS.intercept + contrib1 + contrib2 + contrib3 + contrib4;

  // Sigmoid probability of on-time loan settlement
  const probability = 1 / (1 + Math.exp(-logit));

  // Illustrative 300–900 score bounded linearly
  const rawScore = 300 + 600 * probability;
  const score = Math.max(300, Math.min(900, Math.round(rawScore)));

  // Risk Tier categorization using Earthy Accent Palette
  let riskTier = 'High Risk';
  let riskTierLabel = 'High Risk Tier';
  let riskTierColor = 'text-[#C46D4E] bg-[#EFE0DA] border-[#C46D4E]/40';
  let badgeColorHex = '#C46D4E';
  let eligibilityStatus = 'Credit Builder Line';
  let statusColor = 'text-[#C46D4E] bg-[#EFE0DA] border-[#C46D4E]/30';

  if (score >= 810) {
    riskTier = 'Prime';
    riskTierLabel = 'Prime Tier';
    riskTierColor = 'text-[#4F7A65] bg-[#DCE6DF] border-[#4F7A65]/40';
    badgeColorHex = '#4F7A65';
    eligibilityStatus = 'Pre-Approved';
    statusColor = 'text-[#4F7A65] bg-[#DCE6DF] border-[#4F7A65]/30';
  } else if (score >= 720) {
    riskTier = 'Near-Prime';
    riskTierLabel = 'Near-Prime Tier';
    riskTierColor = 'text-[#C58B32] bg-[#F0E6D2] border-[#C58B32]/40';
    badgeColorHex = '#C58B32';
    eligibilityStatus = 'Eligible with Review';
    statusColor = 'text-[#C58B32] bg-[#F0E6D2] border-[#C58B32]/30';
  }

  // Pre-approved micro-line scaling (₹10,000 to ₹1,00,000)
  let microLine = 10000;
  if (score < 720) {
    // High Risk: ₹10,000 - ₹20,000 builder micro-line
    const factor = Math.max(0, (score - 300) / 420);
    microLine = Math.round((10000 + factor * 10000) / 1000) * 1000;
  } else if (score < 810) {
    // Near-Prime: ₹25,000 - ₹60,000 credit line
    const factor = (score - 720) / 90;
    microLine = Math.round((25000 + factor * 35000) / 1000) * 1000;
  } else {
    // Prime: ₹65,000 - ₹1,00,000 maximum micro-line
    const factor = Math.min(1, (score - 810) / 90);
    microLine = Math.round((65000 + factor * 35000) / 1000) * 1000;
  }

  return {
    score,
    probability,
    logit,
    riskTier,
    riskTierLabel,
    riskTierColor,
    badgeColorHex,
    microLine,
    eligibilityStatus,
    statusColor,
    inputs: {
      incomeStability: x1,
      billConsistency: x2,
      paymentRegularity: x3,
      liquidityBuffer: x4,
    },
    contributions: {
      intercept: MODEL_WEIGHTS.intercept,
      incomeStability: contrib1,
      billConsistency: contrib2,
      paymentRegularity: contrib3,
      liquidityBuffer: contrib4,
    },
  };
}

/**
 * Computes deltas between simulated scenario and baseline scenario.
 *
 * @param {Object} simulated - calculateCreditMetrics() result
 * @param {Object} baseline - calculateCreditMetrics() result
 * @returns {Object} Deltas breakdown
 */
export function calculateDeltas(simulated, baseline) {
  if (!simulated || !baseline) {
    return {
      scoreDelta: 0,
      probabilityDelta: 0,
      microLineDelta: 0,
      hasChanged: false,
    };
  }

  const scoreDelta = simulated.score - baseline.score;
  const probabilityDelta = simulated.probability - baseline.probability;
  const microLineDelta = simulated.microLine - baseline.microLine;

  const incomeDelta = simulated.inputs.incomeStability - baseline.inputs.incomeStability;
  const billDelta = simulated.inputs.billConsistency - baseline.inputs.billConsistency;
  const regularityDelta = simulated.inputs.paymentRegularity - baseline.inputs.paymentRegularity;
  const bufferDelta = simulated.inputs.liquidityBuffer - baseline.inputs.liquidityBuffer;

  const hasChanged =
    scoreDelta !== 0 ||
    Math.abs(incomeDelta) > 0.001 ||
    Math.abs(billDelta) > 0.001 ||
    Math.abs(regularityDelta) > 0.001 ||
    Math.abs(bufferDelta) > 0.01;

  return {
    scoreDelta,
    probabilityDelta,
    microLineDelta,
    hasChanged,
    featureDeltas: {
      incomeStability: incomeDelta,
      billConsistency: billDelta,
      paymentRegularity: regularityDelta,
      liquidityBuffer: bufferDelta,
    },
  };
}

/**
 * Calculates standard reducing-balance Monthly EMI, Total Interest, and Total Payable.
 *
 * @param {number} principal - Loan principal in ₹
 * @param {number} annualRate - Annual interest rate in % (e.g. 11.5)
 * @param {number} tenureMonths - Tenure in months (e.g. 12)
 * @returns {Object} { emi, totalInterest, totalPayable }
 */
export function calculateLoanEmi(principal, annualRate, tenureMonths) {
  const p = Math.max(1000, Number(principal) || 10000);
  const n = Math.max(1, Number(tenureMonths) || 12);
  const rate = Math.max(0.1, Number(annualRate) || 12.0);
  const r = rate / (12 * 100);

  const emi = Math.round((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
  const totalPayable = emi * n;
  const totalInterest = Math.max(0, totalPayable - p);

  return {
    emi,
    totalInterest,
    totalPayable,
  };
}

/**
 * Reverse loan mapper: Maps a target loan amount (₹10,000 to ₹1,50,000)
 * to the exact minimum Credit Score required (300–900), interest rate, and eligible tenures.
 *
 * @param {number} desiredAmount - Desired loan amount in ₹
 * @returns {Object} { amount, requiredScore, interestRate, eligibleTenures, tier }
 */
export function getScoreNeededForLoan(desiredAmount) {
  const amount = Math.max(10000, Math.min(150000, Number(desiredAmount) || 50000));

  let requiredScore;
  let interestRate;
  let eligibleTenures;
  let tier;

  if (amount <= 25000) {
    // ₹10k - ₹25k: Credit Builder Line (Score 580 to 650, 16.5% to 15.5%)
    const t = (amount - 10000) / 15000;
    requiredScore = Math.round(580 + t * 70);
    interestRate = 16.5 - t * 1.0;
    eligibleTenures = [6, 12];
    tier = 'Credit Builder';
  } else if (amount <= 60000) {
    // ₹25k - ₹60k: Near-Prime Line (Score 650 to 740, 15.5% to 13.5%)
    const t = (amount - 25000) / 35000;
    requiredScore = Math.round(650 + t * 90);
    interestRate = 15.5 - t * 2.0;
    eligibleTenures = [6, 12, 18];
    tier = 'Near-Prime';
  } else if (amount <= 100000) {
    // ₹60k - ₹100k: Prime Line (Score 740 to 810, 13.5% to 11.5%)
    const t = (amount - 60000) / 40000;
    requiredScore = Math.round(740 + t * 70);
    interestRate = 13.5 - t * 2.0;
    eligibleTenures = [6, 12, 18, 24];
    tier = 'Prime';
  } else {
    // ₹100k - ₹150k: Super-Prime Facility (Score 810 to 875, 11.5% to 10.5%)
    const t = (amount - 100000) / 50000;
    requiredScore = Math.round(810 + t * 65);
    interestRate = 11.5 - t * 1.0;
    eligibleTenures = [12, 18, 24];
    tier = 'Super-Prime';
  }

  return {
    amount,
    requiredScore: Math.min(900, Math.max(300, requiredScore)),
    interestRate: Number(interestRate.toFixed(1)),
    eligibleTenures,
    tier,
  };
}

/**
 * Calculates a concrete, plain-English behavioral improvement roadmap
 * to close the credit score gap between current standing and a target score.
 *
 * @param {Object} currentMetrics - { incomeStability, billConsistency, paymentRegularity, liquidityBuffer }
 * @param {number} targetScore - Desired credit score (300–900)
 * @param {number} liquidBalance - User's current verified liquid balance in ₹
 * @returns {Object} { alreadyEligible, currentScore, targetScore, scoreGap, recommendations }
 */
export function getImprovementRoadmap(currentMetrics = {}, targetScore = 750, liquidBalance = 28500) {
  const current = calculateCreditMetrics(currentMetrics);
  const currentScore = current.score;
  const target = Math.max(300, Math.min(900, Math.round(targetScore)));
  const scoreGap = target - currentScore;

  if (scoreGap <= 0) {
    return {
      alreadyEligible: true,
      currentScore,
      targetScore: target,
      scoreGap: 0,
      recommendations: [],
    };
  }

  // Convert current score and target score to logits
  const pCurrent = Math.max(0.01, Math.min(0.99, (currentScore - 300) / 600));
  const pTarget = Math.max(0.01, Math.min(0.99, (target - 300) / 600));
  const zCurrent = Math.log(pCurrent / (1 - pCurrent));
  const zTarget = Math.log(pTarget / (1 - pTarget));
  let remainingZ = Math.max(0.05, zTarget - zCurrent);

  const x1 = current.inputs.incomeStability;
  const x2 = current.inputs.billConsistency;
  const x3 = current.inputs.paymentRegularity;
  const x4 = current.inputs.liquidityBuffer;

  // Available headroom per metric
  const headroom = {
    billConsistency: {
      key: 'billConsistency',
      title: 'Bill Payment Discipline',
      currentVal: x2,
      maxVal: 1.0,
      weight: MODEL_WEIGHTS.billConsistency, // 2.45
      unit: '%',
      format: (v) => `${(v * 100).toFixed(0)}%`,
      colorHex: '#4F7A65',
      tintBg: 'bg-[#DCE6DF]',
      textAccent: 'text-[#4F7A65]',
      borderAccent: 'border-[#4F7A65]/40',
      actionHint: 'Activate UPI auto-mandates for all electricity, telecom, and rent settlements to eliminate payment drift.',
    },
    incomeStability: {
      key: 'incomeStability',
      title: 'Income Inflow Regularity',
      currentVal: x1,
      maxVal: 0.98,
      weight: MODEL_WEIGHTS.incomeStability, // 2.10
      unit: '%',
      format: (v) => `${(v * 100).toFixed(0)}%`,
      colorHex: '#3B6790',
      tintBg: 'bg-[#DCE5EE]',
      textAccent: 'text-[#3B6790]',
      borderAccent: 'border-[#3B6790]/40',
      actionHint: 'Consolidate client invoicing cycles into predictable monthly settlement windows to minimize standard deviation.',
    },
    liquidityBuffer: {
      key: 'liquidityBuffer',
      title: 'Emergency Savings Cushion',
      currentVal: x4,
      maxVal: 5.0,
      weight: MODEL_WEIGHTS.liquidityBuffer, // 0.32
      unit: 'mo',
      format: (v) => `${v.toFixed(1)} mo`,
      colorHex: '#C46D4E',
      tintBg: 'bg-[#EFE0DA]',
      textAccent: 'text-[#C46D4E]',
      borderAccent: 'border-[#C46D4E]/40',
      actionHint: 'Preserve liquid savings to build a wider cash buffer runway against seasonal earnings dips.',
    },
    paymentRegularity: {
      key: 'paymentRegularity',
      title: 'Deposit Frequency',
      currentVal: x3,
      maxVal: 1.0,
      weight: MODEL_WEIGHTS.paymentRegularity, // 1.15
      unit: '%',
      format: (v) => `${(v * 100).toFixed(0)}%`,
      colorHex: '#C58B32',
      tintBg: 'bg-[#F0E6D2]',
      textAccent: 'text-[#C58B32]',
      borderAccent: 'border-[#C58B32]/40',
      actionHint: 'Maintain at least one verifiable active banking deposit or client payout in every calendar month.',
    },
  };

  // Prioritize allocations by leverage (Bill Consistency -> Income Stability -> Liquidity Buffer -> Regularity)
  const priorityOrder = ['billConsistency', 'incomeStability', 'liquidityBuffer', 'paymentRegularity'];
  const recommendations = [];

  for (const metricKey of priorityOrder) {
    if (remainingZ <= 0.01) break;

    const item = headroom[metricKey];
    const availableCapacity = Math.max(0, item.maxVal - item.currentVal);
    if (availableCapacity < 0.02) continue;

    const maxZFromThis = availableCapacity * item.weight;
    // Allocate up to 60% of remainingZ or available capacity
    const zAllocated = Math.min(remainingZ, maxZFromThis);
    if (zAllocated < 0.02) continue;

    const deltaX = zAllocated / item.weight;
    const targetX = Math.min(item.maxVal, item.currentVal + deltaX);
    remainingZ -= zAllocated;

    // Approximate score points contributed by this metric
    const pointsContrib = Math.max(4, Math.round((zAllocated / (zTarget - zCurrent)) * scoreGap));

    let specificAction = item.actionHint;
    if (metricKey === 'liquidityBuffer') {
      const burnRate = x4 > 0.1 ? liquidBalance / x4 : 10000;
      const neededCash = Math.round((deltaX * burnRate) / 500) * 500;
      specificAction = `Add approximately ₹${neededCash.toLocaleString('en-IN')} to your savings buffer (reaching a ${targetX.toFixed(1)}-month cash runway).`;
    } else if (metricKey === 'billConsistency') {
      specificAction = `Raise on-time bill repayments from ${(item.currentVal * 100).toFixed(0)}% → ${(targetX * 100).toFixed(0)}% by activating UPI auto-debits.`;
    } else if (metricKey === 'incomeStability') {
      specificAction = `Improve monthly inflow predictability from ${(item.currentVal * 100).toFixed(0)}% → ${(targetX * 100).toFixed(0)}% by steadying client payout cycles.`;
    }

    recommendations.push({
      key: metricKey,
      title: item.title,
      currentVal: item.format(item.currentVal),
      targetVal: item.format(targetX),
      currentRaw: item.currentVal,
      targetRaw: targetX,
      maxVal: item.maxVal,
      unit: item.unit,
      pointsGain: pointsContrib,
      actionStep: specificAction,
      colorHex: item.colorHex,
      tintBg: item.tintBg,
      textAccent: item.textAccent,
      borderAccent: item.borderAccent,
    });
  }

  return {
    alreadyEligible: false,
    currentScore,
    targetScore: target,
    scoreGap,
    recommendations,
  };
}
