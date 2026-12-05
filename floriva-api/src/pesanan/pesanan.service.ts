import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePesananDto, UpdateStatusPesananDto, LaporKendalaDto } from './dto/pesanan.dto';
import { StatusPesanan, StatusPembayaran } from '@prisma/client';
import { AktivitasService } from '../aktivitas/aktivitas.service';

@Injectable()
export class PesananService {
  constructor(
    private prisma: PrismaService,
    private aktivitasService: AktivitasService,
  ) {}

  private generateNomorPesanan(): string {
    const date = new Date();
    const y = date.getFullYear().toString().slice(-2);
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `FLV-${y}${m}${d}-${rand}`;
  }

  // ── Admin: semua pesanan ──────────────────────────────────────────────────
  async findAll(query: { status?: StatusPesanan; search?: string; stafId?: string }) {
    const where: any = {};
    if (query.status) where.statusPesanan = query.status;
    if (query.stafId) where.assignedStafId = query.stafId;
    if (query.search) {
      where.OR = [
        { nomorPesanan: { contains: query.search } },
        { namaPelanggan: { contains: query.search } },
        { telepon: { contains: query.search } },
      ];
    }

    return this.prisma.pesanan.findMany({
      where,
      include: {
        itemPesanan: { include: { produk: { select: { nama: true, gambar: true } } } },
        pembayaran: true,
        staf: { select: { id: true, nama: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const pesanan = await this.prisma.pesanan.findUnique({
      where: { id },
      include: {
        itemPesanan: { include: { produk: { select: { id: true, nama: true, gambar: true } } } },
        pembayaran: true,
        pengiriman: true,
        fotoRangkaian: { include: { staf: { select: { id: true, nama: true } } } },
        kendala: true,
        staf: { select: { id: true, nama: true, telepon: true } },
        riwayatStatus: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan');
    return pesanan;
  }

  // ── Staf: pesanan yang ditugaskan ─────────────────────────────────────────
  async findByStaf(stafId: string, query: { status?: StatusPesanan }) {
    if (!stafId) return [];
    const where: any = { assignedStafId: stafId };
    if (query.status) where.statusPesanan = query.status;

    return this.prisma.pesanan.findMany({
      where,
      include: {
        itemPesanan: true,
        pembayaran: { select: { status: true } },
        fotoRangkaian: { select: { id: true } },
      },
      orderBy: { tanggalPesan: 'desc' },
    });
  }

  // ── Cari pesanan by nomor pesanan (Public Lacak) ──────────────────────────
  async findByNomorPesanan(nomorPesanan: string) {
    const pesanan = await this.prisma.pesanan.findUnique({
      where: { nomorPesanan },
      include: {
        itemPesanan: true,
        pembayaran: true,
        pengiriman: true,
        fotoRangkaian: true,
      },
    });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan');
    return pesanan;
  }

  // ── Buat pesanan baru ─────────────────────────────────────────────────────
  async create(dto: CreatePesananDto, userId?: string) {
    const totalHarga = dto.items.reduce((sum, item) => sum + item.harga * item.jumlah, 0);
    const nomorPesanan = this.generateNomorPesanan();

    // Pastikan produkId valid di database (jika dummy atau tidak ada, sambungkan ke produk pertama)
    const validItems = [...dto.items];
    for (const item of validItems) {
      const exists = await this.prisma.produk.findUnique({ where: { id: item.produkId } });
      if (!exists) {
        const firstProd = await this.prisma.produk.findFirst();
        if (firstProd) {
          item.produkId = firstProd.id;
        }
      }
    }

    // Validasi & hitung diskon voucher jika ada
    let diskon = 0;
    let promoId: string | null = null;
    if (dto.kodeVoucher) {
      const promo = await this.prisma.promosi.findUnique({
        where: { kodeVoucher: dto.kodeVoucher.toUpperCase().trim() },
      });
      if (promo && promo.aktif) {
        const now = new Date();
        const masaBerlaku = now >= promo.tanggalMulai && now <= promo.tanggalSelesai;
        const belumMaksimal = promo.batasPenggunaan === null || promo.totalDigunakan < promo.batasPenggunaan;
        const cukupBelanja = totalHarga >= promo.minPembelian;

        if (masaBerlaku && belumMaksimal && cukupBelanja) {
          if (promo.tipe === 'PERSEN') {
            diskon = Math.floor((totalHarga * promo.nilai) / 100);
            if (promo.maxDiskon !== null && diskon > promo.maxDiskon) diskon = promo.maxDiskon;
          } else {
            diskon = promo.nilai;
          }
          promoId = promo.id;
        }
      }
      // Jika dto.diskon tersedia dari frontend dan lebih tinggi (misalnya sudah dihitung frontend), pakai dto.diskon
      if (dto.diskon && dto.diskon > diskon) diskon = dto.diskon;
    } else if (dto.diskon) {
      diskon = dto.diskon;
    }

    const totalSetelahDiskon = Math.max(0, totalHarga - diskon);

    // Gabungkan info voucher ke dalam catatan
    const catatanParts: string[] = [];
    if (dto.catatan) catatanParts.push(dto.catatan);
    if (diskon > 0 && dto.kodeVoucher) {
      catatanParts.push(`[Voucher: ${dto.kodeVoucher.toUpperCase().trim()} | Diskon: Rp ${diskon.toLocaleString('id-ID')}]`);
    }
    const catatanFinal = catatanParts.join(' | ') || undefined;

    const pesanan = await this.prisma.pesanan.create({
      data: {
        nomorPesanan,
        namaPelanggan: dto.namaPelanggan,
        telepon: dto.telepon,
        alamatPengiriman: dto.alamatPengiriman,
        catatan: catatanFinal,
        totalHarga: totalSetelahDiskon,
        diskon,
        kodeVoucher: dto.kodeVoucher?.toUpperCase().trim() || null,
        tanggalKirim: dto.tanggalKirim ? new Date(dto.tanggalKirim) : null,
        assignedStafId: dto.assignedStafId || null,
        itemPesanan: {
          create: validItems.map((item) => ({
            produkId: item.produkId,
            namaProduk: item.namaProduk,
            harga: item.harga,
            jumlah: item.jumlah,
            subtotal: item.harga * item.jumlah,
          })),
        },
        pembayaran: {
          create: {
            jumlahTotal: totalSetelahDiskon,
            status: 'BELUM_BAYAR',
          },
        },
      },
      include: { itemPesanan: true, pembayaran: true },
    });

    // Increment totalDigunakan pada promo jika voucher valid dipakai
    if (promoId) {
      await this.prisma.promosi.update({
        where: { id: promoId },
        data: { totalDigunakan: { increment: 1 } },
      });
    }

    if (userId) {
      await this.aktivitasService.catat({
        userId,
        aksi: 'PESANAN_DIBUAT',
        detail: `Pesanan baru ${nomorPesanan} untuk ${dto.namaPelanggan} dicatat ke sistem${diskon > 0 ? ` (diskon Rp ${diskon.toLocaleString('id-ID')} dari voucher ${dto.kodeVoucher})` : ''}`,
      });
    } else {
      // Pesanan dari publik (tanpa login) — catat menggunakan admin pertama sebagai pelaku
      const admin = await this.prisma.user.findFirst({ where: { role: 'ADMIN' }, select: { id: true } });
      if (admin) {
        await this.aktivitasService.catat({
          userId: admin.id,
          aksi: 'PESANAN_DIBUAT',
          detail: `Pesanan baru ${nomorPesanan} untuk ${dto.namaPelanggan} dicatat ke sistem (order publik)${diskon > 0 ? ` dengan diskon Rp ${diskon.toLocaleString('id-ID')} (voucher ${dto.kodeVoucher})` : ''}`,
        });
      }
    }

    return pesanan;
  }

  // ── Update status pesanan ─────────────────────────────────────────────────
  private normalizeStatusPesanan(status: string): StatusPesanan {
    // Normalisasi status dari berbagai sebutan frontend ke enum Prisma yang valid
    const statusMap: Record<string, StatusPesanan> = {
      MENUNGGU_KONFIRMASI: StatusPesanan.MENUNGGU_KONFIRMASI,
      MENUNGGU_PEMBAYARAN: StatusPesanan.MENUNGGU_PEMBAYARAN,
      PEMBAYARAN_DIVERIFIKASI: StatusPesanan.DIKONFIRMASI,
      DIKONFIRMASI: StatusPesanan.DIKONFIRMASI,
      DIPROSES: StatusPesanan.SEDANG_DIPROSES,
      SEDANG_DIRANGKAI: StatusPesanan.SEDANG_DIPROSES,
      SEDANG_DIPROSES: StatusPesanan.SEDANG_DIPROSES,
      MENUNGGU_PENGIRIMAN: StatusPesanan.SIAP_DIKIRIM,
      SIAP_DIKIRIM: StatusPesanan.SIAP_DIKIRIM,
      DALAM_PENGIRIMAN: StatusPesanan.DALAM_PENGIRIMAN,
      SELESAI: StatusPesanan.SELESAI,
      DIBATALKAN: StatusPesanan.DIBATALKAN,
      DITOLAK: StatusPesanan.DIBATALKAN,
    };

    return statusMap[status] || StatusPesanan.DIKONFIRMASI;
  }

  /**
   * Pembaruan status khusus Staf Florist: hanya untuk pesanan yang ditugaskan
   * kepadanya dan dibatasi hingga tahap SEDANG_DIPROSES -> SIAP_DIKIRIM.
   */
  async updateStatusByStaf(
    id: string,
    dto: UpdateStatusPesananDto,
    userId?: string,
  ) {
    const existing = await this.findOne(id);

    if (!userId || existing.assignedStafId !== userId) {
      throw new ForbiddenException(
        'Anda tidak ditugaskan untuk memperbarui status pesanan ini.',
      );
    }

    const stafWorkingStatuses: StatusPesanan[] = [
      StatusPesanan.DIKONFIRMASI,
      StatusPesanan.SEDANG_DIPROSES,
      StatusPesanan.SIAP_DIKIRIM,
    ];
    if (!stafWorkingStatuses.includes(existing.statusPesanan)) {
      throw new BadRequestException(
        'Pesanan ini belum diverifikasi Admin atau sudah masuk tahap pengiriman/selesai.',
      );
    }

    const targetStatus = this.normalizeStatusPesanan(dto.statusPesanan);
    if (
      targetStatus !== StatusPesanan.SEDANG_DIPROSES &&
      targetStatus !== StatusPesanan.SIAP_DIKIRIM
    ) {
      throw new ForbiddenException(
        'Staf hanya dapat memperbarui status hingga Siap Dikirim. Pengiriman dan penyelesaian pesanan ditangani oleh Admin.',
      );
    }

    if (
      existing.statusPesanan === StatusPesanan.SIAP_DIKIRIM &&
      targetStatus === StatusPesanan.SIAP_DIKIRIM
    ) {
      return existing;
    }

    if (
      existing.statusPesanan === StatusPesanan.SIAP_DIKIRIM &&
      targetStatus === StatusPesanan.SEDANG_DIPROSES
    ) {
      throw new BadRequestException(
        'Pesanan yang sudah siap dikirim tidak dapat dikembalikan ke tahap dirangkai oleh Staf.',
      );
    }

    return this.updateStatus(
      id,
      { ...dto, statusPesanan: targetStatus },
      userId,
    );
  }

  async updateStatus(id: string, dto: UpdateStatusPesananDto, userId?: string) {
    const existing = await this.findOne(id);
    const targetStatus = this.normalizeStatusPesanan(dto.statusPesanan);

    // ── Validasi: alasan wajib saat pembatalan (FR-08) ───────────────────────
    if (targetStatus === StatusPesanan.DIBATALKAN && !dto.catatan?.trim()) {
      throw new BadRequestException('Alasan pembatalan wajib diisi.');
    }

    // Sinkronkan ke tabel pembayaran jika status pesanan dikonfirmasi / diproses / siap kirim
    if (
      targetStatus === StatusPesanan.DIKONFIRMASI ||
      targetStatus === StatusPesanan.SEDANG_DIPROSES ||
      targetStatus === StatusPesanan.SIAP_DIKIRIM ||
      dto.statusPesanan === 'PEMBAYARAN_DIVERIFIKASI'
    ) {
      const pesananItem = await this.prisma.pesanan.findUnique({ where: { id } });
      await this.prisma.pembayaran.updateMany({
        where: { pesananId: id },
        data: {
          status: StatusPembayaran.LUNAS,
          tanggalBayar: new Date(),
          ...(pesananItem ? { jumlahDibayar: pesananItem.totalHarga } : {}),
        },
      });
    } else if (targetStatus === StatusPesanan.DIBATALKAN) {
      await this.prisma.pembayaran.updateMany({
        where: { pesananId: id },
        data: { status: StatusPembayaran.BELUM_BAYAR },
      });
    }

    const dataUpdate: any = { statusPesanan: targetStatus };
    if (dto.assignedStafId !== undefined) {
      dataUpdate.assignedStafId = dto.assignedStafId ? dto.assignedStafId : null;
    }

    const updated = await this.prisma.pesanan.update({
      where: { id },
      data: dataUpdate,
    });

    // ── Tulis ke RiwayatStatusPesanan (FR-08) ────────────────────────────────
    await this.prisma.riwayatStatusPesanan.create({
      data: {
        pesananId: id,
        statusLama: existing.statusPesanan,
        statusBaru: targetStatus,
        catatan: dto.catatan || null,
        diubahOleh: userId || null,
      },
    });

    // Catat ke log aktivitas jika ada userId
    if (userId) {
      const statusLabel: Record<string, string> = {
        MENUNGGU_KONFIRMASI: 'Menunggu Konfirmasi',
        MENUNGGU_PEMBAYARAN: 'Menunggu Pembayaran',
        DIKONFIRMASI: 'Dikonfirmasi / Pembayaran Terverifikasi',
        SEDANG_DIPROSES: 'Sedang Dirangkai',
        SIAP_DIKIRIM: 'Siap Dikirim',
        DALAM_PENGIRIMAN: 'Dalam Pengiriman',
        SELESAI: 'Selesai',
        DIBATALKAN: 'Dibatalkan',
      };

      // Log perubahan status
      await this.aktivitasService.catat({
        userId,
        aksi: targetStatus === 'DIBATALKAN' ? 'PESANAN_DIBATALKAN' : 'STATUS_PESANAN_DIUBAH',
        detail: `Pesanan ${existing.nomorPesanan} (${existing.namaPelanggan}) → ${statusLabel[targetStatus] ?? targetStatus}${dto.catatan ? ` — Alasan: ${dto.catatan}` : ''}`,
      });

      // Log penugasan staf jika berubah
      if (dto.assignedStafId !== undefined && dto.assignedStafId !== existing.assignedStafId) {
        if (dto.assignedStafId) {
          await this.aktivitasService.catat({
            userId,
            aksi: 'STAF_DITUGASKAN',
            detail: `Pesanan ${existing.nomorPesanan} ditugaskan ke staf ID: ${dto.assignedStafId}`,
          });
        } else {
          await this.aktivitasService.catat({
            userId,
            aksi: 'PENUGASAN_STAF_DIBATALKAN',
            detail: `Penugasan staf pada pesanan ${existing.nomorPesanan} dihapus`,
          });
        }
      }
    }

    return updated;
  }

  // ── Laporkan kendala (oleh staf) ──────────────────────────────────────────
  async laporKendala(pesananId: string, dto: LaporKendalaDto, userId?: string) {
    const pesanan = await this.findOne(pesananId);
    const kendala = await this.prisma.kendala.create({
      data: { pesananId, deskripsi: dto.deskripsi },
    });

    if (userId) {
      await this.aktivitasService.catat({
        userId,
        aksi: 'KENDALA_DILAPORKAN',
        detail: `Kendala dilaporkan pada pesanan ${pesanan.nomorPesanan}: "${dto.deskripsi}"`,
      });
    }

    return kendala;
  }

  // ── Ambil semua kendala ───────────────────────────────────────────────────
  async getAllKendala() {
    return this.prisma.kendala.findMany({
      include: {
        pesanan: {
          select: {
            id: true,
            nomorPesanan: true,
            namaPelanggan: true,
            telepon: true,
            statusPesanan: true,
            alamatPengiriman: true,
            staf: { select: { id: true, nama: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ── Tandai kendala selesai ────────────────────────────────────────────────
  async resolveKendala(kendalaId: string) {
    return this.prisma.kendala.update({
      where: { id: kendalaId },
      data: { statusSelesai: true },
      include: {
        pesanan: {
          select: {
            id: true,
            nomorPesanan: true,
            namaPelanggan: true,
            telepon: true,
            statusPesanan: true,
            alamatPengiriman: true,
            staf: { select: { id: true, nama: true } },
          },
        },
      },
    });
  }

  // ── Statistik ringkas ─────────────────────────────────────────────────────
  async getStatistik() {
    const [total, menunggu, diproses, selesai, dibatalkan] = await Promise.all([
      this.prisma.pesanan.count(),
      this.prisma.pesanan.count({ where: { statusPesanan: 'MENUNGGU_KONFIRMASI' } }),
      this.prisma.pesanan.count({ where: { statusPesanan: 'SEDANG_DIPROSES' } }),
      this.prisma.pesanan.count({ where: { statusPesanan: 'SELESAI' } }),
      this.prisma.pesanan.count({ where: { statusPesanan: 'DIBATALKAN' } }),
    ]);

    return { total, menunggu, diproses, selesai, dibatalkan };
  }
}

