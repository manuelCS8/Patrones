/**
 * Pruebas unitarias para PagoBuilder Pattern
 * Cobertura completa del patrón Builder
 */

const { PagoBuilder, PagoBuilderDirector } = require('../../patterns/PagoBuilder');

describe('PagoBuilder Pattern', () => {
  let builder;

  beforeEach(() => {
    builder = new PagoBuilder();
  });

  describe('Constructor y Reset', () => {
    it('debería inicializar un builder vacío', () => {
      expect(builder.pago).toBeDefined();
      expect(builder.pago.usuario_id).toBeNull();
      expect(builder.pago.concepto).toBe('');
      expect(builder.pago.monto).toBe(0);
    });

    it('debería resetear el builder correctamente', () => {
      builder.setUsuario(1).setConcepto('Test').setMonto(100);
      const resetBuilder = builder.reset();
      
      expect(resetBuilder).toBe(builder); // Debe retornar this
      expect(builder.pago.usuario_id).toBeNull();
      expect(builder.pago.concepto).toBe('');
      expect(builder.pago.monto).toBe(0);
    });
  });

  describe('Métodos de Construcción', () => {
    it('debería configurar usuario correctamente', () => {
      const result = builder.setUsuario(123);
      
      expect(result).toBe(builder); // Debe retornar this
      expect(builder.pago.usuario_id).toBe(123);
    });

    it('debería configurar concepto correctamente', () => {
      const result = builder.setConcepto('Inscripción Semestral');
      
      expect(result).toBe(builder);
      expect(builder.pago.concepto).toBe('Inscripción Semestral');
    });

    it('debería configurar monto correctamente', () => {
      const result = builder.setMonto(1500.50);
      
      expect(result).toBe(builder);
      expect(builder.pago.monto).toBe(1500.50);
    });

    it('debería rechazar monto negativo', () => {
      expect(() => {
        builder.setMonto(-100);
      }).toThrow('El monto no puede ser negativo');
    });

    it('debería configurar estado correctamente', () => {
      const result = builder.setEstado('completado');
      
      expect(result).toBe(builder);
      expect(builder.pago.estado).toBe('completado');
    });

    it('debería rechazar estado inválido', () => {
      expect(() => {
        builder.setEstado('invalido');
      }).toThrow('Estado inválido. Debe ser uno de: pendiente, completado, cancelado');
    });

    it('debería configurar referencia correctamente', () => {
      const result = builder.setReferencia('REF-123');
      
      expect(result).toBe(builder);
      expect(builder.pago.referencia).toBe('REF-123');
    });

    it('debería generar referencia automática', () => {
      const result = builder.generarReferenciaAutomatica();
      
      expect(result).toBe(builder);
      expect(builder.pago.referencia).toMatch(/^PAY-\d{13}-[A-Z0-9]{5}$/);
    });

    it('debería configurar metadata correctamente', () => {
      const result = builder.setMetadata({ tipo: 'test', valor: 123 });
      
      expect(result).toBe(builder);
      expect(builder.pago.metadata).toEqual({ tipo: 'test', valor: 123 });
    });

    it('debería combinar metadata correctamente', () => {
      builder.setMetadata({ tipo: 'test' });
      const result = builder.setMetadata({ valor: 123, otro: 'campo' });
      
      expect(result).toBe(builder);
      expect(builder.pago.metadata).toEqual({ 
        tipo: 'test', 
        valor: 123, 
        otro: 'campo' 
      });
    });
  });

  describe('Métodos de Construcción Especializados', () => {
    it('debería crear pago de inscripción correctamente', () => {
      const result = builder.crearPagoInscripcion(1, 2000, '2024-1');
      
      expect(result).toBe(builder);
      expect(builder.pago.usuario_id).toBe(1);
      expect(builder.pago.concepto).toBe('Inscripción Semestre 2024-1');
      expect(builder.pago.monto).toBe(2000);
      expect(builder.pago.estado).toBe('pendiente');
      expect(builder.pago.referencia).toMatch(/^PAY-\d{13}-[A-Z0-9]{5}$/);
      expect(builder.pago.metadata).toEqual({
        tipo: 'inscripcion',
        semestre: '2024-1',
        automatico: true
      });
    });

    it('debería crear pago de colegiatura correctamente', () => {
      const result = builder.crearPagoColegiatura(2, 1500, 'Enero');
      
      expect(result).toBe(builder);
      expect(builder.pago.usuario_id).toBe(2);
      expect(builder.pago.concepto).toBe('Colegiatura Enero');
      expect(builder.pago.monto).toBe(1500);
      expect(builder.pago.estado).toBe('pendiente');
      expect(builder.pago.referencia).toMatch(/^PAY-\d{13}-[A-Z0-9]{5}$/);
      expect(builder.pago.metadata).toEqual({
        tipo: 'colegiatura',
        mes: 'Enero',
        automatico: true
      });
    });

    it('debería crear pago personalizado correctamente', () => {
      const result = builder.crearPagoPersonalizado(3, 'Pago Especial', 3000);
      
      expect(result).toBe(builder);
      expect(builder.pago.usuario_id).toBe(3);
      expect(builder.pago.concepto).toBe('Pago Especial');
      expect(builder.pago.monto).toBe(3000);
      expect(builder.pago.estado).toBe('pendiente');
      expect(builder.pago.referencia).toMatch(/^PAY-\d{13}-[A-Z0-9]{5}$/);
      expect(builder.pago.metadata).toEqual({
        tipo: 'personalizado',
        automatico: true
      });
    });
  });

  describe('Método Build', () => {
    it('debería construir pago válido correctamente', () => {
      const pago = builder
        .setUsuario(1)
        .setConcepto('Test Payment')
        .setMonto(1000)
        .setEstado('pendiente')
        .setReferencia('REF-123')
        .build();

      expect(pago).toEqual({
        usuario_id: 1,
        concepto: 'Test Payment',
        monto: 1000,
        estado: 'pendiente',
        referencia: 'REF-123',
        fecha_creacion: expect.any(Date),
        fecha_actualizacion: expect.any(Date),
        metadata: {}
      });
    });

    it('debería retornar copia del objeto', () => {
      const pago1 = builder.setUsuario(1).setConcepto('Test').setMonto(100).build();
      const pago2 = builder.setUsuario(2).setConcepto('Test2').setMonto(200).build();

      expect(pago1.usuario_id).toBe(1);
      expect(pago2.usuario_id).toBe(2);
      expect(pago1.usuario_id).not.toBe(pago2.usuario_id);
    });

    it('debería fallar sin usuario_id', () => {
      expect(() => {
        builder.setConcepto('Test').setMonto(100).build();
      }).toThrow('Usuario ID es requerido');
    });

    it('debería fallar sin concepto', () => {
      expect(() => {
        builder.setUsuario(1).setMonto(100).build();
      }).toThrow('Concepto es requerido');
    });

    it('debería fallar con monto inválido', () => {
      expect(() => {
        builder.setUsuario(1).setConcepto('Test').setMonto(0).build();
      }).toThrow('Monto debe ser mayor a 0');
    });
  });

  describe('PagoBuilderDirector', () => {
    let director;

    beforeEach(() => {
      director = PagoBuilder.crearDirector();
    });

    it('debería crear director correctamente', () => {
      expect(director).toBeInstanceOf(PagoBuilderDirector);
      expect(director.builder).toBeInstanceOf(PagoBuilder);
    });

    it('debería construir pago de inscripción completo sin descuentos', () => {
      const pago = director.construirPagoInscripcionCompleto(1, 2000, '2024-1');

      expect(pago.usuario_id).toBe(1);
      expect(pago.concepto).toBe('Inscripción Semestre 2024-1');
      expect(pago.monto).toBe(2000);
      expect(pago.metadata.descuentos).toBeUndefined();
    });

    it('debería construir pago de inscripción completo con descuentos', () => {
      const descuentos = [100, 50];
      const pago = director.construirPagoInscripcionCompleto(1, 2000, '2024-1', descuentos);

      expect(pago.usuario_id).toBe(1);
      expect(pago.concepto).toBe('Inscripción Semestre 2024-1');
      expect(pago.monto).toBe(1850); // 2000 - 150 de descuentos
      expect(pago.metadata.descuentos).toEqual([100, 50]);
      expect(pago.metadata.montoOriginal).toBe(2000);
      expect(pago.metadata.montoFinal).toBe(1850);
    });

    it('debería manejar descuentos que exceden el monto', () => {
      const descuentos = [2500]; // Más que el monto original
      const pago = director.construirPagoInscripcionCompleto(1, 2000, '2024-1', descuentos);

      expect(pago.monto).toBe(0); // No puede ser negativo
      expect(pago.metadata.montoFinal).toBe(0);
    });
  });

  describe('Fluent Interface', () => {
    it('debería permitir encadenamiento de métodos', () => {
      const result = builder
        .setUsuario(1)
        .setConcepto('Test')
        .setMonto(100)
        .setEstado('pendiente')
        .setReferencia('REF-123')
        .setMetadata({ tipo: 'test' });

      expect(result).toBe(builder);
      expect(builder.pago.usuario_id).toBe(1);
      expect(builder.pago.concepto).toBe('Test');
      expect(builder.pago.monto).toBe(100);
      expect(builder.pago.estado).toBe('pendiente');
      expect(builder.pago.referencia).toBe('REF-123');
      expect(builder.pago.metadata.tipo).toBe('test');
    });
  });
});
