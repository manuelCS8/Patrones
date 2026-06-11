/**
 * Builder Pattern - Patrón Creacional
 * Permite construir objetos complejos paso a paso
 * Útil para crear pagos con diferentes configuraciones
 */

const crypto = require('crypto');

class PagoBuilder {
  constructor() {
    this.reset();
  }

  reset() {
    this.pago = {
      usuario_id: null,
      concepto: '',
      monto: 0,
      estado: 'pendiente',
      referencia: null,
      fecha_creacion: new Date(),
      fecha_actualizacion: new Date(),
      metadata: {}
    };
    return this;
  }

  setUsuario(usuarioId) {
    this.pago.usuario_id = usuarioId;
    return this;
  }

  setConcepto(concepto) {
    this.pago.concepto = concepto;
    return this;
  }

  setMonto(monto) {
    if (monto < 0) {
      throw new Error('El monto no puede ser negativo');
    }
    this.pago.monto = parseFloat(monto);
    return this;
  }

  setEstado(estado) {
    const estadosValidos = ['pendiente', 'completado', 'cancelado'];
    if (!estadosValidos.includes(estado)) {
      throw new Error(`Estado inválido. Debe ser uno de: ${estadosValidos.join(', ')}`);
    }
    this.pago.estado = estado;
    return this;
  }

  setReferencia(referencia) {
    this.pago.referencia = referencia;
    return this;
  }

  generarReferenciaAutomatica() {
    const timestamp = Date.now();
    const random = crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 5);
    this.pago.referencia = `PAY-${timestamp}-${random}`;
    return this;
  }

  setMetadata(metadata) {
    this.pago.metadata = { ...this.pago.metadata, ...metadata };
    return this;
  }

  setFechaCreacion(fecha) {
    this.pago.fecha_creacion = fecha;
    return this;
  }

  // Método para crear pagos de inscripción
  crearPagoInscripcion(usuarioId, monto, semestre) {
    return this.reset()
      .setUsuario(usuarioId)
      .setConcepto(`Inscripción Semestre ${semestre}`)
      .setMonto(monto)
      .setEstado('pendiente')
      .generarReferenciaAutomatica()
      .setMetadata({
        tipo: 'inscripcion',
        semestre: semestre,
        automatico: true
      });
  }

  // Método para crear pagos de colegiatura
  crearPagoColegiatura(usuarioId, monto, mes) {
    return this.reset()
      .setUsuario(usuarioId)
      .setConcepto(`Colegiatura ${mes}`)
      .setMonto(monto)
      .setEstado('pendiente')
      .generarReferenciaAutomatica()
      .setMetadata({
        tipo: 'colegiatura',
        mes: mes,
        automatico: true
      });
  }

  // Método para crear pagos personalizados
  crearPagoPersonalizado(usuarioId, concepto, monto) {
    return this.reset()
      .setUsuario(usuarioId)
      .setConcepto(concepto)
      .setMonto(monto)
      .setEstado('pendiente')
      .generarReferenciaAutomatica()
      .setMetadata({
        tipo: 'personalizado',
        automatico: true
      });
  }

  build() {
    // Validaciones finales
    if (!this.pago.usuario_id) {
      throw new Error('Usuario ID es requerido');
    }
    if (!this.pago.concepto) {
      throw new Error('Concepto es requerido');
    }
    if (this.pago.monto <= 0) {
      throw new Error('Monto debe ser mayor a 0');
    }

    // Retornar una copia del objeto para evitar modificaciones
    return { ...this.pago };
  }

  // Método estático para crear director (opcional)
  static crearDirector() {
    return new PagoBuilderDirector();
  }
}

/**
 * Director Pattern - Opcional, para casos complejos
 * Define el orden de construcción de objetos complejos
 */
class PagoBuilderDirector {
  constructor(builder) {
    this.builder = builder || new PagoBuilder();
  }

  construirPagoInscripcionCompleto(usuarioId, monto, semestre, descuentos = []) {
    this.builder.reset();
    
    // Crear el pago base
    this.builder
      .setUsuario(usuarioId)
      .setConcepto(`Inscripción Semestre ${semestre}`)
      .setMonto(monto)
      .setEstado('pendiente')
      .setMetadata({
        tipo: 'inscripcion',
        semestre: semestre,
        montoOriginal: monto
      });

    // Aplicar descuentos si existen
    if (descuentos.length > 0) {
      const totalDescuentos = descuentos.reduce((sum, descuento) => sum + descuento, 0);
      const montoFinal = Math.max(0, monto - totalDescuentos); // No puede ser negativo
      
      this.builder.setMonto(montoFinal);
      this.builder.setMetadata({
        tipo: 'inscripcion',
        semestre: semestre,
        descuentos: descuentos,
        montoOriginal: monto,
        montoFinal: montoFinal
      });
    }

    // Si el monto final es 0, crear el pago directamente sin validación estricta
    if (this.builder.pago.monto === 0) {
      return { ...this.builder.pago };
    }

    return this.builder.build();
  }
}

module.exports = { PagoBuilder, PagoBuilderDirector };
