import { ProductsEntity } from "../entities/Products.entity";

export abstract class GetProductsRepository {
  /**
   * Método abstracto para obtener productos de la base de datos.
   *
   * @param limit Límite de productos a retornar.
   * @returns Una lista de productos `ProductsEntity` o `null` si no hay productos.
   */

  abstract getProducts(limit: number): Promise<ProductsEntity[] | null>;
}