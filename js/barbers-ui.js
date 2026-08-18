(function () {
  'use strict';

  const form = document.querySelector('#barber-form');
  const status = document.querySelector('#barber-status-message');
  const list = document.querySelector('#barber-list');
  const empty = document.querySelector('#empty-barbers');
  const count = document.querySelector('#barber-count');
  const menuButton = document.querySelector('#menu-button');
  const mobileNav = document.querySelector('#mobile-nav');
  const repository = window.BarberService.createRepository(window.BarberStorage);

  function setStatus(message, type) {
    status.textContent = message;
    status.className = `status-message ${type}`;
    status.hidden = false;
  }

  function clearValidation() {
    ['barber-full-name', 'barber-phone', 'barber-email'].forEach((id) => {
      const input = document.getElementById(id);
      input.removeAttribute('aria-invalid');
      document.getElementById(`${id}-error`).textContent = '';
    });
    status.hidden = true;
  }

  function showErrors(errors) {
    const fieldMap = { fullName: 'barber-full-name', phone: 'barber-phone', email: 'barber-email' };
    Object.entries(errors).forEach(([field, message]) => {
      const id = fieldMap[field];
      document.getElementById(id).setAttribute('aria-invalid', 'true');
      document.getElementById(`${id}-error`).textContent = message;
    });
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
  }

  function renderBarbers(newBarberId) {
    const barbers = repository.getAll();
    list.replaceChildren();
    barbers.forEach((barber) => {
      const item = document.createElement('li');
      if (barber.id === newBarberId) item.classList.add('is-new');
      const content = document.createElement('div');
      const name = document.createElement('strong');
      const phone = document.createElement('span');
      const email = document.createElement('span');
      const state = document.createElement('span');
      content.className = 'client-card';
      name.textContent = barber.fullName;
      phone.textContent = barber.phone;
      email.textContent = barber.email;
      state.className = 'status-badge';
      state.textContent = barber.status;
      content.append(name, phone, email, state);
      item.append(content);
      list.append(item);
    });
    empty.hidden = barbers.length > 0;
    count.textContent = `${barbers.length} ${barbers.length === 1 ? 'barbero' : 'barberos'}`;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearValidation();
    const result = repository.add(Object.fromEntries(new FormData(form)));
    if (!result.isValid) {
      showErrors(result.errors);
      setStatus('Revisa los campos indicados antes de guardar.', 'error');
      return;
    }
    form.reset();
    renderBarbers(result.barber.id);
    setStatus(`${result.barber.fullName} fue registrado como barbero Activo.`, 'success');
    document.querySelector('#barber-full-name').focus();
  });

  form.addEventListener('input', (event) => {
    if (!event.target.matches('input')) return;
    event.target.removeAttribute('aria-invalid');
    const error = document.getElementById(`${event.target.id}-error`);
    if (error) error.textContent = '';
  });

  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    mobileNav.hidden = expanded;
  });

  function closeMobileMenu(returnFocus) {
    if (mobileNav.hidden) return;
    mobileNav.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    if (returnFocus) menuButton.focus();
  }

  mobileNav.addEventListener('click', (event) => { if (event.target.closest('a')) closeMobileMenu(false); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMobileMenu(true); });
  document.addEventListener('click', (event) => {
    if (!mobileNav.hidden && !mobileNav.contains(event.target) && event.target !== menuButton) closeMobileMenu(false);
  });

  renderBarbers();
})();
