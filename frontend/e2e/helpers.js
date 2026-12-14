/** Credenciales sembradas por `backend/src/seed.js` en la base de E2E. */
export const CREDENCIALES = {
  admin: { email: 'admin@lalaguna.mx', password: 'Admin12345' },
  usuario: { email: 'usuario@lalaguna.mx', password: 'Usuario12345' },
};

/** Inicia sesión desde /login y espera a que la sesión quede guardada. */
export async function iniciarSesion(page, { email, password }) {
  await page.goto('/login');
  await page.getByLabel('Correo electrónico').fill(email);
  await page.getByLabel('Contraseña').fill(password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('button', { name: 'Salir' }).waitFor();
}
