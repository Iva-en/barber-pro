const { test, expect } = require('@playwright/test');
const path = require('path');

const evidencePath = (name) => path.join(process.cwd(), 'evidence', 'HU-02', name);
const initialClients = [
  { id: 'client-juan', fullName: 'Juan Pérez', phone: '809-555-0101', email: 'juan@correo.com', createdAt: '2026-08-17T10:00:00.000Z' },
  { id: 'client-maria', fullName: 'María Rodríguez', phone: '809-555-0102', email: 'maria@correo.com', createdAt: '2026-08-17T11:00:00.000Z' }
];

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate((clients) => localStorage.setItem('barberPro.clients', JSON.stringify(clients)), initialClients);
  await page.reload();
});

test('CP-HU02-001 actualiza un cliente correctamente', async ({ page }) => {
  await page.getByRole('button', { name: 'Editar cliente Juan Pérez' }).click();
  await expect(page.getByRole('heading', { name: 'Editar cliente' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Editar cliente Juan Pérez' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Nombre completo')).toHaveValue('Juan Pérez');
  await page.getByLabel('Nombre completo').fill('Juan Carlos Pérez');
  await page.getByLabel('Correo electrónico').fill('juan.carlos@correo.com');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();

  await expect(page.locator('#status-message')).toContainText('Los datos de Juan Carlos Pérez fueron actualizados.');
  await expect(page.getByRole('button', { name: 'Editar cliente Juan Carlos Pérez' })).toBeVisible();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.clients')));
  expect(stored.find((client) => client.id === 'client-juan')).toMatchObject({ fullName: 'Juan Carlos Pérez', email: 'juan.carlos@correo.com' });
  await page.waitForTimeout(550);
  await page.screenshot({ path: evidencePath('HU-02_edicion_exitosa.png'), fullPage: true });
});

test('CP-HU02-002 rechaza un campo obligatorio vacío', async ({ page }) => {
  await page.getByRole('button', { name: 'Editar cliente Juan Pérez' }).click();
  await page.getByLabel('Nombre completo').fill('');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();

  await expect(page.getByText('Ingresa el nombre completo.')).toBeVisible();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.clients')));
  expect(stored.find((client) => client.id === 'client-juan').fullName).toBe('Juan Pérez');
  await page.screenshot({ path: evidencePath('HU-02_validacion_campos.png'), fullPage: true });
});

test('CP-HU02-003 rechaza el teléfono de otro cliente', async ({ page }) => {
  await page.getByRole('button', { name: 'Editar cliente Juan Pérez' }).click();
  await page.getByLabel('Teléfono').fill('8095550102');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();

  await expect(page.getByText('Este teléfono ya está asociado a un cliente.')).toBeVisible();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.clients')));
  expect(stored.find((client) => client.id === 'client-juan').phone).toBe('809-555-0101');
  await page.screenshot({ path: evidencePath('HU-02_telefono_duplicado.png'), fullPage: true });
});

test('CP-HU02-004 conserva la actualización después de recargar', async ({ page }) => {
  await page.getByRole('button', { name: 'Editar cliente María Rodríguez' }).click();
  await page.getByLabel('Teléfono').fill('829-555-0199');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await page.reload();

  const maria = page.getByRole('button', { name: 'Editar cliente María Rodríguez' });
  await expect(maria).toContainText('829-555-0199');
  await maria.click();
  await expect(page.getByLabel('Teléfono')).toHaveValue('829-555-0199');
  await page.screenshot({ path: evidencePath('HU-02_persistencia_cambios.png'), fullPage: true });
});

test('CP-HU02-005 cancela la edición sin modificar datos', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.getByRole('button', { name: 'Editar cliente Juan Pérez' }).click();
  await page.screenshot({ path: evidencePath('HU-02_vista_responsive_edicion.png'), fullPage: true });
  await page.getByLabel('Nombre completo').fill('Cambio no guardado');
  await page.getByRole('button', { name: 'Cancelar edición' }).click();

  await expect(page.getByRole('heading', { name: 'Registrar cliente' })).toBeVisible();
  expect((await page.evaluate(() => JSON.parse(localStorage.getItem('barberPro.clients'))))[0].fullName).toBe('Juan Pérez');
});

test('CP-HU02-006 permite editar clientes fuera de los cinco más recientes', async ({ page }) => {
  const expandedClients = [
    ...initialClients,
    { id: 'client-carlos', fullName: 'Carlos Gómez', phone: '809-555-0103', email: 'carlos@correo.com', createdAt: '2026-08-17T12:00:00.000Z' },
    { id: 'client-luisa', fullName: 'Luisa Méndez', phone: '809-555-0104', email: 'luisa@correo.com', createdAt: '2026-08-17T13:00:00.000Z' },
    { id: 'client-pedro', fullName: 'Pedro Ruiz', phone: '809-555-0105', email: 'pedro@correo.com', createdAt: '2026-08-17T14:00:00.000Z' },
    { id: 'client-ana', fullName: 'Ana Torres', phone: '809-555-0106', email: 'ana@correo.com', createdAt: '2026-08-17T15:00:00.000Z' }
  ];
  await page.evaluate((clients) => localStorage.setItem('barberPro.clients', JSON.stringify(clients)), expandedClients);
  await page.reload();
  await page.getByRole('button', { name: 'Editar cliente Ana Torres' }).click();
  await expect(page.getByLabel('Nombre completo')).toHaveValue('Ana Torres');
});
