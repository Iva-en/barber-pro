const { test, expect } = require('@playwright/test');
const path = require('path');

const evidencePath = (name) => path.join(process.cwd(), 'evidence', 'HU-12', name);
const client = { id: 'c1', fullName: 'Ana Pérez', phone: '8095550101', email: 'ana@example.com' };
const barber = { id: 'b1', fullName: 'Miguel Santos', status: 'Activo' };
const service = { id: 's1', name: 'Corte clásico', duration: 45, price: 850 };

function appointment(id, status, day) {
  return { id, clientId: 'c1', barberId: 'b1', serviceId: 's1', date: `2026-08-${String(day).padStart(2, '0')}`, start: '09:00', end: '09:45', status };
}

async function loadScenario(page, appointments) {
  await page.goto('/history.html');
  await page.evaluate(({ client, barber, service, appointments }) => {
    localStorage.setItem('barberPro.clients', JSON.stringify([client]));
    localStorage.setItem('barberPro.barbers', JSON.stringify([barber]));
    localStorage.setItem('barberPro.services', JSON.stringify([service]));
    localStorage.setItem('barberPro.appointments', JSON.stringify(appointments));
  }, { client, barber, service, appointments });
  await page.reload();
  await page.locator('#history-client').selectOption('c1');
  await page.getByRole('button', { name: 'Consultar historial' }).click();
}

test('CP-HU12-001 contabiliza únicamente citas completadas', async ({ page }) => {
  await loadScenario(page, [appointment('a1', 'Completada', 1), appointment('a2', 'Completada', 2), appointment('a3', 'Programada', 3), appointment('a4', 'Cancelada', 4)]);
  await expect(page.locator('.frequency-summary')).toContainText('2 de 5');
  await expect(page.locator('#history-ticket')).toHaveText('02');
});

test('CP-HU12-002 excluye citas programadas', async ({ page }) => {
  await loadScenario(page, Array.from({ length: 6 }, (_, index) => appointment(`p${index}`, 'Programada', index + 1)));
  await expect(page.locator('.frequency-summary')).toContainText('0 de 5');
  await expect(page.getByText('Cliente Frecuente')).toHaveCount(0);
});

test('CP-HU12-003 excluye citas canceladas', async ({ page }) => {
  await loadScenario(page, Array.from({ length: 6 }, (_, index) => appointment(`x${index}`, 'Cancelada', index + 1)));
  await expect(page.locator('.frequency-summary')).toContainText('0 de 5');
  await expect(page.getByText('Cliente Frecuente')).toHaveCount(0);
});

test('CP-HU12-004 identifica al cliente al alcanzar exactamente cinco visitas', async ({ page }) => {
  await loadScenario(page, Array.from({ length: 5 }, (_, index) => appointment(`c${index}`, 'Completada', index + 1)));
  await expect(page.locator('.frequent-badge')).toHaveText(/Cliente Frecuente/);
  await expect(page.locator('.frequency-summary')).toContainText('5 de 5');
  await expect(page.getByText(/Cliente Frecuente/).last()).toBeVisible();
  await page.screenshot({ path: evidencePath('HU-12_cliente_frecuente.png'), fullPage: true });
});

test('CP-HU12-005 no identifica al cliente por debajo del criterio', async ({ page }) => {
  await loadScenario(page, Array.from({ length: 4 }, (_, index) => appointment(`c${index}`, 'Completada', index + 1)));
  await expect(page.locator('.frequency-summary')).toContainText('4 de 5');
  await expect(page.locator('.frequency-summary')).toContainText('Faltan 1 para el criterio');
  await expect(page.locator('.frequent-badge')).toHaveCount(0);
  await page.screenshot({ path: evidencePath('HU-12_cliente_no_frecuente.png'), fullPage: true });
});

test('CP-HU12-006 mantiene la condición por encima del criterio', async ({ page }) => {
  await loadScenario(page, Array.from({ length: 6 }, (_, index) => appointment(`c${index}`, 'Completada', index + 1)));
  await expect(page.locator('.frequency-summary')).toContainText('6 de 5');
  await expect(page.locator('.frequent-badge')).toBeVisible();
});

test('CP-HU12-007 recalcula automáticamente al completar una cita', async ({ page }) => {
  const records = [
    ...Array.from({ length: 4 }, (_, index) => appointment(`c${index}`, 'Completada', index + 1)),
    appointment('pending', 'Programada', 5)
  ];
  await loadScenario(page, records);
  await expect(page.locator('.frequent-badge')).toHaveCount(0);
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('barberPro.appointments'));
    saved.find((item) => item.id === 'pending').status = 'Completada';
    localStorage.setItem('barberPro.appointments', JSON.stringify(saved));
  });
  await page.getByRole('button', { name: 'Consultar historial' }).click();
  await expect(page.locator('.frequent-badge')).toBeVisible();
  await expect(page.locator('.frequency-summary')).toContainText('5 de 5');
  await page.screenshot({ path: evidencePath('HU-12_actualizacion_automatica.png'), fullPage: true });
});

test('CP-HU12-008 mantiene la condición legible en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loadScenario(page, Array.from({ length: 5 }, (_, index) => appointment(`c${index}`, 'Completada', index + 1)));
  await expect(page.locator('.frequent-badge')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBeFalsy();
  await page.screenshot({ path: evidencePath('HU-12_vista_responsive.png'), fullPage: true });
});
