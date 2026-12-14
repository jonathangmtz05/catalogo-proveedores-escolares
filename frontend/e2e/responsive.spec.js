import { expect, test } from '@playwright/test';

const RUTAS = ['/', '/proveedores', '/login', '/registro', '/ruta-inexistente'];
const ANCHOS = [360, 768, 1280];

async function desbordeHorizontal(page) {
  return page.evaluate(() => {
    const documento = document.documentElement;
    return documento.scrollWidth - documento.clientWidth;
  });
}

for (const ancho of ANCHOS) {
  test(`sin desbordes horizontales a ${ancho}px`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 900 });

    for (const ruta of RUTAS) {
      await page.goto(ruta);
      await page.waitForLoadState('networkidle');
      expect(await desbordeHorizontal(page), `desborde en ${ruta}`).toBeLessThanOrEqual(1);
    }

    await page.goto('/proveedores');
    await page.getByRole('link', { name: 'Ver ficha completa' }).first().click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await desbordeHorizontal(page), 'desborde en la ficha').toBeLessThanOrEqual(1);
  });
}
