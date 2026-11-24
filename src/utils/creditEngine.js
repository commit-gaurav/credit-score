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
