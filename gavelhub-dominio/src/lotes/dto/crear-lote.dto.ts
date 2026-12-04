import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { FotoLoteDto } from './editar-lote.dto';

export class CrearLoteDto {
  @IsString()
  @MinLength(10, {
    message: 'La descripción debe contener al menos 10 caracteres.',
  })
  descripcion!: string;

  @IsString()
  @IsNotEmpty({ message: 'Indica el estado de conservación de la pieza.' })
  estadoConservacion!: string;

  @IsNumber()
  @Min(0)
  precioSalida!: number;

  @IsNumber()
  @IsPositive()
  incrementoMinimo!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  precioReserva?: number;

  @IsArray()
  @ArrayMinSize(1, { message: 'El lote debe tener al menos una fotografía.' })
  @ValidateNested({ each: true })
  @Type(() => FotoLoteDto)
  mediaList!: FotoLoteDto[];
}
