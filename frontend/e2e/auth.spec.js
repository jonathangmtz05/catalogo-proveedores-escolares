import { expect, test } from '@playwright/test';

import { CREDENCIALES, iniciarSesion } from './helpers.js';

test.describe('Autenticación y rutas protegidas', () => {
  test('el login fallido muestra un error y no abre sesión', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Correo electrónico').fill(CREDENCIALES.usuario.email);
    await page.getByLabel('Contraseña').fill('ClaveIncorrecta1');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page.getByRole('alert')).toContainText('Credenciales inválidas');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('link', { name: 'Ingresar' })).toBeVisible();
  });

  test('una ruta protegida redirige al login y vuelve al destino original', async ({ page }) => {
    await page.goto('/mis-proveedores');
    await expect(page).toHaveURL(/\/login$/);

    await page.getByLabel('Correo electrónico').fill(CREDENCIALES.usuario.email);
    await page.getByLabel('Contraseña').fill(CREDENCIALES.usuario.password);
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page).toHaveURL(/\/mis-proveedores$/);
    await expect(page.getByRole('heading', { name: 'Mis proveedores' })).toBeVisible();
  });

  test('la sesión persiste al recargar y se cierra al salir', async ({ page }) => {
    await iniciarSesion(page, CREDENCIALES.usuario);
    await expect(page).toHaveURL('/');

    await page.reload();
    await expect(page.getByText('Usuario La Laguna')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Agregar' })).toBeVisible();

    await page.getByRole('button', { name: 'Salir' }).click();
    await expect(page.getByRole('link', { name: 'Ingresar' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('link', { name: 'Ingresar' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Agregar' })).toHaveCount(0);
  });
});
