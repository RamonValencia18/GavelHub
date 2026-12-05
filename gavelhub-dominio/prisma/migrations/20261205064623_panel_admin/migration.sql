-- AlterEnum
ALTER TYPE "EstadoOferta" ADD VALUE 'ANULADA';

-- AlterEnum
ALTER TYPE "EstadoPago" ADD VALUE 'INCUMPLIDO';

-- AlterTable
ALTER TABLE "ofertas" ADD COLUMN     "motivo" TEXT;

-- AlterTable
ALTER TABLE "usuarios" ADD COLUMN     "bloqueado" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "motivoBloqueo" TEXT;

-- AlterTable
ALTER TABLE "ventas" ADD COLUMN     "entregado" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "fechaEntrega" TIMESTAMP(3),
ADD COLUMN     "fechaPago" TIMESTAMP(3);
