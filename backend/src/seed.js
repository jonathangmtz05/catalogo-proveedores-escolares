import bcrypt from 'bcryptjs';

import { connectDB, disconnectDB } from './config/db.js';
import { validarEntornoSeed } from './config/seedGuard.js';
import Proveedor from './models/Proveedor.js';
import User from './models/User.js';

const BCRYPT_ROUNDS = 12;

const USUARIOS = [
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

const PROVEEDORES = [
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

async function sembrarUsuarios() {
  console.log('\nUsuarios:');

  for (const datos of USUARIOS) {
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

async function sembrarProveedores() {
  console.log('\nProveedores:');

  const admin = await User.findOne({ rol: 'admin' });

  for (const datos of PROVEEDORES) {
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

async function main() {
  validarEntornoSeed({
    adminPassword: USUARIOS[0].password,
    userPassword: USUARIOS[1].password,
  });

  console.log('Sembrando datos de demostración...');

  await connectDB();

  await sembrarUsuarios();
  await sembrarProveedores();

  const totalProveedores = await Proveedor.countDocuments();
  const totalUsuarios = await User.countDocuments();

  console.log('\nResumen:');
  console.log(`  Proveedores en la base: ${totalProveedores}`);
  console.log(`  Usuarios en la base: ${totalUsuarios}`);
  console.log('\nCredenciales de demostración:');
  for (const usuario of USUARIOS) {
    console.log(`  ${usuario.rol.padEnd(8)} ${usuario.email} / ${usuario.password}`);
  }
  console.log('\nCambia estas contraseñas antes de publicar el proyecto.\n');
}

main()
  .catch((error) => {
    console.error('\nError al sembrar datos:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
