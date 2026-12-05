import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  BadRequestException,
  Get,
  Param,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { extname, join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Response } from 'express';
import * as fs from 'fs';

@Controller('upload')
export class UploadController {
  // ── POST /api/upload/produk — upload gambar produk (admin only) ───────────
  @UseGuards(JwtAuthGuard)
  @Post('produk')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const dir = join(process.cwd(), 'uploads', 'produk');
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
          cb(null, dir);
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          const name = `${uuidv4()}${ext}`;
          cb(null, name);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // max 5 MB
      fileFilter: (_req, file, cb) => {
        const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
        const ext = extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Format file tidak didukung. Gunakan JPG, PNG, atau WEBP'), false);
        }
      },
    }),
  )
  uploadProduk(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('File tidak ditemukan');

    // Return URL path yang bisa diakses frontend
    const url = `/api/upload/file/produk/${file.filename}`;
    return { url, filename: file.filename, size: file.size };
  }

  // ── GET /api/upload/file/produk/:filename — serve static image ────────────
  @Get('file/produk/:filename')
  serveFile(@Param('filename') filename: string, @Res() res: Response) {
    const filePath = join(process.cwd(), 'uploads', 'produk', filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File tidak ditemukan' });
    }
    return res.sendFile(filePath);
  }

  // ── POST /api/upload/banner — upload gambar banner (admin only) ───────────
  @UseGuards(JwtAuthGuard)
  @Post('banner')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const dir = join(process.cwd(), 'uploads', 'banner');
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
          cb(null, dir);
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          const name = `${uuidv4()}${ext}`;
          cb(null, name);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // max 5 MB
      fileFilter: (_req, file, cb) => {
        const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
        const ext = extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Format file tidak didukung. Gunakan JPG, PNG, atau WEBP'), false);
        }
      },
    }),
  )
  uploadBanner(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('File tidak ditemukan');
    const url = `/api/upload/file/banner/${file.filename}`;
    return { url, filename: file.filename, size: file.size };
  }

  // ── GET /api/upload/file/banner/:filename — serve static banner image ─────
  @Get('file/banner/:filename')
  serveBannerFile(@Param('filename') filename: string, @Res() res: Response) {
    const filePath = join(process.cwd(), 'uploads', 'banner', filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File tidak ditemukan' });
    }
    return res.sendFile(filePath);
  }

  // ── POST /api/upload/rangkaian — upload foto bukti rangkaian bunga staf ───
  @UseGuards(JwtAuthGuard)
  @Post('rangkaian')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const dir = join(process.cwd(), 'uploads', 'rangkaian');
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
          cb(null, dir);
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          const name = `${uuidv4()}${ext}`;
          cb(null, name);
        },
      }),
      limits: { fileSize: 10 * 1024 * 1024 }, // max 10 MB
      fileFilter: (_req, file, cb) => {
        const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
        const ext = extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Format file tidak didukung. Gunakan JPG, PNG, atau WEBP'), false);
        }
      },
    }),
  )
  uploadRangkaian(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('File tidak ditemukan');
    const url = `/api/upload/file/rangkaian/${file.filename}`;
    return { url, filename: file.filename, size: file.size };
  }

  // ── GET /api/upload/file/rangkaian/:filename — serve foto rangkaian ───────
  @Get('file/rangkaian/:filename')
  serveRangkaianFile(@Param('filename') filename: string, @Res() res: Response) {
    const filePath = join(process.cwd(), 'uploads', 'rangkaian', filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File tidak ditemukan' });
    }
    return res.sendFile(filePath);
  }
}

