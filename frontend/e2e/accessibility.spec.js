import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGINAS = [
  { nombre: 'inicio', ruta: '/' },
  { nombre: 'listado', ruta: '/proveedores' },
  { nombre: 'login', ruta: '/login' },
  { nombre: 'registro', ruta: '/registro' },
  { nombre: 'página no encontrada', ruta: '/ruta-inexistente' },
];

async function analizar(page) {
  const resultado = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  return resultado.violations.filter((violacion) =>
    ['critical', 'serious'].includes(violacion.impact)
  );
}

test.describe('Accesibilidad', () => {
  for (const pagina of PAGINAS) {
    test(`sin violaciones graves en ${pagina.nombre}`, async ({ page }) => {
      await page.goto(pagina.ruta);
      await page.waitForLoadState('networkidle');

      expect(await analizar(page)).toEqual([]);
    });
  }

  test('sin violaciones graves en la ficha de un proveedor', async ({ page }) => {
    await page.goto('/proveedores');
    await page.getByRole('link', { name: 'Ver ficha completa' }).first().click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    expect(await analizar(page)).toEqual([]);
  });

  test('sin violaciones graves en el menú móvil abierto', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeVisible();

    expect(await analizar(page)).toEqual([]);
  });

  test('el enlace “Saltar al contenido” lleva el foco al contenido principal', async ({ page }) => {
    await page.goto('/');

    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Saltar al contenido' });
    await expect(skip).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(page.locator('#contenido')).toBeFocused();
  });
});
