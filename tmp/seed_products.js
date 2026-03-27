import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

import Producto from '../api/models/Producto.js';

const MONGODB_URI = process.env.MONGODB_URI;

const categorias = ['Gaseosas', 'Snacks', 'Almacén', 'Galletitas', 'Golosinas', 'Bebidas'];
const nombres = ['Coca Cola 1.5L', 'Papas Lays', 'Alfajor Jorgito', 'Agua Villavicencio', 'Oreo Duopack', 'Pepitos', 'Sprite 2L', 'Fanta 500ml', 'Chupetín Pico Dulce', 'Caramelos Sugus', 'Yerba Playadito 1kg', 'Azúcar Ledesma', 'Aceite Natura', 'Fideos Lucchetti', 'Arroz Gallo Gold'];

const imagenes = [
    'https://images.unsplash.com/photo-1550345332-09e0ca986a74?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1622484210630-f919d702bc92?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1585155770447-2f66e2a397b5?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1563225342-97217036a75f?w=200&h=200&fit=crop'
];

async function seed() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Conectado a MongoDB para seeding con imágenes...');

        const lastProd = await Producto.findOne().sort({ codigoInterno: -1 });
        let nextId = lastProd && lastProd.codigoInterno ? lastProd.codigoInterno + 1 : 1;

        const productos = [];
        for (let i = 0; i < 20; i++) {
            const nombreBase = nombres[Math.floor(Math.random() * nombres.length)];
            const variant = Math.floor(Math.random() * 1000);
            productos.push({
                nombre: `${nombreBase} Visivo #${variant}`,
                precio: Math.floor(Math.random() * 4500) + 100,
                stock: Math.floor(Math.random() * 100) + 10,
                codigo: (Math.floor(Math.random() * 9000000000000) + 1000000000000).toString(),
                codigoInterno: nextId++,
                categoria: categorias[Math.floor(Math.random() * categorias.length)],
                precioCosto: Math.floor(Math.random() * 2000) + 50,
                imagenUrl: imagenes[Math.floor(Math.random() * imagenes.length)],
                stockMinimo: 5
            });
        }

        await Producto.insertMany(productos);
        console.log(`¡Éxito! Se han agregado ${productos.length} productos aleatorios.`);
        
        process.exit(0);
    } catch (err) {
        console.error('Error en seeding:', err);
        process.exit(1);
    }
}

seed();
