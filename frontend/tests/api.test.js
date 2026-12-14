import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { API_URL, ApiError, api } from '../src/services/api.js';

function respuesta(cuerpo, { ok = true, status = 200, tipo = 'application/json' } = {}) {
  return {
    ok,
    status,
    headers: { get: () => tipo },
    json: vi.fn().mockResolvedValue(cuerpo),
  };
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('fetch', vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('api', () => {
  it('adjunta el token guardado y devuelve el JSON exitoso', async () => {
    localStorage.setItem('token', 'token-guardado');
    fetch.mockResolvedValue(respuesta({ success: true, data: [{ _id: 'p1' }] }));

    const resultado = await api.get('/proveedores');

    expect(fetch).toHaveBeenCalledWith(
      `${API_URL}/proveedores`,
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Accept: 'application/json',
          Authorization: 'Bearer token-guardado',
        }),
      })
    );
    expect(resultado).toEqual({ success: true, data: [{ _id: 'p1' }] });
  });

  it('serializa el body y omite el token cuando auth es false', async () => {
    localStorage.setItem('token', 'token-guardado');
    fetch.mockResolvedValue(respuesta({ success: true, data: { token: 'nuevo' } }));

    await api.post('/auth/login', { email: 'ana@test.mx' }, { auth: false });

    const [, config] = fetch.mock.calls[0];
    expect(config.method).toBe('POST');
    expect(config.body).toBe(JSON.stringify({ email: 'ana@test.mx' }));
    expect(config.headers['Content-Type']).toBe('application/json');
    expect(config.headers.Authorization).toBeUndefined();
  });

  it('convierte una respuesta de error en ApiError con estado y detalles', async () => {
    fetch.mockResolvedValue(
      respuesta(
        {
          success: false,
          message: 'Los datos enviados no son válidos',
          errors: [{ field: 'email', message: 'Correo inválido' }],
        },
        { ok: false, status: 400 }
      )
    );

    await expect(api.post('/auth/register', {})).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Los datos enviados no son válidos',
      status: 400,
      details: [{ field: 'email', message: 'Correo inválido' }],
    });
  });

  it('usa un mensaje genérico cuando el error no viene en JSON', async () => {
    fetch.mockResolvedValue(respuesta(null, { ok: false, status: 502, tipo: 'text/html' }));

    const error = await api.get('/proveedores').catch((err) => err);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(502);
    expect(error.message).toContain('502');
  });

  it('reporta un error de conexión cuando fetch falla', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'));

    const error = await api.get('/health').catch((err) => err);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(0);
    expect(error.message).toMatch(/No se pudo conectar con el servidor/);
  });

  it('deja pasar el AbortError sin envolverlo', async () => {
    const abortError = Object.assign(new Error('Aborted'), { name: 'AbortError' });
    fetch.mockRejectedValue(abortError);

    const error = await api.get('/proveedores').catch((err) => err);

    expect(error).toBe(abortError);
  });
});
