import { IsBoolean, IsString, MinLength, ValidateIf } from 'class-validator';

export class CambiarBloqueoDto {
  @IsBoolean()
  bloqueado!: boolean;

  @ValidateIf((dto: CambiarBloqueoDto) => dto.bloqueado)
  @IsString()
  @MinLength(10, { message: 'Escribe un motivo de bloqueo de al menos 10 caracteres.' })
  motivo?: string;
}
