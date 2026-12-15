import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { pathToFileURL } from 'node:url';

import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { validarEntornoSeed } from './config/seedGuard.js';
import Proveedor from './models/Proveedor.js';
import User from './models/User.js';

const BCRYPT_ROUNDS = 12;

export const USUARIOS_BASE = [
  {
    nombre: 'Administrador La Laguna',
    email: process.env.SEED_ADMIN_EMAIL ?? 'admin@lalaguna.mx',
    password: process.env.SEED_ADMIN_PASSWORD ?? 'Admin12345',
    rol: 'admin',
  },
  {
    nombre: 'Usuario La Laguna',
    email: process.env.SEED_USER_EMAIL ?? 'usuario@lalaguna.mx',
    password: process.env.SEED_USER_PASSWORD ?? 'Usuario12345',
    rol: 'usuario',
  },
];

export const PROVEEDORES_DEMO = [
  {
    nombreEmpresa: 'Papelería La Laguna',
    giro: 'Papelería',
    municipio: 'Torreón',
    nombreContacto: 'Ana Torres',
    telefono: '8711234567',
    emailContacto: 'ana@papelerialalaguna.mx',
    direccion: 'Av. Juárez 123, Centro',
    descripcion: 'Material didáctico, libros y artículos de oficina con facturación.',
  },
  {
    nombreEmpresa: 'Uniformes del Norte',
    giro: 'Uniformes',
    municipio: 'Gómez Palacio',
    nombreContacto: 'Luis Ramírez',
    telefono: '8719876543',
    emailContacto: 'ventas@uniformesdelnorte.mx',
    direccion: 'Calle Hidalgo 456, Zona Centro',
    descripcion: 'Uniformes, calzado y ropa deportiva escolar con entrega local.',
  },
  {
    nombreEmpresa: 'Mobiliario Escolar Lerdo',
    giro: 'Mobiliario',
    municipio: 'Lerdo',
    nombreContacto: 'María González',
    telefono: '8715554433',
    emailContacto: 'contacto@mobiliarioescolar.mx',
    direccion: 'Av. Francisco Sarabia 789',
    descripcion: 'Pupitres, sillas y escritorios con entrega e instalación.',
  },
  {
    nombreEmpresa: 'TecnoAula Computación',
    giro: 'Equipo de Cómputo',
    municipio: 'Torreón',
    nombreContacto: 'Jorge Salas',
    telefono: '8712223344',
    emailContacto: 'ventas@tecnoaula.mx',
    direccion: 'Blvd. Independencia 2100, Local 4',
    descripcion: 'Computadoras, proyectores, impresoras y soporte técnico.',
  },
  {
    nombreEmpresa: 'Cafetería El Recreo',
    giro: 'Cafetería',
    municipio: 'Gómez Palacio',
    nombreContacto: 'Patricia Núñez',
    telefono: '8713334455',
    emailContacto: 'pedidos@cafeteriarecreo.mx',
    direccion: 'Calle Morelos 88, Centro',
    descripcion: 'Alimentos, bebidas y proveeduría para cooperativas escolares.',
  },
  {
    nombreEmpresa: 'Servicios Integrales Laguna',
    giro: 'Mantenimiento',
    municipio: 'Torreón',
    nombreContacto: 'Raúl Méndez',
    telefono: '8714445566',
    emailContacto: 'contacto@servicioslaguna.mx',
    direccion: 'Calle Comonfort 145, Col. Centro',
    descripcion: 'Limpieza, jardinería, plomería y reparaciones generales.',
  },
  {
    nombreEmpresa: 'Libros y Cuadernos del Nazas',
    giro: 'Papelería',
    municipio: 'Lerdo',
    nombreContacto: 'Sofía Herrera',
    telefono: '8716667788',
    emailContacto: 'ventas@librosdelnazas.mx',
    direccion: 'Calle Juárez 32, Centro',
    descripcion: 'Libros de texto, cuadernos y material didáctico.',
  },
  {
    nombreEmpresa: 'Deportivos Campeón',
    giro: 'Uniformes',
    municipio: 'Torreón',
    nombreContacto: 'Diego Vázquez',
    telefono: '8717778899',
    emailContacto: 'ventas@deportivoscampeon.mx',
    direccion: 'Av. Ocampo 615, Local 2',
    descripcion: 'Uniformes deportivos, tenis y accesorios escolares.',
  },
  {
    nombreEmpresa: 'Sillas y Escritorios GP',
    giro: 'Mobiliario',
    municipio: 'Gómez Palacio',
    nombreContacto: 'Elena Ríos',
    telefono: '8718889900',
    emailContacto: 'contacto@sillasyescritoriosgp.mx',
    direccion: 'Carr. Torreón-Gómez Palacio Km 5',
    descripcion: 'Mobiliario escolar, archivadores y estanterías.',
  },
  {
    nombreEmpresa: 'Cooperativa NutriEscolar',
    giro: 'Cafetería',
    municipio: 'Lerdo',
    nombreContacto: 'Miguel Ángel Luna',
    telefono: '8719990011',
    emailContacto: 'pedidos@nutriescolar.mx',
    direccion: 'Calle Allende 210, Centro',
    descripcion: 'Comidas saludables, frutas y bebidas para cooperativas.',
  },
];

