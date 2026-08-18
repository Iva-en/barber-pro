const { test, expect } = require('@playwright/test');
const path = require('path');

const evidencePath = (name) => path.join(process.cwd(), 'evidence', 'HU-05', name);
const barber = { id: 'barber-test-1', fullName: 'Miguel Santos', phone: '809-555-0201', email: 'miguel@barberpro.com', status: 'Activo', createdAt: '2026-08-17T12:00:00.000Z' };

test.beforeEach(async ({ page }) => {
  await page.goto('/availability.html');
  await page.evaluate((seed) => {
    localStorage.setItem('barberPro.barbers', JSON.stringify([seed]));
    localStorage.removeItem('barberPro.availability');
  }, barber);
  await page.reload();
});

async function selectDay(page, day, start, end) {
  const checkbox = page.getByLabel(day, { exact: true });
  await checkbox.check();
  const row = checkbox.locator('xpath=ancestor::*[contains(@class,"day-row")]');
  await row.locator('input[name$="-start"]').fill(start);
  await row.locator('input[name$="-end"]').fill(end);
}

test('CP-HU05-001 configura días y horarios válidos', async ({ page }) => {
  await page.locator('#availability-barber').selectOption(barber.id);
  await selectDay(page, 'Lunes', '09:00', '17:00');
  await selectDay(page, 'Miércoles', '10:00', '18:00');
  await page.getByRole('button', { name: 'Guardar jornada' }).click();

  await expect(page.locator('#availability-status')).toContainText('fue guardada correctamente');
  await expect(page.locator('#schedule-list')).toContainText('Lunes');
  await expect(page.locator('#schedule-list')).toContainText('09:00 — 17:00');
  await expect(page.locator('#schedule-count')).toHaveText('2 días laborables');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.availability')));
  expect(stored).toHaveLength(1);
  expect(stored[0].days).toHaveLength(2);
  await page.screenshot({ path: evidencePath('HU-05_jornada_guardada.png'), fullPage: true });
});

test('CP-HU05-002 exige barbero y al menos un día', async ({ page }) => {
  await page.getByRole('button', { name: 'Guardar jornada' }).click();
  await expect(page.getByText('Selecciona un barbero.', { exact: true })).toBeVisible();
  await expect(page.getByText('Selecciona al menos un día laborable.')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('barberPro.availability'))).toBeNull();
  await page.screenshot({ path: evidencePath('HU-05_validacion_seleccion.png'), fullPage: true });
});

test('CP-HU05-003 exige ambos horarios para un día activo', async ({ page }) => {
  await page.locator('#availability-barber').selectOption(barber.id);
  await page.getByLabel('Martes', { exact: true }).check();
  await page.locator('[data-day="tuesday"] input[name$="-start"]').fill('09:00');
  await page.getByRole('button', { name: 'Guardar jornada' }).click();
  await expect(page.getByText('Completa el horario de Martes.')).toBeVisible();
});

test('CP-HU05-004 rechaza hora final anterior o igual a la inicial', async ({ page }) => {
  await page.locator('#availability-barber').selectOption(barber.id);
  await page.getByLabel('Viernes', { exact: true }).check();
  await page.locator('[data-day="friday"] input[name$="-start"]').fill('17:00');
  await page.locator('[data-day="friday"] input[name$="-end"]').fill('09:00');
  await page.getByRole('button', { name: 'Guardar jornada' }).click();
  await expect(page.getByText('La hora final de Viernes debe ser posterior a la inicial.')).toBeVisible();
  await page.screenshot({ path: evidencePath('HU-05_horario_invalido.png'), fullPage: true });
});

test('CP-HU05-005 consulta, actualiza y persiste una jornada', async ({ page }) => {
  await page.evaluate((barberId) => localStorage.setItem('barberPro.availability', JSON.stringify([{ id: 'availability-1', barberId, days: [{ day: 'monday', label: 'Lunes', start: '09:00', end: '17:00' }], updatedAt: '2026-08-17T12:00:00.000Z' }])), barber.id);
  await page.reload();
  await page.locator('#availability-barber').selectOption(barber.id);
  await expect(page.locator('[data-day="monday"] input[name$="-start"]')).toHaveValue('09:00');
  await page.locator('[data-day="monday"] input[name$="-end"]').fill('18:00');
  await page.getByRole('button', { name: 'Guardar jornada' }).click();
  await expect(page.locator('#availability-status')).toContainText('fue actualizada correctamente');
  await page.reload();
  await page.locator('#availability-barber').selectOption(barber.id);
  await expect(page.locator('[data-day="monday"] input[name$="-end"]')).toHaveValue('18:00');
  await expect(page.locator('#schedule-list')).toContainText('09:00 — 18:00');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.availability')))).toHaveLength(1);
  await page.screenshot({ path: evidencePath('HU-05_jornada_actualizada.png'), fullPage: true });
});

test('CP-HU05-006 restringe horas fuera de la jornada', async ({ page }) => {
  await page.evaluate((barberId) => localStorage.setItem('barberPro.availability', JSON.stringify([{ id: 'availability-1', barberId, days: [{ day: 'monday', label: 'Lunes', start: '09:00', end: '17:00' }], updatedAt: new Date().toISOString() }])), barber.id);
  const result = await page.evaluate((barberId) => ({
    before: window.BarberAvailability.repository.isWithinSchedule(barberId, 'monday', '08:59'),
    inside: window.BarberAvailability.repository.isWithinSchedule(barberId, 'monday', '09:00'),
    lastMinute: window.BarberAvailability.repository.isWithinSchedule(barberId, 'monday', '16:59'),
    atEnd: window.BarberAvailability.repository.isWithinSchedule(barberId, 'monday', '17:00'),
    offDay: window.BarberAvailability.repository.isWithinSchedule(barberId, 'sunday', '10:00')
  }), barber.id);
  expect(result).toEqual({ before: false, inside: true, lastMinute: true, atEnd: false, offDay: false });
});

test('CP-HU05-007 mantiene la configuración usable en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.locator('#availability-barber').selectOption(barber.id);
  await page.getByLabel('Sábado', { exact: true }).check();
  await expect(page.locator('[data-day="saturday"] input[name$="-start"]')).toBeEnabled();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBeFalsy();
  await page.screenshot({ path: evidencePath('HU-05_vista_responsive.png'), fullPage: true });
});
