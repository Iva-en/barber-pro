const { test, expect } = require('@playwright/test');
const path = require('path');

const evidencePath = (name) => path.join(process.cwd(), 'evidence', 'HU-01', name);

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('CP-HU01-001 registra un cliente correctamente', async ({ page }) => {
  await page.getByLabel('Nombre completo').fill('Juan Pérez');
  await page.getByLabel('Teléfono').fill('809-555-0101');
  await page.getByLabel('Correo electrónico').fill('juan.perez@correo.com');
  await page.getByRole('button', { name: 'Guardar cliente' }).click();

  await expect(page.locator('#status-message')).toContainText('Juan Pérez fue registrado correctamente.');
  await expect(page.locator('#recent-clients')).toContainText('Juan Pérez');
  await expect(page.locator('#empty-clients')).toBeHidden();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.clients')));
  expect(stored).toHaveLength(1);
  expect(stored[0]).toMatchObject({ fullName: 'Juan Pérez', phone: '809-555-0101', email: 'juan.perez@correo.com' });
  await page.locator('#recent-clients li').evaluate((row) => row.getAnimations().map((animation) => animation.finished));
  await page.waitForTimeout(550);
  await page.screenshot({ path: evidencePath('HU-01_registro_cliente_exitoso.png'), fullPage: true });
});

test('CP-HU01-002 rechaza campos obligatorios vacíos', async ({ page }) => {
  await page.getByRole('button', { name: 'Guardar cliente' }).click();

  await expect(page.getByText('Ingresa el nombre completo.')).toBeVisible();
  await expect(page.getByText('Ingresa el número de teléfono.')).toBeVisible();
  await expect(page.getByText('Ingresa el correo electrónico.')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('barberPro.clients'))).toBeNull();
  await page.screenshot({ path: evidencePath('HU-01_validacion_campos_obligatorios.png'), fullPage: true });
});

test('CP-HU01-003 rechaza un teléfono duplicado aunque cambie su formato', async ({ page }) => {
  await page.getByLabel('Nombre completo').fill('María Rodríguez');
  await page.getByLabel('Teléfono').fill('(809) 555-0102');
  await page.getByLabel('Correo electrónico').fill('maria@correo.com');
  await page.getByRole('button', { name: 'Guardar cliente' }).click();

  await page.getByLabel('Nombre completo').fill('María R.');
  await page.getByLabel('Teléfono').fill('8095550102');
  await page.getByLabel('Correo electrónico').fill('otra@correo.com');
  await page.getByRole('button', { name: 'Guardar cliente' }).click();

  await expect(page.getByText('Este teléfono ya está asociado a un cliente.')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.clients')))).toHaveLength(1);
  await page.screenshot({ path: evidencePath('HU-01_cliente_duplicado.png'), fullPage: true });
});

test('CP-HU01-004 rechaza correo y teléfono con formato inválido', async ({ page }) => {
  await page.getByLabel('Nombre completo').fill('Carlos Gómez');
  await page.getByLabel('Teléfono').fill('123');
  await page.getByLabel('Correo electrónico').fill('correo-invalido');
  await page.getByRole('button', { name: 'Guardar cliente' }).click();

  await expect(page.getByText('Ingresa un teléfono válido de al menos 7 dígitos.')).toBeVisible();
  await expect(page.getByText('Ingresa un correo electrónico válido.')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('barberPro.clients'))).toBeNull();
});

test('CP-HU01-005 mantiene el formulario usable en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.reload();
  const tabletOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(tabletOverflow).toBeFalsy();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Registrar cliente' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Guardar cliente' })).toBeVisible();
  await page.getByRole('button', { name: 'Menú' }).click();
  await expect(page.locator('#mobile-nav')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#mobile-nav')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Menú' })).toBeFocused();
  await page.screenshot({ path: evidencePath('HU-01_vista_responsive.png'), fullPage: true });
});
