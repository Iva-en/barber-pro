const { test, expect } = require('@playwright/test');
const path = require('path');

const evidencePath = (name) => path.join(process.cwd(), 'evidence', 'HU-04', name);

test.beforeEach(async ({ page }) => {
  await page.goto('/barbers.html');
  await page.evaluate(() => localStorage.removeItem('barberPro.barbers'));
  await page.reload();
});

test('CP-HU04-001 registra un barbero activo correctamente', async ({ page }) => {
  await page.getByLabel('Nombre completo').fill('Miguel Santos');
  await page.getByLabel('Teléfono').fill('809-555-0201');
  await page.getByLabel('Correo electrónico').fill('miguel@barberpro.com');
  await page.getByRole('button', { name: 'Guardar barbero' }).click();

  await expect(page.locator('#barber-status-message')).toContainText('Miguel Santos fue registrado como barbero Activo.');
  await expect(page.locator('#barber-list')).toContainText('Miguel Santos');
  await expect(page.locator('#barber-list')).toContainText('Activo');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.barbers')));
  expect(stored).toHaveLength(1);
  expect(stored[0]).toMatchObject({ fullName: 'Miguel Santos', phone: '809-555-0201', email: 'miguel@barberpro.com', status: 'Activo' });
  await page.waitForTimeout(550);
  await page.screenshot({ path: evidencePath('HU-04_registro_barbero_exitoso.png'), fullPage: true });
});

test('CP-HU04-002 rechaza campos obligatorios vacíos', async ({ page }) => {
  await page.getByRole('button', { name: 'Guardar barbero' }).click();
  await expect(page.getByText('Ingresa el nombre completo.')).toBeVisible();
  await expect(page.getByText('Ingresa el número de teléfono.')).toBeVisible();
  await expect(page.getByText('Ingresa el correo electrónico.')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('barberPro.barbers'))).toBeNull();
  await page.screenshot({ path: evidencePath('HU-04_validacion_campos.png'), fullPage: true });
});

test('CP-HU04-003 rechaza un teléfono duplicado con otro formato', async ({ page }) => {
  await page.getByLabel('Nombre completo').fill('Andrés López');
  await page.getByLabel('Teléfono').fill('(809) 555-0202');
  await page.getByLabel('Correo electrónico').fill('andres@barberpro.com');
  await page.getByRole('button', { name: 'Guardar barbero' }).click();
  await page.getByLabel('Nombre completo').fill('Andrés L.');
  await page.getByLabel('Teléfono').fill('8095550202');
  await page.getByLabel('Correo electrónico').fill('otro@barberpro.com');
  await page.getByRole('button', { name: 'Guardar barbero' }).click();

  await expect(page.getByText('Este teléfono ya está asociado a un barbero.')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.barbers')))).toHaveLength(1);
  await page.screenshot({ path: evidencePath('HU-04_barbero_duplicado.png'), fullPage: true });
});

test('CP-HU04-004 rechaza datos con formato inválido', async ({ page }) => {
  await page.getByLabel('Nombre completo').fill('Carlos Peña');
  await page.getByLabel('Teléfono').fill('123');
  await page.getByLabel('Correo electrónico').fill('correo-invalido');
  await page.getByRole('button', { name: 'Guardar barbero' }).click();
  await expect(page.getByText('Ingresa un teléfono válido de al menos 7 dígitos.')).toBeVisible();
  await expect(page.getByText('Ingresa un correo electrónico válido.')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('barberPro.barbers'))).toBeNull();
});

test('CP-HU04-005 mantiene el registro usable en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Registrar barbero' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Guardar barbero' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBeFalsy();
  await page.screenshot({ path: evidencePath('HU-04_vista_responsive.png'), fullPage: true });
});
