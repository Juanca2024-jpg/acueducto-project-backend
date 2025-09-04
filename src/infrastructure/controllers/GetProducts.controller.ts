import { GetProductsUseCase } from "@/application/use-case/GetProducts.use-case";
import { ENV } from "@/config/env.service";
import { ProductsEntity } from "@/domain/entities/Products.entity";
import { Controller, Get, Query } from "@nestjs/common";

/**
 * Controlador HTTP para recursos de **productos**.
 * Provee el endpoint `GET /products` que retorna una lista de productos
 * con soporte para límite opcional mediante query param `limit`.
 *
 * @example
 *  Obtener 10 productos (por defecto)
 * GET http://localhost:8001/products
 *
 * @example
 *  Obtener 200 productos
 * GET http://localhost:8001/products?limit=200
 */
@Controller('products')
export class GetProductsController {
  /**
   * @param getProductsUseCase Caso de uso encargado de obtener los productos desde el repositorio.
   */
  constructor(private readonly getProductsUseCase: GetProductsUseCase) { }

  /**
   * Retorna productos ordenados por fecha de creación (desc) con un límite opcional.
   *
   * - Si `limit` no se envía, se usa **20** por defecto.
   * - El límite se parsea como entero en base 10.
   *
   * @param limit Parámetro de consulta opcional para limitar la cantidad de productos retornados.
   *              Debe ser un número entero positivo. Ej: `?limit=50`.
   *
   * @returns Objeto con mensaje, bandera de éxito y arreglo de entidades `GetProductsEntity`.
   *
   * @throws {Error} Lanza un error genérico `"Error obteniendo productos"` si falla el caso de uso.
   */
  @Get('')
  async getProducts(
    @Query('limit') limit?: string,
  ): Promise<{ message: string; success: boolean; data: ProductsEntity[] }> {
    try {
      const limitNumber = limit ? parseInt(limit, 10) : 20;
      const result = await this.getProductsUseCase.execute(limitNumber);

      return {
        message: 'Productos obtenidos correctamente',
        success: true,
        data: result.data,
      };
    } catch (error) {
      if (ENV.NODE_ENV === 'development') {
        console.error(error);
      }
      throw new Error('Error obteniendo productos');
    }
  }
}
