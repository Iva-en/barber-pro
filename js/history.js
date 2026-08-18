(function (global) {
  'use strict';

  const FREQUENT_CLIENT_THRESHOLD = 5;

  function evaluateFrequency(records, threshold = FREQUENT_CLIENT_THRESHOLD) {
    const completedVisits = records.filter((item) => item.status === 'Completada').length;
    return { completedVisits, threshold, isFrequent: completedVisits >= threshold };
  }

  function createService(storage) {
    function queryByClient(clientId) {
      if (!clientId) return { isValid: false, errors: { clientId: 'Selecciona un cliente.' }, client: null, records: [] };
      const client = storage.read(storage.STORAGE_KEYS.clients).find((item) => item.id === clientId);
      if (!client) return { isValid: false, errors: { clientId: 'El cliente seleccionado ya no existe.' }, client: null, records: [] };
      const barbers = storage.read(storage.STORAGE_KEYS.barbers);
      const services = storage.read(storage.STORAGE_KEYS.services);
      const records = storage.read(storage.STORAGE_KEYS.appointments)
        .filter((item) => item.clientId === clientId)
        .map((item) => ({
          ...item,
          barberName: barbers.find((barber) => barber.id === item.barberId)?.fullName || 'Barbero no disponible',
          serviceName: services.find((service) => service.id === item.serviceId)?.name || 'Servicio no disponible'
        }))
        .sort((a, b) => `${b.date}T${b.start}`.localeCompare(`${a.date}T${a.start}`));
      return { isValid: true, errors: {}, client, records, frequency: evaluateFrequency(records) };
    }

    return { queryByClient };
  }

  global.ClientHistory = { FREQUENT_CLIENT_THRESHOLD, evaluateFrequency, createService };
})(window);
