(function (global) {
  'use strict';

  function normalizePhone(phone) {
    return String(phone || '').replace(/\D/g, '');
  }

  function normalizeBarber(input) {
    return {
      fullName: String(input.fullName || '').trim().replace(/\s+/g, ' '),
      phone: String(input.phone || '').trim(),
      email: String(input.email || '').trim().toLowerCase()
    };
  }

  function validateBarber(input, barbers) {
    const barber = normalizeBarber(input);
    const errors = {};
    if (!barber.fullName) errors.fullName = 'Ingresa el nombre completo.';
    if (!barber.phone) errors.phone = 'Ingresa el número de teléfono.';
    if (!barber.email) errors.email = 'Ingresa el correo electrónico.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(barber.email)) errors.email = 'Ingresa un correo electrónico válido.';

    const phoneKey = normalizePhone(barber.phone);
    if (barber.phone && phoneKey.length < 7) errors.phone = 'Ingresa un teléfono válido de al menos 7 dígitos.';
    if (phoneKey && barbers.some((item) => normalizePhone(item.phone) === phoneKey)) {
      errors.phone = 'Este teléfono ya está asociado a un barbero.';
    }
    return { barber, errors, isValid: Object.keys(errors).length === 0 };
  }

  function createRepository(storage) {
    const key = storage.STORAGE_KEYS.barbers;
    return {
      getAll() { return storage.read(key); },
      add(data) {
        const barbers = this.getAll();
        const validation = validateBarber(data, barbers);
        if (!validation.isValid) return validation;
        const barber = {
          id: global.crypto && global.crypto.randomUUID ? global.crypto.randomUUID() : `barber-${Date.now()}`,
          ...validation.barber,
          status: 'Activo',
          createdAt: new Date().toISOString()
        };
        storage.write(key, [barber, ...barbers]);
        return { barber, errors: {}, isValid: true };
      }
    };
  }

  global.BarberService = { normalizePhone, validateBarber, createRepository };
})(window);
