(function () {
  'use strict';

  const history = window.ClientHistory.createService(window.BarberStorage);
  const clientRepo = window.ClientService.createRepository(window.BarberStorage);
  const form = document.querySelector('#history-form');
  const clientSelect = document.querySelector('#history-client');
  const error = document.querySelector('#history-client-error');
  const status = document.querySelector('#history-status');
  const owner = document.querySelector('#history-owner');
  const list = document.querySelector('#history-list');
  const empty = document.querySelector('#history-empty');
  const count = document.querySelector('#history-count');
  const ticket = document.querySelector('#history-ticket');

  clientRepo.getAll().forEach((client) => clientSelect.add(new Option(`${client.fullName} · ${client.phone}`, client.id)));

  function announce(text, type) {
    status.textContent = text;
    status.className = `status-message ${type}`;
    status.hidden = false;
  }

  function formatDate(value) {
    return new Intl.DateTimeFormat('es-DO', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`));
  }

  function render(result) {
    list.replaceChildren();
    owner.hidden = false;
    const frequency = result.frequency;
    owner.className = `history-owner${frequency.isFrequent ? ' is-frequent' : ''}`;
    owner.innerHTML = `<div class="history-owner-identity"><span>Expediente seleccionado</span><strong>${result.client.fullName}</strong><small>${result.client.phone} · ${result.client.email}</small></div><div class="frequency-summary"><span>Visitas completadas</span><strong>${frequency.completedVisits} de ${frequency.threshold}</strong><small>${frequency.isFrequent ? 'Criterio alcanzado' : `Faltan ${frequency.threshold - frequency.completedVisits} para el criterio`}</small></div>${frequency.isFrequent ? '<b class="frequent-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>Cliente Frecuente</b>' : ''}`;
    result.records.forEach((record, index) => {
      const item = document.createElement('li');
      const statusKey = String(record.status || 'Programada').toLowerCase();
      item.className = `history-record status-${statusKey}`;
      item.innerHTML = `<span class="history-index">${String(result.records.length - index).padStart(2, '0')}</span><div class="history-record-body"><div class="history-date"><strong>${formatDate(record.date)}</strong><span>${record.start}—${record.end}</span></div><div class="history-service"><strong>${record.serviceName}</strong><span>${record.barberName}</span></div><b class="history-status-badge">${record.status || 'Programada'}</b></div>`;
      list.append(item);
    });
    const total = result.records.length;
    count.textContent = `${total} ${total === 1 ? 'cita registrada' : 'citas registradas'}`;
    ticket.textContent = String(frequency.completedVisits).padStart(2, '0');
    empty.hidden = total > 0;
    if (!total) {
      empty.querySelector('strong').textContent = 'Cliente sin historial';
      empty.querySelector('span').textContent = 'Este cliente aún no posee historial de citas.';
      announce(`${result.client.fullName} aún no posee historial de citas. 0 visitas completadas.`, 'success');
    } else announce(`Historial de ${result.client.fullName}: ${total} ${total === 1 ? 'cita encontrada' : 'citas encontradas'} y ${frequency.completedVisits} ${frequency.completedVisits === 1 ? 'visita completada' : 'visitas completadas'}${frequency.isFrequent ? '. Cliente Frecuente' : ''}.`, 'success');
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    error.textContent = '';
    clientSelect.removeAttribute('aria-invalid');
    const result = history.queryByClient(clientSelect.value);
    if (!result.isValid) {
      error.textContent = result.errors.clientId;
      clientSelect.setAttribute('aria-invalid', 'true');
      clientSelect.focus();
      announce(result.errors.clientId, 'error');
      return;
    }
    render(result);
  });

  clientSelect.addEventListener('change', () => { error.textContent = ''; clientSelect.removeAttribute('aria-invalid'); });
  const menuButton = document.querySelector('.menu-button');
  const mobileNav = document.querySelector('#mobile-nav');
  menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') === 'true'; menuButton.setAttribute('aria-expanded', String(!open)); mobileNav.hidden = open; });
})();
