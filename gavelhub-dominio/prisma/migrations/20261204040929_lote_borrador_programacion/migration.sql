-- AlterEnum
ALTER TYPE "EstadoLote" ADD VALUE 'BORRADOR';

-- AlterTable
ALTER TABLE "lotes" ADD COLUMN     "estadoConservacion" TEXT,
ALTER COLUMN "fechaHoraApertura" DROP NOT NULL,
ALTER COLUMN "fechaHoraCierre" DROP NOT NULL;
