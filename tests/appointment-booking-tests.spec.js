const { test, expect } = require('@playwright/test');
const path = require('path');

const evidencePath = (name) => path.join(process.cwd(), 'evidence', 'HU-08', name);
const client = { id: 'c1', fullName: 'Ana Pérez', phone: '8095550101', email: 'ana@example.com' };
const barber = { id: 'b1', fullName: 'Miguel Santos', phone: '8095550202', email: 'miguel@example.com', status: 'Activo' };
const service = { id: 's1', name: 'Corte clásico', description: 'Corte', duration: 60, price: 850 };

test.beforeEach(async ({ page }) => {
  await page.goto('/appointments.html');
  await page.evaluate(({ client, barber, service }) => {
    localStorage.setItem('barberPro.clients', JSON.stringify([client]));
    localStorage.setItem('barberPro.barbers', JSON.stringify([barber]));
    localStorage.setItem('barberPro.services', JSON.stringify([service]));
    localStorage.setItem('barberPro.availability', JSON.stringify([{ id: 'a1', barberId: 'b1', days: [{ day: 'monday', label: 'Lunes', start: '09:00', end: '12:00' }] }]));
    localStorage.removeItem('barberPro.appointments');
  }, { client, barber, service });
  await page.reload();
});

async function query(page, includeClient = true) {
  if (includeClient) await page.locator('#slot-client').selectOption('c1');
  await page.locator('#slot-barber').selectOption('b1');
  await page.locator('#slot-service').selectOption('s1');
  await page.locator('#slot-date').fill('2026-08-17');
  await page.getByRole('button', { name: 'Consultar disponibilidad' }).click();
}

test('CP-HU08-001 agenda una cita con todos sus datos', async ({ page }) => {
  await query(page);
  await page.locator('#slot-list button').first().click();
  await page.getByRole('button', { name: 'Confirmar cita' }).click();
  await expect(page.getByText('Cita programada para Ana Pérez a las 09:00.')).toBeVisible();
  await expect(page.locator('#appointment-list li')).toHaveCount(1);
  await expect(page.locator('#appointment-list')).toContainText('09:00—10:00');
  await expect(page.locator('#appointment-list')).toContainText('Programada');
  await page.screenshot({ path: evidencePath('HU-08_cita_creada.png'), fullPage: true });
});

test('CP-HU08-002 impide agendar sin cliente ni horario', async ({ page }) => {
  await query(page, false);
  await expect(page.getByRole('button', { name: 'Confirmar cita' })).toBeDisabled();
  await page.locator('#slot-list button').first().click();
  await page.getByRole('button', { name: 'Confirmar cita' }).click();
  await expect(page.getByText('Selecciona un cliente.')).toBeVisible();
  await expect(page.locator('#appointment-list li')).toHaveCount(0);
  await page.screenshot({ path: evidencePath('HU-08_validacion_datos.png'), fullPage: true });
});

test('CP-HU08-003 revalida un turno ocupado antes de guardar', async ({ page }) => {
  await query(page);
  await page.locator('#slot-list button').nth(2).click();
  await page.evaluate(() => localStorage.setItem('barberPro.appointments', JSON.stringify([{ id: 'external', clientId: 'other', barberId: 'b1', serviceId: 's1', date: '2026-08-17', start: '10:00', end: '11:00', status: 'Programada' }])));
  await page.getByRole('button', { name: 'Confirmar cita' }).click();
  await expect(page.getByText('El horario ya no está disponible. Consulta nuevamente.')).toBeVisible();
  await expect(page.locator('#appointment-list li')).toHaveCount(0);
  await page.screenshot({ path: evidencePath('HU-08_prevencion_conflicto.png'), fullPage: true });
});

test('CP-HU08-004 reserva la duración completa y excluye solapes', async ({ page }) => {
  await query(page);
  await page.locator('#slot-list button').nth(1).click();
  await page.getByRole('button', { name: 'Confirmar cita' }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.appointments'))[0]);
  expect(saved.start).toBe('09:30');
  expect(saved.end).toBe('10:30');
  await expect(page.locator('#slot-list button strong')).toHaveText(['10:30', '11:00']);
});

test('CP-HU08-005 persiste con estado inicial Programada', async ({ page }) => {
  await query(page);
  await page.locator('#slot-list button').last().click();
  await page.getByRole('button', { name: 'Confirmar cita' }).click();
  await page.reload();
  await expect(page.locator('#appointment-list')).toContainText('Ana Pérez');
  await expect(page.locator('#appointment-list')).toContainText('Programada');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.appointments'))[0]);
  expect(saved.createdAt).toBeTruthy();
});

test('CP-HU08-006 valida las cinco entradas en el dominio', async ({ page }) => {
  const result = await page.evaluate(() => window.AppointmentAvailability.createService(window.BarberStorage).add({}));
  expect(Object.keys(result.errors).sort()).toEqual(['barberId', 'clientId', 'date', 'serviceId', 'start']);
  expect(result.isValid).toBeFalsy();
});

test('CP-HU08-007 mantiene el agendamiento usable en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await query(page);
  await page.locator('#slot-list button').first().click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBeFalsy();
  await page.screenshot({ path: evidencePath('HU-08_vista_responsive.png'), fullPage: true });
});
