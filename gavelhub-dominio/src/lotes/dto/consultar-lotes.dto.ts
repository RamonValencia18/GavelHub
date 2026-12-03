import { IsOptional, IsEnum, IsInt, Min, Max, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoLote } from 'generated/prisma/enums';

export class ConsultarLotesDto {
  @IsOptional()
  @IsEnum(EstadoLote)
  estado?: EstadoLote; // Ej. 'ABIERTO', 'PUBLICADO', 'CERRADO'

  @IsOptional()
  @IsString()
  busqueda?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pagina?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limite?: number = 10;
}