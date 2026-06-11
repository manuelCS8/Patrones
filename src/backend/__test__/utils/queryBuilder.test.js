const { buildDynamicUpdate } = require('../../utils/queryBuilder');

describe('buildDynamicUpdate', () => {
  it('should build an UPDATE query with params', () => {
    const { sql, params } = buildDynamicUpdate('users', 1, { name: 'Ana', email: 'a@b.com' });
    expect(sql).toBe('UPDATE users SET name = ?, email = ? WHERE id = ?');
    expect(params).toEqual(['Ana', 'a@b.com', 1]);
  });

  it('should skip undefined values', () => {
    const { sql, params } = buildDynamicUpdate('users', 2, { name: 'Bob', age: undefined });
    expect(sql).toBe('UPDATE users SET name = ? WHERE id = ?');
    expect(params).toEqual(['Bob', 2]);
  });

  it('should throw when no valid fields', () => {
    expect(() => buildDynamicUpdate('users', 1, { a: undefined }))
      .toThrow('No hay datos para actualizar');
  });

  it('should add auto timestamp when option set', () => {
    const { sql } = buildDynamicUpdate('pagos', 1, { estado: 'completado' }, { autoTimestamp: true });
    expect(sql).toContain('fecha_actualizacion = CURRENT_TIMESTAMP');
  });

  it('should not duplicate timestamp if already present', () => {
    const { sql } = buildDynamicUpdate('pagos', 1, { fecha_actualizacion: 'now' }, { autoTimestamp: true });
    expect((sql.match(/fecha_actualizacion/g) || []).length).toBe(1);
  });
});
