/**
 * Shared database initialisation / seed logic.
 * The exact same seed routine was copy-pasted across all three server files.
 *
 * @param {Object} Usuario – model with crearTabla(), obtenerTodos(), crear()
 * @param {Object} Pago    – model with crearTabla()
 * @param {string} dbLabel – human-readable DB name for log messages
 */
const { SEED_USERS } = require('./constants');

async function inicializarBaseDeDatos(Usuario, Pago, dbLabel) {
  try {
    console.log(`🔄 Inicializando base de datos ${dbLabel}...`);

    await Usuario.crearTabla();
    await Pago.crearTabla();

    const usuarios = await Usuario.obtenerTodos();
    if (usuarios.length === 0) {
      console.log('📝 Insertando datos de prueba...');

      for (const u of SEED_USERS) {
        await Usuario.crear(u.nombre, u.email, u.matricula, u.carrera);
      }

      console.log('✅ Datos de prueba insertados');
    } else {
      console.log(`📊 Ya existen ${usuarios.length} usuarios en la base de datos`);
    }
  } catch (error) {
    console.error('❌ Error inicializando base de datos:', error);
  }
}

module.exports = { inicializarBaseDeDatos };
