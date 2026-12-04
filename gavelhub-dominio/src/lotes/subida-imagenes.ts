import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { join } from 'path';

export const CARPETA_IMAGENES_LOTES = join(process.cwd(), 'uploads', 'lotes');
mkdirSync(CARPETA_IMAGENES_LOTES, { recursive: true });

const EXTENSION_POR_TIPO: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export const PESO_MAXIMO_IMAGEN = 5 * 1024 * 1024;

export interface ArchivoSubido {
  filename: string;
  mimetype: string;
  size: number;
}

export const opcionesSubidaImagen: MulterOptions = {
  storage: diskStorage({
    destination: CARPETA_IMAGENES_LOTES,
    filename: (_req, archivo, cb) => {
      cb(null, `${randomUUID()}${EXTENSION_POR_TIPO[archivo.mimetype]}`);
    },
  }),
  limits: { fileSize: PESO_MAXIMO_IMAGEN, files: 1 },
  fileFilter: (_req, archivo, cb) => {
    if (EXTENSION_POR_TIPO[archivo.mimetype]) {
      cb(null, true);
    } else {
      cb(new BadRequestException('Solo se aceptan imágenes JPG, PNG o WEBP.'), false);
    }
  },
};
