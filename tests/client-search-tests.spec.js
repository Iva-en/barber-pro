const { test, expect } = require('@playwright/test');
const path = require('path');

const evidencePath = (name) => path.join(process.cwd(), 'evidence', 'HU-03', name);
const clients = [
  { id: 'client-juan', fullName: 'Juan Pérez', phone: '809-555-0101', email: 'juan@correo.com', createdAt: '2026-08-17T10:00:00.000Z' },
  { id: 'client-maria', fullName: 'María Rodríguez', phone: '829-555-0102', email: 'maria@correo.com', createdAt: '2026-08-17T11:00:00.000Z' },
  { id: 'client-carlos', fullName: 'Carlos Gómez', phone: '849-555-0103', email: 'carlos@correo.com', createdAt: '2026-08-17T12:00:00.000Z' }
];

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate((records) => localStorage.setItem('barberPro.clients', JSON.stringify(records)), clients);
  await page.reload();
});

test('CP-HU03-001 muestra el listado de clientes al acceder', async ({ page }) => {
  const list = page.locator('#recent-clients');
  await expect(list).toContainText('Juan Pérez');
  await expect(list).toContainText('María Rodríguez');
  await expect(list).toContainText('Carlos Gómez');
  await expect(page.locator('#client-count')).toHaveText('3 registros');
  await page.screenshot({ path: evidencePath('HU-03_listado_clientes.png'), fullPage: true });
});

test('CP-HU03-002 consulta clientes por nombre sin depender de acentos', async ({ page }) => {
  await page.getByLabel('Buscar cliente').fill('maria');
  await expect(page.getByRole('button', { name: 'Editar cliente María Rodríguez' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Editar cliente Juan Pérez' })).toBeHidden();
  await expect(page.locator('#client-count')).toHaveText('1 de 3 registros');
  await page.screenshot({ path: evidencePath('HU-03_busqueda_por_nombre.png'), fullPage: true });
});

test('CP-HU03-003 consulta un cliente por teléfono normalizado', async ({ page }) => {
  await page.getByLabel('Buscar cliente').fill('8495550103');
  const result = page.getByRole('button', { name: 'Editar cliente Carlos Gómez' });
  await expect(result).toBeVisible();
  await expect(result).toContainText('carlos@correo.com');
  await page.screenshot({ path: evidencePath('HU-03_busqueda_por_telefono.png'), fullPage: true });
});

test('CP-HU03-004 muestra la información completa al seleccionar un cliente', async ({ page }) => {
  await page.getByLabel('Buscar cliente').fill('Juan');
  await page.getByRole('button', { name: 'Editar cliente Juan Pérez' }).click();
  await expect(page.getByLabel('Nombre completo')).toHaveValue('Juan Pérez');
  await expect(page.getByLabel('Teléfono')).toHaveValue('809-555-0101');
  await expect(page.getByLabel('Correo electrónico')).toHaveValue('juan@correo.com');
  await page.screenshot({ path: evidencePath('HU-03_detalle_cliente.png'), fullPage: true });
});

test('CP-HU03-005 informa cuando no existen coincidencias', async ({ page }) => {
  await page.getByLabel('Buscar cliente').fill('Cliente inexistente');
  await expect(page.getByText('No encontramos clientes')).toBeVisible();
  await expect(page.getByText('Prueba con otro nombre o teléfono.')).toBeVisible();
  await expect(page.locator('#client-count')).toHaveText('0 de 3 registros');
  await page.screenshot({ path: evidencePath('HU-03_sin_resultados.png'), fullPage: true });
  await page.getByRole('button', { name: 'Limpiar búsqueda' }).click();
  await expect(page.locator('#client-count')).toHaveText('3 registros');
});

test('CP-HU03-006 mantiene la consulta usable en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.getByLabel('Buscar cliente').fill('829');
  await expect(page.getByRole('button', { name: 'Editar cliente María Rodríguez' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBeFalsy();
  await page.screenshot({ path: evidencePath('HU-03_vista_responsive_busqueda.png'), fullPage: true });
});
