(function (global) {
  'use strict';

  const STORAGE_KEYS = Object.freeze({
    clients: 'barberPro.clients',
    barbers: 'barberPro.barbers',
    availability: 'barberPro.availability',
    services: 'barberPro.services',
    appointments: 'barberPro.appointments'
  });

  function read(key) {
    try {
      const value = JSON.parse(global.localStorage.getItem(key));
      return Array.isArray(value) ? value : [];
    } catch (error) {
      return [];
    }
  }

  function write(key, value) {
    global.localStorage.setItem(key, JSON.stringify(value));
    return value;
  }

  global.BarberStorage = { STORAGE_KEYS, read, write };
})(window);
