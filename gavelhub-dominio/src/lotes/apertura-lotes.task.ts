import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';

// Abre a ofertas los lotes publicados cuando llega su hora de apertura
@Injectable()
export class AperturaLotesTask {
  private readonly logger = new Logger(AperturaLotesTask.name);

  constructor(private readonly prisma: PrismaService) {}

  // Se ejecuta solo cada 10 segundos
  @Cron(CronExpression.EVERY_10_SECONDS)
  async abrirLotesProgramados() {
    const ahora = new Date();
    const { count } = await this.prisma.lote.updateMany({
      where: {
        estado: 'PUBLICADO',
        fechaHoraApertura: { lte: ahora },
        fechaHoraCierre: { gt: ahora },
      },
      data: { estado: 'ABIERTO' },
    });
    if (count > 0) {
      this.logger.log(`${count} lote(s) abiertos a ofertas.`);
    }
  }
}
