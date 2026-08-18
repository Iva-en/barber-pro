(function (global) {
  'use strict';

  const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const APPOINTMENT_STATUS = Object.freeze({ PROGRAMMED: 'Programada', CANCELLED: 'Cancelada', COMPLETED: 'Completada' });

  function minutes(time) {
    const [hours, mins] = String(time).split(':').map(Number);
    return hours * 60 + mins;
  }

  function clock(value) {
    return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
  }

  function overlaps(aStart, aEnd, bStart, bEnd) {
    return aStart < bEnd && aEnd > bStart;
  }

  function createService(storage) {
    const key = storage.STORAGE_KEYS.appointments;

    function query({ barberId, serviceId, date, excludeAppointmentId }) {
      const errors = {};
      if (!barberId) errors.barberId = 'Selecciona un barbero.';
      if (!serviceId) errors.serviceId = 'Selecciona un servicio.';
      if (!date) errors.date = 'Selecciona una fecha.';
      if (Object.keys(errors).length) return { isValid: false, errors, slots: [] };

      const service = storage.read(storage.STORAGE_KEYS.services).find((item) => item.id === serviceId);
      const schedule = storage.read(storage.STORAGE_KEYS.availability).find((item) => item.barberId === barberId);
      if (!service || !schedule) return { isValid: true, errors: {}, slots: [] };

      const day = DAY_KEYS[new Date(`${date}T12:00:00`).getDay()];
      const work = schedule.days.find((item) => item.day === day);
      if (!work) return { isValid: true, errors: {}, slots: [] };

      const bookings = storage.read(key).filter((item) => item.id !== excludeAppointmentId && item.barberId === barberId && item.date === date && item.status !== APPOINTMENT_STATUS.CANCELLED);
      const slots = [];
      for (let start = minutes(work.start); start + service.duration <= minutes(work.end); start += 30) {
        const end = start + service.duration;
        const conflict = bookings.some((item) => overlaps(start, end, minutes(item.start), minutes(item.end)));
        if (!conflict) slots.push({ start: clock(start), end: clock(end) });
      }
      return { isValid: true, errors: {}, slots, service, work };
    }

    function add(input) {
      const errors = {};
      if (!input.clientId) errors.clientId = 'Selecciona un cliente.';
      if (!input.barberId) errors.barberId = 'Selecciona un barbero.';
      if (!input.serviceId) errors.serviceId = 'Selecciona un servicio.';
      if (!input.date) errors.date = 'Selecciona una fecha.';
      if (!input.start) errors.start = 'Selecciona un horario disponible.';
      if (Object.keys(errors).length) return { isValid: false, errors, appointment: null };

      const available = query(input);
      const slot = available.slots.find((item) => item.start === input.start);
      if (!slot) return { isValid: false, errors: { start: 'El horario ya no está disponible. Consulta nuevamente.' }, appointment: null };

      const entitiesExist = storage.read(storage.STORAGE_KEYS.clients).some((item) => item.id === input.clientId)
        && storage.read(storage.STORAGE_KEYS.barbers).some((item) => item.id === input.barberId)
        && storage.read(storage.STORAGE_KEYS.services).some((item) => item.id === input.serviceId);
      if (!entitiesExist) return { isValid: false, errors: { general: 'No pudimos validar los datos seleccionados. Actualiza la página.' }, appointment: null };

      const appointment = {
        id: global.crypto && global.crypto.randomUUID ? global.crypto.randomUUID() : `appointment-${Date.now()}`,
        clientId: input.clientId,
        barberId: input.barberId,
        serviceId: input.serviceId,
        date: input.date,
        start: slot.start,
        end: slot.end,
        status: APPOINTMENT_STATUS.PROGRAMMED,
        createdAt: new Date().toISOString()
      };
      storage.write(key, [appointment, ...storage.read(key)]);
      return { isValid: true, errors: {}, appointment };
    }

    function update(id, input) {
      const appointments = storage.read(key);
      const current = appointments.find((item) => item.id === id);
      if (!current) return { isValid: false, errors: { general: 'La cita que intentas reprogramar ya no existe.' }, appointment: null };
      if (current.status !== APPOINTMENT_STATUS.PROGRAMMED) return { isValid: false, errors: { general: 'Solo las citas programadas pueden reprogramarse.' }, appointment: null };
      const errors = {};
      if (!input.date) errors.date = 'Selecciona una nueva fecha.';
      if (!input.start) errors.start = 'Selecciona un horario disponible.';
      if (Object.keys(errors).length) return { isValid: false, errors, appointment: null };

      const available = query({ barberId: current.barberId, serviceId: current.serviceId, date: input.date, excludeAppointmentId: id });
      const slot = available.slots.find((item) => item.start === input.start);
      if (!slot) return { isValid: false, errors: { start: 'El nuevo horario ya no está disponible. Consulta nuevamente.' }, appointment: null };

      const appointment = { ...current, date: input.date, start: slot.start, end: slot.end, updatedAt: new Date().toISOString() };
      storage.write(key, appointments.map((item) => item.id === id ? appointment : item));
      return { isValid: true, errors: {}, appointment };
    }

    function cancel(id) {
      const appointments = storage.read(key);
      const current = appointments.find((item) => item.id === id);
      if (!current) return { isValid: false, errors: { general: 'La cita que intentas cancelar ya no existe.' }, appointment: null };
      if (current.status === APPOINTMENT_STATUS.CANCELLED) return { isValid: false, errors: { status: 'La cita ya se encuentra cancelada.' }, appointment: current };
      if (current.status !== APPOINTMENT_STATUS.PROGRAMMED) return { isValid: false, errors: { status: 'Solo las citas programadas pueden cancelarse.' }, appointment: current };
      const appointment = { ...current, status: APPOINTMENT_STATUS.CANCELLED, cancelledAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      storage.write(key, appointments.map((item) => item.id === id ? appointment : item));
      return { isValid: true, errors: {}, appointment };
    }

    return { query, add, update, cancel, getAll() { return storage.read(key); }, getById(id) { return storage.read(key).find((item) => item.id === id) || null; } };
  }

  global.AppointmentAvailability = { APPOINTMENT_STATUS, minutes, clock, overlaps, createService };
})(window);
