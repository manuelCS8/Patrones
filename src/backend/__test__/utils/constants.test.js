const { ESTADOS_VALIDOS, SEED_USERS } = require('../../utils/constants');

describe('constants', () => {
  it('ESTADOS_VALIDOS should contain the three valid states', () => {
    expect(ESTADOS_VALIDOS).toEqual(['pendiente', 'completado', 'cancelado']);
  });

  it('SEED_USERS should have 3 users with required fields', () => {
    expect(SEED_USERS).toHaveLength(3);
    SEED_USERS.forEach(u => {
      expect(u).toHaveProperty('nombre');
      expect(u).toHaveProperty('email');
      expect(u).toHaveProperty('matricula');
      expect(u).toHaveProperty('carrera');
    });
  });
});
