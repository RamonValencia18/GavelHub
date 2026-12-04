import { Type } from 'class-transformer';
import {
    ArrayMinSize,
    IsArray,
    IsOptional,
    IsString,
    IsUrl,
    MinLength,
    ValidateNested,
} from 'class-validator';

export class FotoLoteDto {
    @IsUrl(
        { require_tld: false, protocols: ['http', 'https'] },
        { message: 'Cada fotografía debe tener una URL válida.' },
    )
    url!: string;

    @IsString()
    @IsOptional()
    descripcion?: string;
}

export class EditarLoteDto {
    @IsString()
    @MinLength(10, {
        message: 'La descripción debe contener al menos 10 caracteres.',
    })
    descripcion!: string;

    @IsArray()
    @ArrayMinSize(1, { message: 'El lote debe conservar al menos una fotografía.' })
    @ValidateNested({ each: true })
    @Type(() => FotoLoteDto)
    mediaList!: FotoLoteDto[];
}