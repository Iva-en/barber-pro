(function () {
  'use strict';

  const form = document.querySelector('#client-form');
  const status = document.querySelector('#status-message');
  const list = document.querySelector('#recent-clients');
  const empty = document.querySelector('#empty-clients');
  const count = document.querySelector('#client-count');
  const menuButton = document.querySelector('#menu-button');
  const mobileNav = document.querySelector('#mobile-nav');
  const pageTitle = document.querySelector('#page-title');
  const recordStamp = document.querySelector('#record-stamp');
  const saveLabel = document.querySelector('#save-label');
  const cancelEdit = document.querySelector('#cancel-edit');
  const searchInput = document.querySelector('#client-search-input');
  const clearSearch = document.querySelector('#clear-search');
  const resetSearch = document.querySelector('#reset-search');
  const noSearchResults = document.querySelector('#no-search-results');
  const searchResultsStatus = document.querySelector('#search-results-status');
  const repository = window.ClientService.createRepository(window.BarberStorage);
  let editingClientId = null;

  function setStatus(message, type) {
    status.textContent = message;
    status.className = `status-message ${type}`;
    status.hidden = false;
  }

  function clearValidation() {
    ['full-name', 'phone', 'email'].forEach((id) => {
      const input = document.getElementById(id);
      input.removeAttribute('aria-invalid');
      document.getElementById(`${id}-error`).textContent = '';
    });
    status.hidden = true;
  }

  function showErrors(errors) {
    const fieldMap = { fullName: 'full-name', phone: 'phone', email: 'email' };
    Object.entries(errors).forEach(([field, message]) => {
      const id = fieldMap[field];
      document.getElementById(id).setAttribute('aria-invalid', 'true');
      document.getElementById(`${id}-error`).textContent = message;
    });
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
  }

  function setFormMode(client) {
    editingClientId = client ? client.id : null;
    pageTitle.textContent = client ? 'Editar cliente' : 'Registrar cliente';
    recordStamp.innerHTML = client ? 'EXPEDIENTE<br>ABIERTO' : 'NUEVO<br>REGISTRO';
    saveLabel.textContent = client ? 'Guardar cambios' : 'Guardar cliente';
    cancelEdit.hidden = !client;
    if (client) {
      form.elements.fullName.value = client.fullName;
      form.elements.phone.value = client.phone;
      form.elements.email.value = client.email;
    } else {
      form.reset();
    }
  }

  function renderClients(changedClientId) {
    const allClients = repository.getAll();
    const query = searchInput.value.trim();
    const clients = repository.search(query);
    list.replaceChildren();
    clients.forEach((client) => {
      const item = document.createElement('li');
      if (client.id === changedClientId) item.classList.add('is-new');
      if (client.id === editingClientId) item.classList.add('is-selected');
      const content = document.createElement('button');
      const name = document.createElement('strong');
      const phone = document.createElement('span');
      const email = document.createElement('span');
      content.className = 'client-card';
      content.type = 'button';
      content.dataset.clientId = client.id;
      content.setAttribute('aria-label', `Editar cliente ${client.fullName}`);
      content.setAttribute('aria-pressed', String(client.id === editingClientId));
      name.textContent = client.fullName;
      phone.textContent = client.phone;
      email.textContent = client.email;
      content.append(name, phone, email);
      item.append(content);
      list.append(item);
    });
    empty.hidden = allClients.length > 0;
    noSearchResults.hidden = !query || clients.length > 0;
    clearSearch.hidden = !query;
    count.textContent = query ? `${clients.length} de ${allClients.length} registros` : `${allClients.length} ${allClients.length === 1 ? 'registro' : 'registros'}`;
    searchResultsStatus.textContent = query ? `${clients.length} ${clients.length === 1 ? 'cliente encontrado' : 'clientes encontrados'}.` : `${allClients.length} ${allClients.length === 1 ? 'cliente en el listado' : 'clientes en el listado'}.`;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearValidation();
    const data = Object.fromEntries(new FormData(form));
    const result = editingClientId ? repository.update(editingClientId, data) : repository.add(data);
    if (!result.isValid) {
      if (result.errors.general) setStatus(result.errors.general, 'error');
      else {
        showErrors(result.errors);
        setStatus('Revisa los campos indicados antes de guardar.', 'error');
      }
      return;
    }
    const wasEditing = Boolean(editingClientId);
    setFormMode(null);
    renderClients(result.client.id);
    setStatus(wasEditing ? `Los datos de ${result.client.fullName} fueron actualizados.` : `${result.client.fullName} fue registrado correctamente.`, 'success');
    document.querySelector('#full-name').focus();
  });

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-client-id]');
    if (!button) return;
    clearValidation();
    const client = repository.getById(button.dataset.clientId);
    if (!client) {
      renderClients();
      setStatus('Ese cliente ya no se encuentra disponible.', 'error');
      return;
    }
    setFormMode(client);
    renderClients();
    document.querySelector('#full-name').focus();
  });

  cancelEdit.addEventListener('click', () => {
    clearValidation();
    setFormMode(null);
    renderClients();
    setStatus('Edición cancelada. No se realizaron cambios.', 'success');
    document.querySelector('#full-name').focus();
  });

  function resetClientSearch() {
    searchInput.value = '';
    renderClients();
    searchInput.focus();
  }

  searchInput.addEventListener('input', () => renderClients());
  clearSearch.addEventListener('click', resetClientSearch);
  resetSearch.addEventListener('click', resetClientSearch);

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

  mobileNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMobileMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMobileMenu(true);
  });

  document.addEventListener('click', (event) => {
    if (!mobileNav.hidden && !mobileNav.contains(event.target) && event.target !== menuButton) closeMobileMenu(false);
  });

  renderClients();
})();
