const { test, expect } = require('@playwright/test');
const path = require('path');
const evidencePath = (name) => path.join(process.cwd(), 'evidence', 'HU-06', name);

test.beforeEach(async ({ page }) => {
  await page.goto('/services.html');
  await page.evaluate(() => localStorage.removeItem('barberPro.services'));
  await page.reload();
});

async function fillService(page, data = {}) {
  await page.getByLabel('Nombre del servicio').fill(data.name ?? 'Corte clásico');
  await page.getByLabel('Descripción').fill(data.description ?? 'Corte con máquina y tijera, terminación y peinado.');
  await page.getByLabel('Duración en minutos').fill(String(data.duration ?? 45));
  await page.getByLabel('Precio').fill(String(data.price ?? 850));
}

test('CP-HU06-001 registra un servicio con todos sus datos', async ({ page }) => {
  await fillService(page);
  await page.getByRole('button', { name: 'Guardar servicio' }).click();
  await expect(page.locator('#service-status')).toContainText('Corte clásico fue registrado correctamente.');
  await expect(page.locator('#service-list')).toContainText('Corte clásico');
  await expect(page.locator('#service-list')).toContainText('45 min');
  await expect(page.locator('#service-list')).toContainText('$850.00');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.services')));
  expect(stored).toHaveLength(1);
  expect(stored[0]).toMatchObject({ name: 'Corte clásico', duration: 45, price: 850 });
  await page.waitForTimeout(550);
  await page.screenshot({ path: evidencePath('HU-06_registro_servicio_exitoso.png'), fullPage: true });
});

test('CP-HU06-002 rechaza todos los campos obligatorios vacíos', async ({ page }) => {
  await page.getByRole('button', { name: 'Guardar servicio' }).click();
  await expect(page.getByText('Ingresa el nombre del servicio.')).toBeVisible();
  await expect(page.getByText('Ingresa la descripción del servicio.')).toBeVisible();
  await expect(page.getByText('Ingresa la duración del servicio.')).toBeVisible();
  await expect(page.getByText('Ingresa el precio del servicio.')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('barberPro.services'))).toBeNull();
  await page.screenshot({ path: evidencePath('HU-06_validacion_campos.png'), fullPage: true });
});

test('CP-HU06-003 rechaza duración igual o menor a cero', async ({ page }) => {
  await fillService(page, { duration: 0 });
  await page.getByRole('button', { name: 'Guardar servicio' }).click();
  await expect(page.getByText('La duración debe ser mayor a cero.')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('barberPro.services'))).toBeNull();
  await page.screenshot({ path: evidencePath('HU-06_duracion_invalida.png'), fullPage: true });
});

test('CP-HU06-004 rechaza precio igual o menor a cero', async ({ page }) => {
  await fillService(page, { price: -10 });
  await page.getByRole('button', { name: 'Guardar servicio' }).click();
  await expect(page.getByText('El precio debe ser mayor a cero.')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('barberPro.services'))).toBeNull();
  await page.screenshot({ path: evidencePath('HU-06_precio_invalido.png'), fullPage: true });
});

test('CP-HU06-005 conserva y consulta servicios después de recargar', async ({ page }) => {
  await fillService(page, { name: 'Barba premium', description: 'Perfilado, toalla caliente y acabado.', duration: 30, price: 650.5 });
  await page.getByRole('button', { name: 'Guardar servicio' }).click();
  await page.reload();
  await expect(page.locator('#service-list')).toContainText('Barba premium');
  await expect(page.locator('#service-list')).toContainText('30 min');
  await expect(page.locator('#service-list')).toContainText('$650.50');
  await expect(page.locator('#service-count')).toHaveText('1 servicio');
  const consultable = await page.evaluate(() => window.ServiceDomain.createRepository(window.BarberStorage).getAll());
  expect(consultable[0].name).toBe('Barba premium');
  await page.screenshot({ path: evidencePath('HU-06_persistencia_consulta.png'), fullPage: true });
});

test('CP-HU06-006 registra y lista múltiples servicios', async ({ page }) => {
  await fillService(page, { name: 'Corte clásico' });
  await page.getByRole('button', { name: 'Guardar servicio' }).click();
  await fillService(page, { name: 'Afeitado tradicional', description: 'Afeitado con navaja y toalla caliente.', duration: 35, price: 700 });
  await page.getByRole('button', { name: 'Guardar servicio' }).click();
  await expect(page.locator('#service-count')).toHaveText('2 servicios');
  await expect(page.locator('#service-list li')).toHaveCount(2);
});

test('CP-HU06-007 mantiene el registro usable en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Registrar servicio' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Guardar servicio' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBeFalsy();
  await page.screenshot({ path: evidencePath('HU-06_vista_responsive.png'), fullPage: true });
});
