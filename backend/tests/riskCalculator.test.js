const { calculateRisk } = require('../utils/riskCalculator');

describe('calculateRisk utility', () => {
  test('classifies scores 1-4 as Low', () => {
    expect(calculateRisk(1, 1)).toEqual({
      likelihood: 1,
      impact: 1,
      riskScore: 1,
      riskLevel: 'Low',
    });
    expect(calculateRisk(2, 2)).toEqual({
      likelihood: 2,
      impact: 2,
      riskScore: 4,
      riskLevel: 'Low',
    });
  });

  test('classifies scores 5-9 as Medium', () => {
    expect(calculateRisk(1, 5).riskLevel).toBe('Medium');
    expect(calculateRisk(3, 3)).toEqual({
      likelihood: 3,
      impact: 3,
      riskScore: 9,
      riskLevel: 'Medium',
    });
  });

  test('classifies scores 10-16 as High', () => {
    expect(calculateRisk(2, 5).riskLevel).toBe('High');
    expect(calculateRisk(4, 4)).toEqual({
      likelihood: 4,
      impact: 4,
      riskScore: 16,
      riskLevel: 'High',
    });
  });

  test('classifies scores 17-25 as Critical', () => {
    expect(calculateRisk(4, 5)).toEqual({
      likelihood: 4,
      impact: 5,
      riskScore: 20,
      riskLevel: 'Critical',
    });
    expect(calculateRisk(5, 5)).toEqual({
      likelihood: 5,
      impact: 5,
      riskScore: 25,
      riskLevel: 'Critical',
    });
  });

  test('throws an error when likelihood or impact is out of 1-5 range', () => {
    expect(() => calculateRisk(0, 3)).toThrow();
    expect(() => calculateRisk(3, 6)).toThrow();
    expect(() => calculateRisk(2.5, 3)).toThrow();
  });
});
