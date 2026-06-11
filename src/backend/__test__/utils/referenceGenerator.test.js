const { generatePaymentReference } = require('../../utils/referenceGenerator');

describe('generatePaymentReference', () => {
  it('should return a string matching PAY-<timestamp>-<5chars>', () => {
    const ref = generatePaymentReference();
    expect(ref).toMatch(/^PAY-\d{13}-[A-Z0-9]{5}$/);
  });

  it('should generate unique references', () => {
    const refs = new Set(Array.from({ length: 50 }, () => generatePaymentReference()));
    expect(refs.size).toBe(50);
  });
});