function opcionesDesdeArgs(argv = process.argv.slice(2)) {
  const quiereBase = argv.includes('--base');
  const quiereDemo = argv.includes('--demo');
  const quiereReset = argv.includes('--reset');
  const ninguno = !quiereBase && !quiereDemo && !quiereReset;

  return {
    base: true, // idempotente y la demo depende de usuarios base
    demo: quiereDemo || ninguno || quiereReset,
    reset: quiereReset,
    soloBase: quiereBase && !quiereDemo && !quiereReset,
  };
}

export async function sembrarUsuarios() {
  console.log('\nUsuarios:');

  for (const datos of USUARIOS_BASE) {
    const existente = await User.findOne({ email: datos.email });

    if (existente) {
      if (existente.rol !== datos.rol) {
        existente.rol = datos.rol;
        await existente.save();
        console.log(`  ~ Rol actualizado a "${datos.rol}": ${datos.email}`);
      } else {
        console.log(`  = Ya existe: ${datos.email} (${datos.rol})`);
      }
      continue;
    }

    const passwordHash = await bcrypt.hash(datos.password, BCRYPT_ROUNDS);
    await User.create({ ...datos, password: passwordHash });
    console.log(`  + Creado: ${datos.email} (${datos.rol})`);
  }
}

export async function sembrarProveedoresDemo() {
  console.log('\nProveedores (demo):');

  const admin = await User.findOne({ rol: 'admin' });

  for (const datos of PROVEEDORES_DEMO) {
    const existente = await Proveedor.findOne({ nombreEmpresa: datos.nombreEmpresa });

    if (existente) {
      if (!existente.creadoPor && admin) {
        existente.creadoPor = admin._id;
        await existente.save();
        console.log(`  ~ Autor asignado: ${datos.nombreEmpresa}`);
      } else {
        console.log(`  = Ya existe: ${datos.nombreEmpresa}`);
      }
      continue;
    }

    await Proveedor.create({ ...datos, creadoPor: admin?._id, actualizadoPor: admin?._id });
    console.log(`  + Creado: ${datos.nombreEmpresa} (${datos.municipio})`);
  }
}

export async function limpiarDatosDemo() {
  const empresas = PROVEEDORES_DEMO.map((proveedor) => proveedor.nombreEmpresa);
  const resultado = await Proveedor.deleteMany({ nombreEmpresa: { $in: empresas } });
  console.log(`\nProveedores demo eliminados: ${resultado.deletedCount}`);
}

export async function ejecutarSeed(argv = process.argv.slice(2)) {
  const opciones = opcionesDesdeArgs(argv);

  validarEntornoSeed({
    adminPassword: USUARIOS_BASE[0].password,
    userPassword: USUARIOS_BASE[1].password,
  });

  const modo = opciones.soloBase ? 'base' : opciones.reset ? 'reset + demo' : 'base + demo';
  console.log(`Sembrando datos (${modo})...`);
  console.log(`[seed] Entorno: ${env.nodeEnv}`);

  await connectDB();

  if (opciones.reset) {
    await limpiarDatosDemo();
  }

  if (opciones.base) {
    await sembrarUsuarios();
  }

  if (opciones.demo) {
    await sembrarProveedoresDemo();
  }

  const totalProveedores = await Proveedor.countDocuments();
  const totalUsuarios = await User.countDocuments();

  console.log('\nResumen:');
  console.log(`  Proveedores en la base: ${totalProveedores}`);
  console.log(`  Usuarios en la base: ${totalUsuarios}`);
  console.log('\nCredenciales de demostración:');
  for (const usuario of USUARIOS_BASE) {
    console.log(`  ${usuario.rol.padEnd(8)} ${usuario.email} / ${usuario.password}`);
  }
  console.log('\nCambia estas contraseñas antes de publicar el proyecto.\n');
}

const ejecutadoDirectamente =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (ejecutadoDirectamente) {
  ejecutarSeed()
    .catch((error) => {
      console.error('\nError al sembrar datos:', error.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await disconnectDB();
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    });
}
