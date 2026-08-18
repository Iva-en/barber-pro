(function () {
  'use strict';

  const engine = window.AppointmentAvailability.createService(window.BarberStorage);
  const clientRepo = window.ClientService.createRepository(window.BarberStorage);
  const barberRepo = window.BarberService.createRepository(window.BarberStorage);
  const serviceRepo = window.ServiceDomain.createRepository(window.BarberStorage);
  const form = document.querySelector('#slot-form');
  const client = document.querySelector('#slot-client');
  const barber = document.querySelector('#slot-barber');
  const service = document.querySelector('#slot-service');
  const date = document.querySelector('#slot-date');
  const start = document.querySelector('#slot-start');
  const confirmButton = document.querySelector('#confirm-appointment');
  const cancelReschedule = document.querySelector('#cancel-reschedule');
  const orderStamp = document.querySelector('#order-stamp');
  const selection = document.querySelector('#selection-note');
  const status = document.querySelector('#slot-status');
  const list = document.querySelector('#slot-list');
  const empty = document.querySelector('#slot-empty');
  const count = document.querySelector('#slot-count');
  const context = document.querySelector('#slot-context');
  const appointmentList = document.querySelector('#appointment-list');
  const appointmentEmpty = document.querySelector('#appointment-empty');
  const appointmentCount = document.querySelector('#appointment-count');
  const clients = clientRepo.getAll();
  const barbers = barberRepo.getAll();
  const services = serviceRepo.getAll();
  let editingId = null;

  clients.forEach((item) => client.add(new Option(item.fullName, item.id)));
  barbers.filter((item) => item.status === 'Activo').forEach((item) => barber.add(new Option(item.fullName, item.id)));
  services.forEach((item) => service.add(new Option(`${item.name} · ${item.duration} min`, item.id)));

  function clearErrors() {
    ['client', 'barber', 'service', 'date'].forEach((name) => {
      document.querySelector(`#slot-${name}-error`).textContent = '';
      document.querySelector(`#slot-${name}`).removeAttribute('aria-invalid');
    });
  }

  function showErrors(errors) {
    const fields = { clientId: 'client', barberId: 'barber', serviceId: 'service', date: 'date' };
    Object.entries(errors).forEach(([key, value]) => {
      const field = fields[key];
      if (!field) return;
      document.querySelector(`#slot-${field}-error`).textContent = value;
      document.querySelector(`#slot-${field}`).setAttribute('aria-invalid', 'true');
    });
    form.querySelector('[aria-invalid="true"]')?.focus();
  }

  function message(text, type) {
    status.textContent = text;
    status.className = `status-message ${type}`;
    status.hidden = false;
  }

  function resetSelection() {
    start.value = '';
    confirmButton.disabled = true;
    selection.textContent = 'Consulta y selecciona un horario para confirmar.';
  }

  function formValues() {
    return { clientId: client.value, barberId: barber.value, serviceId: service.value, date: date.value, start: start.value };
  }

  function leaveReschedule() {
    editingId = null;
    [client, barber, service].forEach((field) => { field.disabled = false; });
    form.reset();
    list.replaceChildren();
    context.hidden = true;
    empty.hidden = false;
    empty.querySelector('strong').textContent = 'Consulta una fecha';
    empty.querySelector('span').textContent = 'Los horarios válidos aparecerán aquí.';
    count.textContent = 'Completa los criterios';
    confirmButton.textContent = 'Confirmar cita';
    cancelReschedule.hidden = true;
    orderStamp.innerHTML = 'ORDEN<br>NUEVA';
    resetSelection();
  }

  function enterReschedule(id) {
    const appointment = engine.getById(id);
    if (!appointment) { message('La cita que intentas reprogramar ya no existe.', 'error'); return; }
    editingId = id;
    client.value = appointment.clientId;
    barber.value = appointment.barberId;
    service.value = appointment.serviceId;
    date.value = appointment.date;
    [client, barber, service].forEach((field) => { field.disabled = true; });
    confirmButton.textContent = 'Confirmar cambio';
    cancelReschedule.hidden = false;
    orderStamp.innerHTML = 'ORDEN<br>ABIERTA';
    selection.textContent = `Cita actual: ${appointment.date} · ${appointment.start}—${appointment.end}. Consulta otra ventana.`;
    runQuery();
    document.querySelector('#page-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function askCancellation(appointment, row) {
    const actions = row.querySelector('.appointment-record-actions');
    actions.innerHTML = '<div class="cancel-confirm" role="group" aria-label="Confirmar cancelación"><strong>¿Cancelar esta cita?</strong><button class="confirm-cancel" type="button">Sí, cancelar</button><button class="dismiss-cancel" type="button">Volver</button></div>';
    actions.querySelector('.dismiss-cancel').addEventListener('click', renderAppointments);
    actions.querySelector('.confirm-cancel').addEventListener('click', () => {
      const result = engine.cancel(appointment.id);
      if (!result.isValid) { message(result.errors.status || result.errors.general, 'error'); renderAppointments(); return; }
      if (editingId === appointment.id) leaveReschedule();
      renderAppointments();
      if (barber.value && service.value && date.value) runQuery();
      message(`Cita de ${clients.find((item) => item.id === appointment.clientId)?.fullName || 'cliente'} cancelada. El horario quedó disponible.`, 'success');
    });
  }

  function renderAppointments() {
    const records = engine.getAll();
    appointmentList.replaceChildren();
    records.forEach((item, index) => {
      const li = document.createElement('li');
      const clientName = clients.find((record) => record.id === item.clientId)?.fullName || 'Cliente no disponible';
      const barberName = barbers.find((record) => record.id === item.barberId)?.fullName || 'Barbero no disponible';
      const serviceName = services.find((record) => record.id === item.serviceId)?.name || 'Servicio no disponible';
      li.className = item.status === 'Cancelada' ? 'cancelled-record' : '';
      li.innerHTML = `<span class="file-number">${String(records.length - index).padStart(2, '0')}</span><div><strong>${clientName}</strong><span>${item.date} · ${item.start}—${item.end}</span><small>${barberName} · ${serviceName}</small><div class="appointment-record-actions"><b>${item.status}</b><div class="record-buttons"><button class="reschedule-record" type="button" ${item.status !== 'Programada' ? 'disabled' : ''}>Reprogramar</button><button class="cancel-record" type="button" ${item.status !== 'Programada' ? 'disabled' : ''}>${item.status === 'Cancelada' ? 'Ya cancelada' : 'Cancelar'}</button></div></div></div>`;
      li.querySelector('.reschedule-record').addEventListener('click', () => enterReschedule(item.id));
      li.querySelector('.cancel-record').addEventListener('click', () => askCancellation(item, li));
      appointmentList.append(li);
    });
    appointmentEmpty.hidden = records.length > 0;
    appointmentCount.textContent = `${records.length} ${records.length === 1 ? 'cita' : 'citas'}`;
  }

  function runQuery() {
    clearErrors();
    resetSelection();
    const result = engine.query({ ...formValues(), excludeAppointmentId: editingId });
    list.replaceChildren();
    if (!result.isValid) {
      showErrors(result.errors);
      message('Completa los criterios para consultar.', 'error');
      return result;
    }

    context.hidden = false;
    context.innerHTML = `<strong>${barber.options[barber.selectedIndex].text}</strong><span>${service.options[service.selectedIndex].text} · ${date.value}</span>`;
    result.slots.forEach((slot) => {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.start = slot.start;
      button.setAttribute('aria-pressed', 'false');
      button.innerHTML = `<strong>${slot.start}</strong><span>hasta ${slot.end}</span>`;
      button.addEventListener('click', () => {
        list.querySelectorAll('button').forEach((item) => { item.classList.remove('selected'); item.setAttribute('aria-pressed', 'false'); });
        button.classList.add('selected');
        button.setAttribute('aria-pressed', 'true');
        start.value = slot.start;
        confirmButton.disabled = false;
        selection.textContent = `Horario seleccionado: ${slot.start}—${slot.end}.`;
      });
      li.append(button);
      list.append(li);
    });
    count.textContent = `${result.slots.length} ${result.slots.length === 1 ? 'horario' : 'horarios'}`;
    empty.hidden = result.slots.length > 0;
    if (result.slots.length) message(`Encontramos ${result.slots.length} horarios disponibles.`, 'success');
    else {
      empty.querySelector('strong').textContent = 'Sin disponibilidad';
      empty.querySelector('span').textContent = 'No existe disponibilidad para la fecha seleccionada.';
      message('No existe disponibilidad para la fecha seleccionada.', 'error');
    }
    return result;
  }

  form.addEventListener('submit', (event) => { event.preventDefault(); runQuery(); });
  confirmButton.addEventListener('click', () => {
    clearErrors();
    const result = editingId ? engine.update(editingId, formValues()) : engine.add(formValues());
    if (!result.isValid) {
      showErrors(result.errors);
      if (result.errors.start) runQuery();
      message(result.errors.start || result.errors.general || 'Completa todos los datos obligatorios.', 'error');
      return;
    }
    const clientName = client.options[client.selectedIndex].text;
    const wasEditing = Boolean(editingId);
    const successText = wasEditing
      ? `Cita reprogramada para ${clientName}: ${result.appointment.date} a las ${result.appointment.start}.`
      : `Cita programada para ${clientName} a las ${result.appointment.start}.`;
    if (wasEditing) leaveReschedule();
    renderAppointments();
    if (!wasEditing) runQuery();
    message(successText, 'success');
  });
  form.addEventListener('input', (event) => {
    event.target.removeAttribute('aria-invalid');
    const fieldError = document.querySelector(`#${event.target.id}-error`);
    if (fieldError) fieldError.textContent = '';
    if (['slot-barber', 'slot-service', 'slot-date'].includes(event.target.id)) resetSelection();
  });
  cancelReschedule.addEventListener('click', () => { leaveReschedule(); message('Reprogramación cerrada. Puedes agendar una cita nueva.', 'success'); });

  renderAppointments();
  const menuButton = document.querySelector('.menu-button');
  const mobileNav = document.querySelector('#mobile-nav');
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    mobileNav.hidden = open;
  });
})();
