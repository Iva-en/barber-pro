(function (global) {
  'use strict';

  const DAYS = Object.freeze([
    { value: 'monday', label: 'Lunes' },
    { value: 'tuesday', label: 'Martes' },
    { value: 'wednesday', label: 'Miércoles' },
    { value: 'thursday', label: 'Jueves' },
    { value: 'friday', label: 'Viernes' },
    { value: 'saturday', label: 'Sábado' },
    { value: 'sunday', label: 'Domingo' }
  ]);

  function validate(barberId, schedule) {
    const errors = {};
    if (!barberId) errors.barberId = 'Selecciona un barbero.';
    const enabled = schedule.filter((entry) => entry.enabled);
    if (!enabled.length) errors.schedule = 'Selecciona al menos un día laborable.';
    enabled.forEach((entry) => {
      if (!entry.start || !entry.end) errors[entry.day] = `Completa el horario de ${entry.label}.`;
      else if (entry.end <= entry.start) errors[entry.day] = `La hora final de ${entry.label} debe ser posterior a la inicial.`;
    });
    return { isValid: Object.keys(errors).length === 0, errors };
  }

  const repository = {
    getAll() { return global.BarberStorage.read(global.BarberStorage.STORAGE_KEYS.availability); },
    getByBarber(barberId) { return this.getAll().find((item) => item.barberId === barberId) || null; },
    save(barberId, schedule) {
      const result = validate(barberId, schedule);
      if (!result.isValid) return result;
      const all = this.getAll();
      const index = all.findIndex((item) => item.barberId === barberId);
      const record = {
        id: index >= 0 ? all[index].id : `availability-${Date.now()}`,
        barberId,
        days: schedule.filter((entry) => entry.enabled).map(({ day, label, start, end }) => ({ day, label, start, end })),
        updatedAt: new Date().toISOString()
      };
      if (index >= 0) all[index] = record; else all.push(record);
      global.BarberStorage.write(global.BarberStorage.STORAGE_KEYS.availability, all);
      return { isValid: true, record, updated: index >= 0 };
    },
    isWithinSchedule(barberId, day, time) {
      const record = this.getByBarber(barberId);
      const entry = record && record.days.find((item) => item.day === day);
      return Boolean(entry && time >= entry.start && time < entry.end);
    }
  };

  global.BarberAvailability = { DAYS, validate, repository };
})(window);
