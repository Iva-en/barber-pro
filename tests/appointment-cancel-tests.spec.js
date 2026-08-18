const { test, expect } = require('@playwright/test');
const path = require('path');

const evidencePath = (name) => path.join(process.cwd(), 'evidence', 'HU-10', name);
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

async function confirmCancellation(page) {
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await page.getByRole('button', { name: 'Sí, cancelar' }).click();
}

test('CP-HU10-001 cancela una cita programada', async ({ page }) => {
  await confirmCancellation(page);
  await expect(page.getByText('Cita de Ana Pérez cancelada. El horario quedó disponible.')).toBeVisible();
  await expect(page.locator('#appointment-list')).toContainText('Cancelada');
  await expect(page.getByRole('button', { name: 'Ya cancelada' })).toBeDisabled();
  await page.screenshot({ path: evidencePath('HU-10_cancelacion_exitosa.png'), fullPage: true });
});

test('CP-HU10-002 solicita confirmación y permite volver', async ({ page }) => {
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await expect(page.getByText('¿Cancelar esta cita?')).toBeVisible();
  let saved = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.appointments'))[0]);
  expect(saved.status).toBe('Programada');
  await page.getByRole('button', { name: 'Volver' }).click();
  saved = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.appointments'))[0]);
  expect(saved.status).toBe('Programada');
  await page.screenshot({ path: evidencePath('HU-10_confirmacion_cancelacion.png'), fullPage: true });
});

test('CP-HU10-003 conserva la cita cancelada después de recargar', async ({ page }) => {
  await confirmCancellation(page);
  await page.reload();
  await expect(page.locator('#appointment-list li')).toHaveCount(1);
  await expect(page.locator('#appointment-list')).toContainText('Ana Pérez');
  await expect(page.locator('#appointment-list')).toContainText('Cancelada');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.appointments'))[0]);
  expect(saved.cancelledAt).toBeTruthy();
});

test('CP-HU10-004 libera el horario cancelado', async ({ page }) => {
  await confirmCancellation(page);
  const starts = await page.evaluate(() => window.AppointmentAvailability.createService(window.BarberStorage).query({ barberId: 'b1', serviceId: 's1', date: '2026-08-17' }).slots.map((slot) => slot.start));
  expect(starts).toContain('09:00');
  expect(starts).toHaveLength(5);
  await page.screenshot({ path: evidencePath('HU-10_horario_liberado.png'), fullPage: true });
});

test('CP-HU10-005 rechaza cancelar nuevamente una cita cancelada', async ({ page }) => {
  const result = await page.evaluate(() => {
    const engine = window.AppointmentAvailability.createService(window.BarberStorage);
    engine.cancel('ap1');
    return engine.cancel('ap1');
  });
  expect(result.isValid).toBeFalsy();
  expect(result.errors.status).toBe('La cita ya se encuentra cancelada.');
  const records = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.appointments')));
  expect(records).toHaveLength(1);
});

test('CP-HU10-006 mantiene la cancelación usable en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await expect(page.getByText('¿Cancelar esta cita?')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBeFalsy();
  await page.screenshot({ path: evidencePath('HU-10_vista_responsive.png'), fullPage: true });
});
