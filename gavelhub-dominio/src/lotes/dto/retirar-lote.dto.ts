import { IsString, MinLength } from 'class-validator';

export class RetirarLoteDto {
    @IsString()
    @MinLength(15, {
        message: 'El motivo de retiro debe tener al menos 15 caracteres para dejar constancia.',
    })
    motivo!: string;
}