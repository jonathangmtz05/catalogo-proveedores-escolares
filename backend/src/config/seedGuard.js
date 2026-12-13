const PASSWORDS_DEMO = new Set(['Admin12345', 'Usuario12345']);

/**
 * Bloquea el seed en producción salvo autorización explícita y contraseñas
 * propias. Evita publicar la demo con las credenciales conocidas del curso.
 */
export function validarEntornoSeed({
  nodeEnv = process.env.NODE_ENV,
  allowProd = process.env.SEED_ALLOW_PROD,
  adminPassword = process.env.SEED_ADMIN_PASSWORD,
  userPassword = process.env.SEED_USER_PASSWORD,
} = {}) {
  if (nodeEnv !== 'production') return;

  if (String(allowProd).toLowerCase() !== 'true') {
    throw new Error(
      'El seed está bloqueado en producción. Define SEED_ALLOW_PROD=true para permitirlo.'
    );
  }

  const cuentas = [
    ['SEED_ADMIN_PASSWORD', adminPassword],
    ['SEED_USER_PASSWORD', userPassword],
  ];

  for (const [variable, password] of cuentas) {
    if (PASSWORDS_DEMO.has(password)) {
      throw new Error(`No uses la contraseña de demostración en ${variable}.`);
    }

    if (!password || password.length < 12) {
      throw new Error(`Define ${variable} con una contraseña de al menos 12 caracteres.`);
    }
  }
}
