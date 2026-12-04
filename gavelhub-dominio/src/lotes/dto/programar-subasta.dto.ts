import { Type } from 'class-transformer';
import { IsDate } from 'class-validator';

export class ProgramarSubastaDto {
  @Type(() => Date)
  @IsDate({ message: 'La fecha de apertura no es válida.' })
  fechaHoraApertura!: Date;

  @Type(() => Date)
  @IsDate({ message: 'La fecha de cierre no es válida.' })
  fechaHoraCierre!: Date;
}
