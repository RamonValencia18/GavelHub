import { IsString, MinLength } from 'class-validator';

export class AnularOfertaDto {
  @IsString()
  @MinLength(10, { message: 'Escribe un motivo de al menos 10 caracteres.' })
  motivo!: string;
}
