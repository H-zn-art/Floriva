import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AktivitasService } from '../aktivitas/aktivitas.service';
import { CreateProdukDto, UpdateProdukDto } from './dto/produk.dto';

@Injectable()
export class ProdukService {
  constructor(
    private prisma: PrismaService,
    private aktivitas: AktivitasService,
  ) {}

  // ── Public: ambil semua produk aktif ──────────────────────────────────────
  async findAllPublic(query: { kategori?: string; search?: string; featured?: string }) {
    const where: any = { aktif: true };

    if (query.kategori) {
      where.kategori = { slug: query.kategori };
    }

    if (query.search) {
      where.nama = { contains: query.search };
    }

    if (query.featured === 'true') {
      where.featured = true;
    }

    return this.prisma.produk.findMany({
      where,
      include: {
        kategori: { select: { id: true, nama: true, slug: true } },
        produkAcara: { include: { acara: { select: { id: true, nama: true, slug: true, icon: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ── Public: detail produk by slug ─────────────────────────────────────────
  async findOneBySlug(slug: string) {
    const produk = await this.prisma.produk.findFirst({
      where: { slug, aktif: true },
      include: {
        kategori: true,
        produkAcara: { include: { acara: { select: { id: true, nama: true, slug: true, icon: true } } } },
      },
    });

    if (!produk) throw new NotFoundException('Produk tidak ditemukan');
    return produk;
  }

  // ── Admin: semua produk (termasuk nonaktif) ───────────────────────────────
  async findAll(query: { kategoriId?: string; search?: string; aktif?: string }) {
    const where: any = {};

    if (query.kategoriId) where.kategoriId = query.kategoriId;
    if (query.search) where.nama = { contains: query.search };
    if (query.aktif !== undefined) where.aktif = query.aktif === 'true';

    return this.prisma.produk.findMany({
      where,
      include: {
        kategori: { select: { id: true, nama: true } },
        produkAcara: { include: { acara: { select: { id: true, nama: true, slug: true, icon: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const produk = await this.prisma.produk.findUnique({
      where: { id },
      include: {
        kategori: true,
        stokLog: { take: 10, orderBy: { createdAt: 'desc' } },
        produkAcara: { include: { acara: { select: { id: true, nama: true, slug: true, icon: true } } } },
      },
    });
    if (!produk) throw new NotFoundException('Produk tidak ditemukan');
    return produk;
  }

  async create(dto: CreateProdukDto) {
    const existing = await this.prisma.produk.findUnique({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException('Slug sudah digunakan');

    const produk = await this.prisma.produk.create({
      data: {
        nama: dto.nama,
        slug: dto.slug,
        deskripsi: dto.deskripsi,
        harga: dto.harga,
        hargaCoret: dto.hargaCoret && dto.hargaCoret > 0 ? dto.hargaCoret : null,
        stok: dto.stok ?? 0,
        gambar: dto.gambar,
        kategoriId: dto.kategoriId,
        aktif: dto.aktif ?? true,
        featured: dto.featured ?? false,
      },
      include: {
        kategori: { select: { id: true, nama: true } },
        produkAcara: { include: { acara: { select: { id: true, nama: true, slug: true, icon: true } } } },
      },
    });

    // Tambah relasi acara jika ada
    if (dto.acaraIds && dto.acaraIds.length > 0) {
      await this.prisma.produkAcara.createMany({
        data: dto.acaraIds.map((acaraId) => ({ produkId: produk.id, acaraId })),
        skipDuplicates: true,
      });
      // Kembalikan dengan relasi acara terbaru
      return this.findOne(produk.id);
    }

    return produk;
  }

  async update(id: string, dto: UpdateProdukDto) {
    await this.findOne(id);
    await this.prisma.produk.update({
      where: { id },
      data: {
        ...(dto.nama !== undefined && { nama: dto.nama }),
        ...(dto.deskripsi !== undefined && { deskripsi: dto.deskripsi }),
        ...(dto.harga !== undefined && { harga: dto.harga }),
        ...(dto.hargaCoret !== undefined && {
          hargaCoret: dto.hargaCoret && dto.hargaCoret > 0 ? dto.hargaCoret : null,
        }),
        ...(dto.stok !== undefined && { stok: dto.stok }),
        ...(dto.gambar !== undefined && { gambar: dto.gambar }),
        ...(dto.kategoriId !== undefined && { kategoriId: dto.kategoriId }),
        ...(dto.aktif !== undefined && { aktif: dto.aktif }),
        ...(dto.featured !== undefined && { featured: dto.featured }),
      },
    });

    // Sinkronkan relasi acara jika acaraIds dikirim
    if (dto.acaraIds !== undefined) {
      // Hapus semua relasi lama lalu buat ulang
      await this.prisma.produkAcara.deleteMany({ where: { produkId: id } });
      if (dto.acaraIds.length > 0) {
        await this.prisma.produkAcara.createMany({
          data: dto.acaraIds.map((acaraId) => ({ produkId: id, acaraId })),
          skipDuplicates: true,
        });
      }
    }

    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);

    // Bersihkan relasi terkait dan hapus permanen dari database
    await this.prisma.$transaction([
      this.prisma.itemPesanan.deleteMany({ where: { produkId: id } }),
      this.prisma.produkAcara.deleteMany({ where: { produkId: id } }),
      this.prisma.stokLog.deleteMany({ where: { produkId: id } }),
      this.prisma.produk.delete({ where: { id } }),
    ]);

    return { message: 'Produk berhasil dihapus permanen' };
  }

  async updateStok(id: string, perubahan: number, keterangan?: string, userId?: string) {
    const produk = await this.findOne(id);
    const stokLama = produk.stok;
    const stokBaru = stokLama + perubahan;

    const [updatedProduk] = await this.prisma.$transaction([
      this.prisma.produk.update({ where: { id }, data: { stok: stokBaru } }),
      this.prisma.stokLog.create({ data: { produkId: id, perubahan, keterangan } }),
    ]);

    // Log aktivitas perubahan stok
    if (userId) {
      this.aktivitas.catat({
        userId,
        aksi: 'UBAH_STOK',
        detail: JSON.stringify({
          produkId: id,
          namaProduk: produk.nama,
          stokLama,
          stokBaru,
          perubahan,
          keterangan: keterangan || null,
        }),
      }).catch(() => {});
    }

    return updatedProduk;
  }
}

