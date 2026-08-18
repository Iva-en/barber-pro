const { test, expect } = require('@playwright/test');
const path = require('path');

const evidencePath = (name) => path.join(process.cwd(), 'evidence', 'HU-11', name);
const clients = [
  { id: 'c1', fullName: 'Ana Pérez', phone: '8095550101', email: 'ana@example.com' },
  { id: 'c2', fullName: 'Luis Gómez', phone: '8095550102', email: 'luis@example.com' }
];
const barbers = [{ id: 'b1', fullName: 'Miguel Santos', status: 'Activo' }];
const services = [{ id: 's1', name: 'Corte clásico', duration: 45, price: 850 }];
const appointments = [
  { id: 'ap1', clientId: 'c1', barberId: 'b1', serviceId: 's1', date: '2026-08-20', start: '09:00', end: '09:45', status: 'Programada' },
  { id: 'ap2', clientId: 'c1', barberId: 'b1', serviceId: 's1', date: '2026-08-10', start: '10:00', end: '10:45', status: 'Completada' },
  { id: 'ap3', clientId: 'c1', barberId: 'b1', serviceId: 's1', date: '2026-08-01', start: '11:00', end: '11:45', status: 'Cancelada' }
];

test.beforeEach(async ({ page }) => {
  await page.goto('/history.html');
  await page.evaluate(({ clients, barbers, services, appointments }) => {
    localStorage.setItem('barberPro.clients', JSON.stringify(clients));
    localStorage.setItem('barberPro.barbers', JSON.stringify(barbers));
    localStorage.setItem('barberPro.services', JSON.stringify(services));
    localStorage.setItem('barberPro.appointments', JSON.stringify(appointments));
  }, { clients, barbers, services, appointments });
  await page.reload();
});

async function consult(page, clientId = 'c1') {
  await page.locator('#history-client').selectOption(clientId);
  await page.getByRole('button', { name: 'Consultar historial' }).click();
}

test('CP-HU11-001 consulta todas las citas relacionadas con el cliente', async ({ page }) => {
  await consult(page);
  await expect(page.locator('#history-list li')).toHaveCount(3);
  await expect(page.getByText('Historial de Ana Pérez: 3 citas encontradas y 1 visita completada.')).toBeVisible();
  await expect(page.locator('#history-owner')).toContainText('Ana Pérez');
  await page.screenshot({ path: evidencePath('HU-11_historial_cliente.png'), fullPage: true });
});

test('CP-HU11-002 muestra fecha, barbero, servicio y estado por cita', async ({ page }) => {
  await consult(page);
  const first = page.locator('#history-list li').first();
  await expect(first).toContainText('20 ago de 2026');
  await expect(first).toContainText('Miguel Santos');
  await expect(first).toContainText('Corte clásico');
  await expect(first).toContainText('Programada');
});

test('CP-HU11-003 conserva las citas completadas en el historial', async ({ page }) => {
  await consult(page);
  await expect(page.locator('.status-completada')).toContainText('Completada');
  await page.reload();
  await consult(page);
  await expect(page.locator('.status-completada')).toHaveCount(1);
  await page.screenshot({ path: evidencePath('HU-11_estados_historial.png'), fullPage: true });
});

test('CP-HU11-004 identifica las citas canceladas', async ({ page }) => {
  await consult(page);
  await expect(page.locator('.status-cancelada')).toContainText('Cancelada');
  await expect(page.locator('.status-cancelada .history-status-badge')).toHaveText('Cancelada');
});

test('CP-HU11-005 informa cuando el cliente no posee historial', async ({ page }) => {
  await consult(page, 'c2');
  await expect(page.getByText('Cliente sin historial')).toBeVisible();
  await expect(page.getByText('Este cliente aún no posee historial de citas.')).toBeVisible();
  await expect(page.locator('#history-list li')).toHaveCount(0);
  await page.screenshot({ path: evidencePath('HU-11_cliente_sin_historial.png'), fullPage: true });
});

test('CP-HU11-006 valida que se seleccione un cliente existente', async ({ page }) => {
  await page.getByRole('button', { name: 'Consultar historial' }).click();
  await expect(page.getByText('Selecciona un cliente.').first()).toBeVisible();
  await expect(page.locator('#history-client')).toHaveAttribute('aria-invalid', 'true');
});

test('CP-HU11-007 mantiene el historial legible en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await consult(page);
  await expect(page.locator('#history-list li')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBeFalsy();
  await page.screenshot({ path: evidencePath('HU-11_vista_responsive.png'), fullPage: true });
});
