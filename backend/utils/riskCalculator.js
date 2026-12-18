/**
 * Calculates Risk Score = Likelihood * Impact (scale 1-5 each)
 * and classifies into Low (1-4), Medium (5-9), High (10-16), or Critical (17-25).
 */
function calculateRisk(likelihood, impact) {
  const l = Number(likelihood);
  const i = Number(impact);

  if (!Number.isInteger(l) || l < 1 || l > 5) {
    throw new Error('Likelihood must be an integer between 1 and 5.');
  }
  if (!Number.isInteger(i) || i < 1 || i > 5) {
    throw new Error('Impact must be an integer between 1 and 5.');
  }

  const riskScore = l * i;
  let riskLevel = 'Low';

  if (riskScore >= 17) {
    riskLevel = 'Critical';
  } else if (riskScore >= 10) {
    riskLevel = 'High';
  } else if (riskScore >= 5) {
    riskLevel = 'Medium';
  }

  return {
    likelihood: l,
    impact: i,
    riskScore,
    riskLevel,
  };
}

module.exports = { calculateRisk };
