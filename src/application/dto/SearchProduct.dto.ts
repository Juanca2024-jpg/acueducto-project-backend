import { IsNotEmpty, MaxLength, MinLength, IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';

/**
 * DTO para el parámetro de búsqueda de productos.
 * - Aplica trim automático.
 * - Valida que sea string, no vacío y con longitud 3..50.
 */
export class SearchProductDto {
  /**
   * Término de búsqueda.
   * - Mínimo 3 y máximo 50 caracteres.
   */
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'El campo "search" debe ser un texto.' })
  @IsNotEmpty({ message: 'El campo "search" no puede estar vacío.' })
  @MinLength(3, { message: 'El campo "search" debe tener al menos 3 caracteres.' })
  @MaxLength(50, { message: 'El campo "search" debe tener como máximo 50 caracteres.' })
  search!: string;

  /**
   * Límite de productos a retornar.
   * - Valor por defecto: 10.
   * - Mínimo 1 y máximo 50.
   */
  @Transform(({ value }) => {
    const val = parseInt(value, 10);
    return isNaN(val) ? 10 : Math.min(Math.max(val, 1), 50); // default 10, min 1, max 50
  })
  @IsNumber()
  @IsOptional()
  @Min(1, { message: 'El campo "limit" debe ser un número entero positivo.' })
  @Max(200, { message: 'El campo "limit" debe ser un número entero positivo.' })
  limit = 10;
}
