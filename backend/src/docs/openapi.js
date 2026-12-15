export const spec = {
  openapi: '3.1.0',
  info: {
    title: 'Catálogo de Proveedores Escolares API',
    version: '1.0.0',
    description:
      'API REST del Catálogo de Proveedores Escolares de la Comarca Lagunera. Respuestas de éxito: { success: true, data }. Errores: { success: false, message, errors? }.',
  },
  servers: [{ url: 'http://localhost:4000', description: 'Desarrollo local' }],
  tags: [
    { name: 'Health', description: 'Estado del servicio' },
    { name: 'Auth', description: 'Registro, acceso y sesión' },
    { name: 'Proveedores', description: 'Catálogo de proveedores escolares' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          success: { const: false },
          message: { type: 'string' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: { field: { type: 'string' }, message: { type: 'string' } },
            },
          },
        },
        required: ['success', 'message'],
      },
      User: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          nombre: { type: 'string' },
          email: { type: 'string', format: 'email' },
          rol: { type: 'string', enum: ['usuario', 'admin'] },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      AuthData: {
        type: 'object',
        properties: {
          token: { type: 'string' },
          user: { $ref: '#/components/schemas/User' },
        },
      },
      Proveedor: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          nombreEmpresa: { type: 'string' },
          giro: {
            type: 'string',
            enum: [
              'Papelería',
              'Uniformes',
              'Mobiliario',
              'Equipo de Cómputo',
              'Cafetería',
              'Mantenimiento',
            ],
          },
          municipio: { type: 'string', enum: ['Torreón', 'Gómez Palacio', 'Lerdo', 'Matamoros'] },
          nombreContacto: { type: 'string' },
          telefono: { type: 'string', example: '8711234567' },
          emailContacto: { type: 'string', format: 'email' },
          direccion: { type: 'string' },
          descripcion: { type: 'string' },
          creadoPor: { type: ['string', 'null'] },
          actualizadoPor: { type: ['string', 'null'] },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      ProveedorInput: {
        type: 'object',
        required: [
          'nombreEmpresa',
          'giro',
          'municipio',
          'nombreContacto',
          'telefono',
          'emailContacto',
          'direccion',
        ],
        properties: {
          nombreEmpresa: { type: 'string', minLength: 3, maxLength: 120 },
          giro: {
            type: 'string',
            enum: [
              'Papelería',
              'Uniformes',
              'Mobiliario',
              'Equipo de Cómputo',
              'Cafetería',
              'Mantenimiento',
            ],
          },
          municipio: { type: 'string', enum: ['Torreón', 'Gómez Palacio', 'Lerdo', 'Matamoros'] },
          nombreContacto: { type: 'string', maxLength: 120 },
          telefono: { type: 'string', pattern: '^\\d{10}$' },
          emailContacto: { type: 'string', format: 'email' },
          direccion: { type: 'string', maxLength: 200 },
          descripcion: { type: 'string', maxLength: 500 },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Estado de la API y MongoDB',
        responses: {
          200: { description: 'API y base conectadas' },
          503: { description: 'API activa pero MongoDB no disponible' },
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Registrar usuario',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nombre', 'email', 'password'],
                properties: {
                  nombre: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Usuario creado' },
          409: {
            description: 'Correo duplicado',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Iniciar sesión',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Token y usuario' },
          401: { description: 'Credenciales inválidas' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Usuario autenticado',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Usuario actual' },
          401: { description: 'No autenticado' },
        },
      },
    },
    '/api/auth/password': {
      put: {
        tags: ['Auth'],
        summary: 'Cambiar contraseña (invalida tokens previos)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['passwordActual', 'passwordNueva'],
                properties: {
                  passwordActual: { type: 'string' },
                  passwordNueva: { type: 'string', minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Contraseña actualizada' },
          401: { description: 'Contraseña actual incorrecta' },
        },
      },
    },
    '/api/proveedores': {
      get: {
        tags: ['Proveedores'],
        summary: 'Listar proveedores',
        parameters: [
          { name: 'municipio', in: 'query', schema: { type: 'string' } },
          { name: 'giro', in: 'query', schema: { type: 'string' } },
          {
            name: 'q',
            in: 'query',
            schema: { type: 'string' },
            description: 'Búsqueda por nombre/contacto/descripción',
          },
          {
            name: 'sort',
            in: 'query',
            schema: { type: 'string', enum: ['nombre', '-nombre', 'recientes', 'antiguos'] },
          },
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', minimum: 1, maximum: 50, default: 12 },
          },
        ],
        responses: { 200: { description: 'Listado paginado' } },
      },
      post: {
        tags: ['Proveedores'],
        summary: 'Crear proveedor',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ProveedorInput' } },
          },
        },
        responses: {
          201: { description: 'Proveedor creado' },
          400: { description: 'Validación' },
          401: { description: 'No autenticado' },
          409: { description: 'Duplicado' },
        },
      },
    },
    '/api/proveedores/mios': {
      get: {
        tags: ['Proveedores'],
        summary: 'Listar proveedores del usuario autenticado',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'municipio', in: 'query', schema: { type: 'string' } },
          { name: 'giro', in: 'query', schema: { type: 'string' } },
          { name: 'q', in: 'query', schema: { type: 'string' } },
          {
            name: 'sort',
            in: 'query',
            schema: { type: 'string', enum: ['nombre', '-nombre', 'recientes', 'antiguos'] },
          },
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', minimum: 1, maximum: 50, default: 12 },
          },
        ],
        responses: {
          200: { description: 'Listado paginado' },
          401: { description: 'No autenticado' },
        },
      },
    },
    '/api/proveedores/{id}': {
      get: {
        tags: ['Proveedores'],
        summary: 'Obtener proveedor por id',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Proveedor' }, 404: { description: 'No encontrado' } },
      },
      put: {
        tags: ['Proveedores'],
        summary: 'Actualizar proveedor (autor o admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ProveedorInput' } },
          },
        },
        responses: {
          200: { description: 'Proveedor actualizado' },
          403: { description: 'Sin permiso' },
          404: { description: 'No encontrado' },
        },
      },
      delete: {
        tags: ['Proveedores'],
        summary: 'Eliminar proveedor (solo admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Proveedor eliminado' },
          403: { description: 'Solo admin' },
          404: { description: 'No encontrado' },
        },
      },
    },
  },
};
