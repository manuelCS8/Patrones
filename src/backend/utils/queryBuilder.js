/**
 * Builds a dynamic UPDATE query from an object of column→value pairs.
 * Extracted from the near-identical logic in UsuarioDAO.update()
 * and PagoDAO.update().
 *
 * @param {string}  table      – table name
 * @param {number}  id         – row id
 * @param {Object}  updateData – { column: value, … }
 * @param {Object}  [options]
 * @param {boolean} [options.autoTimestamp] – append `fecha_actualizacion = CURRENT_TIMESTAMP`
 * @returns {{ sql: string, params: any[] }}
 */
function buildDynamicUpdate(table, id, updateData, options = {}) {
  const fields = [];
  const values = [];

  Object.keys(updateData).forEach(key => {
    if (updateData[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(updateData[key]);
    }
  });

  if (fields.length === 0) {
    throw new Error('No hay datos para actualizar');
  }

  if (options.autoTimestamp && !fields.some(f => f.startsWith('fecha_actualizacion'))) {
    fields.push('fecha_actualizacion = CURRENT_TIMESTAMP');
  }

  values.push(id);
  const sql = `UPDATE ${table} SET ${fields.join(', ')} WHERE id = ?`;
  return { sql, params: values };
}

module.exports = { buildDynamicUpdate };
