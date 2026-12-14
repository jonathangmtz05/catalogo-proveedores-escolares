import { expect, test } from '@playwright/test';

import { CREDENCIALES, iniciarSesion } from './helpers.js';

test.describe('Proveedores', () => {
  test('registro, alta, ficha, edición y borrado como admin', async ({ page }) => {
    const sufijo = Date.now();
    const nombreUsuario = `Escuela E2E ${sufijo}`;
    const email = `e2e.${sufijo}@escuela.mx`;
    const nombreProveedor = `Proveedor E2E ${sufijo}`;
    const descripcionEditada = 'Descripción actualizada por Playwright.';

    // 1. Registro de una cuenta nueva.
    await page.goto('/registro');
    await page.getByLabel('Nombre completo').fill(nombreUsuario);
    await page.getByLabel('Correo electrónico').fill(email);
    await page.getByLabel('Contraseña', { exact: true }).fill('Clave12345');
    await page.getByLabel('Confirmar contraseña').fill('Clave12345');
    await page.getByRole('button', { name: 'Crear cuenta' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText(nombreUsuario)).toBeVisible();

    // 2. Alta del proveedor.
    await page
      .getByRole('navigation', { name: 'Navegación principal' })
      .getByRole('link', { name: 'Agregar' })
      .click();
    await expect(page.getByRole('heading', { name: 'Registrar proveedor' })).toBeVisible();

    await page.getByLabel('Nombre de la empresa *').fill(nombreProveedor);
    await page.getByLabel('Giro comercial *').selectOption('Papelería');
    await page.getByLabel('Municipio *').selectOption('Torreón');
    await page.getByLabel('Nombre de contacto *').fill('Contacto E2E');
    await page.getByLabel('Teléfono *').fill('8711234567');
    await page.getByLabel('Correo de contacto *').fill('contacto@proveedor-e2e.mx');
    await page.getByLabel('Dirección *').fill('Calle E2E 123, Centro');
    await page.getByLabel(/^Descripción/).fill('Alta creada por Playwright.');
    await page.getByRole('button', { name: 'Guardar proveedor' }).click();

    await expect(page).toHaveURL(/\/proveedores\/[a-f0-9]{24}$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(nombreProveedor);
    const fichaUrl = page.url();

    // 3. Edición como dueño del proveedor.
    await page.getByRole('link', { name: 'Editar' }).click();
    await expect(page.getByRole('heading', { name: 'Editar proveedor' })).toBeVisible();

    await page.getByLabel(/^Descripción/).fill(descripcionEditada);
    await page.getByRole('button', { name: 'Guardar cambios' }).click();

    await expect(page).toHaveURL(/\/proveedores\/[a-f0-9]{24}$/);
    await expect(page.getByText(descripcionEditada)).toBeVisible();

    // 4. Borrado: solo el admin ve el botón.
    await page.getByRole('button', { name: 'Salir' }).click();
    await iniciarSesion(page, CREDENCIALES.admin);
    await page.goto(fichaUrl);

    await expect(page.getByRole('heading', { level: 1 })).toContainText(nombreProveedor);
    await page.getByRole('button', { name: 'Eliminar proveedor' }).click();
    await page.getByRole('button', { name: 'Sí, eliminar' }).click();

    await expect(page).toHaveURL(/\/proveedores$/);
    await expect(page.getByText('Proveedor eliminado correctamente')).toBeVisible();
    await expect(page.getByText(nombreProveedor)).toHaveCount(0);
  });

  test('filtra por municipio, busca por nombre y limpia filtros', async ({ page }) => {
    await page.goto('/proveedores');
    await expect(page.getByText(/proveedores encontrados/)).toBeVisible();

    await page.getByLabel('Municipio').selectOption('Torreón');
    await expect(page).toHaveURL(/municipio=Torre/);

    // La tarjeta se repinta cuando llega la respuesta filtrada: esperamos a que
    // todas las tarjetas visibles correspondan al municipio elegido.
    await expect
      .poll(async () => {
        const textos = await page.locator('.proveedor-card').allInnerTexts();
        return textos.length > 0 && textos.every((texto) => texto.includes('Torreón'));
      })
      .toBe(true);

    await page.getByLabel('Buscar').fill('TecnoAula');
    await expect(page).toHaveURL(/q=TecnoAula/);
    await expect(page.locator('.proveedor-card')).toHaveCount(1);
    await expect(page.locator('.proveedor-card').first()).toContainText('TecnoAula Computación');

    await page.getByRole('button', { name: 'Limpiar filtros' }).click();
    await expect(page).toHaveURL('/proveedores');
    await expect.poll(() => page.locator('.proveedor-card').count()).toBeGreaterThan(1);
    await expect(page.getByText(/proveedores encontrados/)).toBeVisible();
  });
});
