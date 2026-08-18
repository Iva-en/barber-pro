(function () {
  'use strict';
  const { DAYS, repository } = window.BarberAvailability;
  const barberRepository = window.BarberService.createRepository(window.BarberStorage);
  const form = document.querySelector('#availability-form');
  const select = document.querySelector('#availability-barber');
  const rows = document.querySelector('#week-rows');
  const status = document.querySelector('#availability-status');
  const list = document.querySelector('#schedule-list');
  const empty = document.querySelector('#schedule-empty');
  const count = document.querySelector('#schedule-count');
  const owner = document.querySelector('#schedule-owner');
  const menuButton = document.querySelector('.menu-button');
  const mobileNav = document.querySelector('#mobile-nav');

  function buildRows() {
    DAYS.forEach((day) => {
      const row = document.createElement('div');
      row.className = 'day-row';
      row.dataset.day = day.value;
      row.innerHTML = `<label class="day-toggle"><input type="checkbox" name="${day.value}-enabled"><span>${day.label}</span></label><label>Inicio<input type="time" name="${day.value}-start" disabled></label><span class="time-divider">a</span><label>Final<input type="time" name="${day.value}-end" disabled></label><p class="field-error day-error" id="${day.value}-error"></p>`;
      rows.append(row);
    });
  }

  function populateBarbers() {
    barberRepository.getAll().filter((barber) => barber.status === 'Activo').forEach((barber) => {
      const option = document.createElement('option');
      option.value = barber.id;
      option.textContent = barber.fullName;
      select.append(option);
    });
  }

  function readSchedule() {
    return DAYS.map((day) => ({
      day: day.value, label: day.label,
      enabled: form.elements[`${day.value}-enabled`].checked,
      start: form.elements[`${day.value}-start`].value,
      end: form.elements[`${day.value}-end`].value
    }));
  }

  function clearErrors() {
    document.querySelectorAll('.field-error').forEach((node) => { node.textContent = ''; });
    document.querySelectorAll('[aria-invalid="true"]').forEach((node) => node.removeAttribute('aria-invalid'));
  }

  function showErrors(errors) {
    if (errors.barberId) {
      document.querySelector('#availability-barber-error').textContent = errors.barberId;
      select.setAttribute('aria-invalid', 'true');
    }
    if (errors.schedule) document.querySelector('#schedule-error').textContent = errors.schedule;
    DAYS.forEach((day) => {
      if (!errors[day.value]) return;
      document.querySelector(`#${day.value}-error`).textContent = errors[day.value];
      const row = rows.querySelector(`[data-day="${day.value}"]`);
      row.querySelectorAll('input[type="time"]').forEach((input) => input.setAttribute('aria-invalid', 'true'));
    });
    const firstInvalid = form.querySelector('[aria-invalid="true"]') || form.querySelector('input[type="checkbox"]');
    if (firstInvalid) firstInvalid.focus();
  }

  function setStatus(message, type) {
    status.textContent = message;
    status.className = `status-message ${type}`;
    status.hidden = false;
  }

  function resetRows() {
    DAYS.forEach((day) => {
      const checkbox = form.elements[`${day.value}-enabled`];
      checkbox.checked = false;
      ['start', 'end'].forEach((part) => {
        const input = form.elements[`${day.value}-${part}`];
        input.value = '';
        input.disabled = true;
      });
    });
  }

  function loadRecord() {
    clearErrors();
    status.hidden = true;
    resetRows();
    const barberId = select.value;
    const barber = barberRepository.getAll().find((item) => item.id === barberId);
    const record = barberId ? repository.getByBarber(barberId) : null;
    if (record) record.days.forEach((entry) => {
      form.elements[`${entry.day}-enabled`].checked = true;
      form.elements[`${entry.day}-start`].disabled = false;
      form.elements[`${entry.day}-end`].disabled = false;
      form.elements[`${entry.day}-start`].value = entry.start;
      form.elements[`${entry.day}-end`].value = entry.end;
    });
    renderSummary(barber, record);
  }

  function renderSummary(barber, record) {
    list.replaceChildren();
    owner.hidden = !barber;
    if (barber) { owner.innerHTML = `<span>Barbero seleccionado</span><strong>${barber.fullName}</strong>`; }
    const days = record ? record.days : [];
    days.forEach((entry) => {
      const item = document.createElement('li');
      item.innerHTML = `<strong>${entry.label}</strong><span>${entry.start} — ${entry.end}</span>`;
      list.append(item);
    });
    count.textContent = `${days.length} ${days.length === 1 ? 'día laborable' : 'días laborables'}`;
    empty.hidden = days.length > 0;
    if (!days.length) empty.querySelector('span').textContent = barber ? 'Este barbero aún no tiene horarios guardados.' : 'Selecciona un barbero para consultar o definir sus turnos.';
  }

  rows.addEventListener('change', (event) => {
    if (event.target.type !== 'checkbox') return;
    const row = event.target.closest('.day-row');
    row.querySelectorAll('input[type="time"]').forEach((input) => {
      input.disabled = !event.target.checked;
      if (!event.target.checked) input.value = '';
    });
    row.querySelector('.day-error').textContent = '';
  });
  select.addEventListener('change', loadRecord);
  form.addEventListener('input', (event) => {
    event.target.removeAttribute('aria-invalid');
    const row = event.target.closest('.day-row');
    if (row) row.querySelector('.day-error').textContent = '';
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault(); clearErrors();
    const result = repository.save(select.value, readSchedule());
    if (!result.isValid) { showErrors(result.errors); setStatus('Revisa la jornada antes de guardarla.', 'error'); return; }
    const barber = barberRepository.getAll().find((item) => item.id === select.value);
    renderSummary(barber, result.record);
    setStatus(`La jornada de ${barber.fullName} fue ${result.updated ? 'actualizada' : 'guardada'} correctamente.`, 'success');
  });
  menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') === 'true'; menuButton.setAttribute('aria-expanded', String(!open)); mobileNav.hidden = open; });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') { mobileNav.hidden = true; menuButton.setAttribute('aria-expanded', 'false'); } });

  buildRows(); populateBarbers(); renderSummary(null, null);
})();
