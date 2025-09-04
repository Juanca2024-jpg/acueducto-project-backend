import { ProductsEntity } from "../entities/Products.entity";

export abstract class SearchProductsRepository {
  /**
   * Método abstracto para obtener productos de la base de datos.
   * @param search término de búsqueda.
   * @param limit Límite de productos a retornar.
   * @returns Una lista de productos `ProductsEntity` o `null` si no hay productos.
   */

  abstract getProducts(search: string, limit: number): Promise<ProductsEntity[] | null>;
}