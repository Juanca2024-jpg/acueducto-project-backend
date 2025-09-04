import { SearchProductDto } from "@/application/dto/SearchProduct.dto";
import { SearchProductUseCase } from "@/application/use-case/SearchProduct.use-case";
import { ENV } from "@/config/env.service";
import { ProductsEntity } from "@/domain/entities/Products.entity";
import { Controller, Get, Query } from "@nestjs/common";

/**
 * Controlador HTTP para la **búsqueda de productos**.
 *
 * ### Endpoint
 * `GET /products/search`
 *
 * ### Parámetros de consulta (query)
 * - `search` (**string**, requerido): término de búsqueda.
 *   - Si `search` es **palíndromo**, los precios de los productos retornados
 *     ya vendrán con **50% de descuento aplicado**.
 *   - Si `search` coincide **exactamente** con un `title`, se retorna **solo ese** producto.
 *   - Si no hay coincidencia exacta y `search` tiene ≥ 3 caracteres, se buscan coincidencias
 *     en `brand.name` o `description` con *contains* (insensible a mayúsculas).
 * - `limit` (**number**, opcional): cantidad máxima de productos a retornar (por defecto depende del caso de uso).
 *
 * ### Respuesta
 * - `message`: texto informativo.
 * - `success`: `true` si la operación fue exitosa.
 * - `data`: arreglo de {@link ProductsEntity} con los productos encontrados.
 * - `palindrome`: `true` si el término `search` fue detectado como palíndromo y se aplicó el 50%.
 *
 * @example
 *  Búsqueda por marca/desc con contains (si "nik" >= 3)
 * GET http://localhost:8001/products/search?search=nik&limit=20
 *
 * @example
 *  Palíndromo: aplica 50% a todos los resultados
 * GET http://localhost:8001/products/search?search=radar
 *
 * @example
 *  Coincidencia exacta por título: retorna un único producto
 * GET http://localhost:8001/products/search?search=Air%20Zoom%20Pegasus
 */
@Controller('products')
export class SearchProductController {
  constructor(private readonly searchProductUseCase: SearchProductUseCase) {}

  /**
   * Ejecuta la búsqueda de productos según el término `search`.
   *
   * @param dto DTO con los campos validados por `class-validator`:
   *  - `search` (string, requerido, 3..50)
   *  - `limit`  (number, opcional)
   *
   * @returns Objeto con mensaje, estado, resultados y bandera `palindrome`.
   *
   * @throws {Error} Error 500 genérico si falla el caso de uso.
   *         (Los errores de validación 400 los maneja el `ValidationPipe` global).
   */
  @Get('search')
  async getProductsSearch(
    @Query() dto: SearchProductDto,
  ): Promise<{ message: string; success: boolean; data: ProductsEntity[]; palindrome: boolean }> {
    try {
      const result = await this.searchProductUseCase.execute(dto.search, dto.limit);
      return {
        message: 'Productos obtenidos correctamente',
        success: true,
        data: result.data,
        palindrome: result.palindrome ?? false,
      };
    } catch (error) {
      if (ENV.NODE_ENV === 'development') {
        console.error(error);
      }
      throw new Error('Error obteniendo productos');
    }
  }
}
