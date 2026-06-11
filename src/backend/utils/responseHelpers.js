/**
 * Shared HTTP response helpers.
 * Replaces the duplicated try/catch → res.status().json() blocks
 * found across every route file.
 */

function sendError(res, status, message, details) {
  const body = { error: message };
  if (details !== undefined) body.detalles = details;
  return res.status(status).json(body);
}

function sendSuccess(res, data, status = 200) {
  return res.status(status).json(data);
}

/**
 * Handles the `{ success, ...rest }` envelope returned by PagoService.
 * Eliminates the repeated if/else blocks in pagos-patterns routes.
 */
function handleServiceResult(res, resultado, successStatus = 200) {
  if (resultado.success) {
    return res.status(successStatus).json({ success: true, ...resultado });
  }
  return res.status(400).json({ success: false, error: resultado.error });
}

/**
 * Wraps an async route handler so that unhandled rejections are forwarded
 * to the Express error-handling middleware instead of crashing the process.
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = { sendError, sendSuccess, handleServiceResult, asyncHandler };
