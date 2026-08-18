(function () {
  'use strict';
  const repository = window.ServiceDomain.createRepository(window.BarberStorage);
  const form = document.querySelector('#service-form'); const status = document.querySelector('#service-status');
  const list = document.querySelector('#service-list'); const empty = document.querySelector('#service-empty'); const count = document.querySelector('#service-count');
  const menuButton = document.querySelector('.menu-button'); const mobileNav = document.querySelector('#mobile-nav');
  const fieldIds = { name: 'service-name', description: 'service-description', duration: 'service-duration', price: 'service-price' };
  function clearErrors() { Object.values(fieldIds).forEach((id) => { const field = document.getElementById(id); field.removeAttribute('aria-invalid'); document.getElementById(`${id}-error`).textContent = ''; }); }
  function showErrors(errors) { Object.entries(errors).forEach(([key, message]) => { const id = fieldIds[key]; document.getElementById(id).setAttribute('aria-invalid', 'true'); document.getElementById(`${id}-error`).textContent = message; }); const first = form.querySelector('[aria-invalid="true"]'); if (first) first.focus(); }
  function setStatus(message, type) { status.textContent = message; status.className = `status-message ${type}`; status.hidden = false; }
  function formatPrice(value) { return new Intl.NumberFormat('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value); }
  function render(newId) {
    const services = repository.getAll(); list.replaceChildren();
    services.forEach((service) => {
      const item = document.createElement('li'); if (service.id === newId) item.classList.add('is-new');
      const content = document.createElement('div'); content.className = 'client-card';
      const name = document.createElement('strong'); name.textContent = service.name;
      const description = document.createElement('span'); description.className = 'service-description'; description.textContent = service.description;
      const measures = document.createElement('span'); measures.className = 'service-metadata'; measures.innerHTML = `<b>${service.duration} min</b><b>$${formatPrice(service.price)}</b>`;
      content.append(name, description, measures); item.append(content); list.append(item);
    });
    empty.hidden = services.length > 0; count.textContent = `${services.length} ${services.length === 1 ? 'servicio' : 'servicios'}`;
  }
  form.addEventListener('submit', (event) => { event.preventDefault(); clearErrors(); const result = repository.add(Object.fromEntries(new FormData(form))); if (!result.isValid) { showErrors(result.errors); setStatus('Revisa los datos del servicio antes de guardar.', 'error'); return; } form.reset(); render(result.service.id); setStatus(`${result.service.name} fue registrado correctamente.`, 'success'); document.querySelector('#service-name').focus(); });
  form.addEventListener('input', (event) => { const id = event.target.id; if (!id || !document.getElementById(`${id}-error`)) return; event.target.removeAttribute('aria-invalid'); document.getElementById(`${id}-error`).textContent = ''; });
  menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') === 'true'; menuButton.setAttribute('aria-expanded', String(!open)); mobileNav.hidden = open; });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') { mobileNav.hidden = true; menuButton.setAttribute('aria-expanded', 'false'); } });
  render();
})();
