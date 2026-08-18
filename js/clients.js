(function (global) {
  'use strict';

  function normalizePhone(phone) {
    return String(phone || '').replace(/\D/g, '');
  }

  function normalizeSearchText(value) {
    return String(value || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function normalizeClient(input) {
    return {
      fullName: String(input.fullName || '').trim().replace(/\s+/g, ' '),
      phone: String(input.phone || '').trim(),
      email: String(input.email || '').trim().toLowerCase()
    };
  }

  function validateClient(input, clients, excludedId) {
    const client = normalizeClient(input);
    const errors = {};

    if (!client.fullName) errors.fullName = 'Ingresa el nombre completo.';
    if (!client.phone) errors.phone = 'Ingresa el número de teléfono.';
    if (!client.email) errors.email = 'Ingresa el correo electrónico.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client.email)) errors.email = 'Ingresa un correo electrónico válido.';

    const phoneKey = normalizePhone(client.phone);
    if (client.phone && phoneKey.length < 7) errors.phone = 'Ingresa un teléfono válido de al menos 7 dígitos.';
    if (phoneKey && clients.some((item) => item.id !== excludedId && normalizePhone(item.phone) === phoneKey)) {
      errors.phone = 'Este teléfono ya está asociado a un cliente.';
    }

    return { client, errors, isValid: Object.keys(errors).length === 0 };
  }

  function createRepository(storage) {
    const key = storage.STORAGE_KEYS.clients;
    return {
      getAll() { return storage.read(key); },
      getById(id) { return this.getAll().find((client) => client.id === id) || null; },
      search(query) {
        const clients = this.getAll();
        const textQuery = normalizeSearchText(query);
        if (!textQuery) return clients;
        const phoneQuery = normalizePhone(query);
        return clients.filter((client) => {
          const matchesName = normalizeSearchText(client.fullName).includes(textQuery);
          const matchesPhone = phoneQuery.length > 0 && normalizePhone(client.phone).includes(phoneQuery);
          return matchesName || matchesPhone;
        });
      },
      add(data) {
        const clients = this.getAll();
        const validation = validateClient(data, clients);
        if (!validation.isValid) return validation;
        const client = {
          id: global.crypto && global.crypto.randomUUID ? global.crypto.randomUUID() : `client-${Date.now()}`,
          ...validation.client,
          createdAt: new Date().toISOString()
        };
        storage.write(key, [client, ...clients]);
        return { client, errors: {}, isValid: true };
      },
      update(id, data) {
        const clients = this.getAll();
        const current = clients.find((client) => client.id === id);
        if (!current) return { client: null, errors: { general: 'El cliente que intentas editar ya no existe.' }, isValid: false };
        const validation = validateClient(data, clients, id);
        if (!validation.isValid) return validation;
        const client = { ...current, ...validation.client, updatedAt: new Date().toISOString() };
        storage.write(key, clients.map((item) => item.id === id ? client : item));
        return { client, errors: {}, isValid: true };
      }
    };
  }

  global.ClientService = { normalizePhone, normalizeSearchText, validateClient, createRepository };
})(window);
