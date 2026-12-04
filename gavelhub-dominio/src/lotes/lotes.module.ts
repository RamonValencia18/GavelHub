import { forwardRef, Module } from '@nestjs/common';
import { LotesController } from './lotes.controller';
import { LotesService } from './lotes.service';
import { LOTE_REPOSITORY } from './lotes.tokens';
import { PrismaLoteRepository } from './infra/lote-prisma.repository';
import { AperturaLotesTask } from './apertura-lotes.task';
import { OfertasModule } from 'src/ofertas/ofertas.module';

@Module({
  imports: [
    forwardRef(() => OfertasModule)
  ],
  controllers: [LotesController],
  providers: [
    LotesService,
    AperturaLotesTask,
    {
      provide: LOTE_REPOSITORY,
      useClass: PrismaLoteRepository,
    },
  ],
  exports: [LotesService, LOTE_REPOSITORY],
})
export class LotesModule {}
