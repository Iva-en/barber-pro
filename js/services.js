(function (global) {
  'use strict';
  function normalize(input) {
    return {
      name: String(input.name || '').trim().replace(/\s+/g, ' '),
      description: String(input.description || '').trim().replace(/\s+/g, ' '),
      duration: Number(input.duration),
      price: Number(input.price)
    };
  }
  function validate(input) {
    const service = normalize(input); const errors = {};
    if (!service.name) errors.name = 'Ingresa el nombre del servicio.';
    if (!service.description) errors.description = 'Ingresa la descripción del servicio.';
    if (input.duration === undefined || input.duration === null || String(input.duration).trim() === '') errors.duration = 'Ingresa la duración del servicio.';
    else if (!Number.isFinite(service.duration) || service.duration <= 0) errors.duration = 'La duración debe ser mayor a cero.';
    else if (!Number.isInteger(service.duration)) errors.duration = 'La duración debe indicarse en minutos completos.';
    if (input.price === undefined || input.price === null || String(input.price).trim() === '') errors.price = 'Ingresa el precio del servicio.';
    else if (!Number.isFinite(service.price) || service.price <= 0) errors.price = 'El precio debe ser mayor a cero.';
    return { service, errors, isValid: Object.keys(errors).length === 0 };
  }
  function createRepository(storage) {
    const key = storage.STORAGE_KEYS.services;
    return {
      getAll() { return storage.read(key); },
      add(input) {
        const result = validate(input); if (!result.isValid) return result;
        const service = { id: global.crypto && global.crypto.randomUUID ? global.crypto.randomUUID() : `service-${Date.now()}`, ...result.service, createdAt: new Date().toISOString() };
        storage.write(key, [service, ...this.getAll()]);
        return { isValid: true, errors: {}, service };
      }
    };
  }
  global.ServiceDomain = { normalize, validate, createRepository };
})(window);
