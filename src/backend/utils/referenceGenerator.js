/**
 * Generates a unique payment reference string.
 * Centralises the `PAY-<timestamp>-<random>` logic previously duplicated
 * in models/pagos.js, models/pagos-sqlite.js, PagoBuilder.js, and
 * ValidationStrategy.js.
 *
 * @returns {string} e.g. "PAY-1700000000000-A1B2C"
 */
function generatePaymentReference() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 5).toUpperCase();
  return `PAY-${timestamp}-${random}`;
}

module.exports = { generatePaymentReference };
