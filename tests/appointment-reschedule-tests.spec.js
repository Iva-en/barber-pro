const { test, expect } = require('@playwright/test');
const path = require('path');

const evidencePath = (name) => path.join(process.cwd(), 'evidence', 'HU-09', name);
const client = { id: 'c1', fullName: 'Ana Pérez', phone: '8095550101', email: 'ana@example.com' };
const barber = { id: 'b1', fullName: 'Miguel Santos', phone: '8095550202', email: 'miguel@example.com', status: 'Activo' };
const service = { id: 's1', name: 'Corte clásico', description: 'Corte', duration: 60, price: 850 };
const appointment = { id: 'ap1', clientId: 'c1', barberId: 'b1', serviceId: 's1', date: '2026-08-17', start: '09:00', end: '10:00', status: 'Programada', createdAt: '2026-08-17T12:00:00.000Z' };

test.beforeEach(async ({ page }) => {
  await page.goto('/appointments.html');
  await page.evaluate(({ client, barber, service, appointment }) => {
    localStorage.setItem('barberPro.clients', JSON.stringify([client]));
    localStorage.setItem('barberPro.barbers', JSON.stringify([barber]));
    localStorage.setItem('barberPro.services', JSON.stringify([service]));
    localStorage.setItem('barberPro.availability', JSON.stringify([{ id: 'a1', barberId: 'b1', days: [{ day: 'monday', label: 'Lunes', start: '09:00', end: '12:00' }] }]));
    localStorage.setItem('barberPro.appointments', JSON.stringify([appointment]));
  }, { client, barber, service, appointment });
  await page.reload();
});

async function openReschedule(page, date = '2026-08-24') {
  await page.getByRole('button', { name: 'Reprogramar' }).click();
  await page.locator('#slot-date').fill(date);
  await page.getByRole('button', { name: 'Consultar disponibilidad' }).click();
}

test('CP-HU09-001 reprograma una cita exitosamente', async ({ page }) => {
  await openReschedule(page);
  await page.locator('#slot-list button').nth(1).click();
  await page.getByRole('button', { name: 'Confirmar cambio' }).click();
  await expect(page.getByText('Cita reprogramada para Ana Pérez: 2026-08-24 a las 09:30.')).toBeVisible();
  await expect(page.locator('#appointment-list')).toContainText('2026-08-24 · 09:30—10:30');
  await page.screenshot({ path: evidencePath('HU-09_reprogramacion_exitosa.png'), fullPage: true });
});

test('CP-HU09-002 consulta disponibilidad con relaciones bloqueadas', async ({ page }) => {
  await openReschedule(page);
  await expect(page.locator('#slot-client')).toBeDisabled();
  await expect(page.locator('#slot-barber')).toBeDisabled();
  await expect(page.locator('#slot-service')).toBeDisabled();
  await expect(page.locator('#slot-list button strong')).toHaveText(['09:00', '09:30', '10:00', '10:30', '11:00']);
  await page.screenshot({ path: evidencePath('HU-09_nueva_disponibilidad.png'), fullPage: true });
});

test('CP-HU09-003 rechaza un conflicto surgido antes de confirmar', async ({ page }) => {
  await openReschedule(page);
  await page.locator('#slot-list button').first().click();
  await page.evaluate(() => {
    const records = JSON.parse(localStorage.getItem('barberPro.appointments'));
    records.push({ id: 'ap2', clientId: 'c2', barberId: 'b1', serviceId: 's1', date: '2026-08-24', start: '09:00', end: '10:00', status: 'Programada' });
    localStorage.setItem('barberPro.appointments', JSON.stringify(records));
  });
  await page.getByRole('button', { name: 'Confirmar cambio' }).click();
  await expect(page.getByText('El nuevo horario ya no está disponible. Consulta nuevamente.')).toBeVisible();
  const original = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.appointments')).find((item) => item.id === 'ap1'));
  expect(original.date).toBe('2026-08-17');
  await page.screenshot({ path: evidencePath('HU-09_prevencion_conflicto.png'), fullPage: true });
});

test('CP-HU09-004 libera el horario anterior', async ({ page }) => {
  await openReschedule(page);
  await page.locator('#slot-list button').last().click();
  await page.getByRole('button', { name: 'Confirmar cambio' }).click();
  const starts = await page.evaluate(() => window.AppointmentAvailability.createService(window.BarberStorage).query({ barberId: 'b1', serviceId: 's1', date: '2026-08-17' }).slots.map((slot) => slot.start));
  expect(starts).toContain('09:00');
});

test('CP-HU09-005 conserva cliente barbero servicio estado y creación', async ({ page }) => {
  await openReschedule(page);
  await page.locator('#slot-list button').nth(2).click();
  await page.getByRole('button', { name: 'Confirmar cambio' }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.appointments')).find((item) => item.id === 'ap1'));
  expect(saved).toMatchObject({ clientId: 'c1', barberId: 'b1', serviceId: 's1', status: 'Programada', createdAt: '2026-08-17T12:00:00.000Z', date: '2026-08-24', start: '10:00', end: '11:00' });
  expect(saved.updatedAt).toBeTruthy();
});

test('CP-HU09-006 mantiene la reprogramación usable en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await openReschedule(page);
  await page.locator('#slot-list button').first().click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBeFalsy();
  await page.screenshot({ path: evidencePath('HU-09_vista_responsive.png'), fullPage: true });
});
