import { Injectable } from "@nestjs/common";
import { SearchProductsRepository } from "@/domain/repositories/SearchProduct.repository";
import { ProductsEntity } from "@/domain/entities/Products.entity";
import { Decimal } from "@prisma/client/runtime/library";

/**
 * Caso de uso: búsqueda de productos.
 * Regla (2):
 * - Si el **término de búsqueda** es palíndromo (ignorando tildes, espacios y signos),
 *   se aplica 50% de descuento a **todos** los productos retornados por la búsqueda.
 */
@Injectable()
export class SearchProductUseCase {
  constructor(
    private readonly searchProductsRepository: SearchProductsRepository,
  ) {}

  /**
   * Ejecuta la búsqueda y aplica 50% si el término es palíndromo.
   * @param search término de búsqueda (validado en la capa HTTP).
   * @param limit  límite de resultados (por defecto 10).
   */
  async execute(search: string, limit = 10): Promise<{ data: ProductsEntity[], palindrome: boolean }> {
    const products = (await this.searchProductsRepository.getProducts(search, limit)) ?? [];

    if (!isPalindrome(search)) {
      return { data: products, palindrome: false };
    }

    // Aplica 50% a todos los resultados de la búsqueda
    const discounted = products.map((p) =>
      new ProductsEntity(
        p.idProduct,
        p.image,
        p.sku,
        p.title,
        p.description,
        halveDecimal(p.price),
        p.nameBrand,
      ),
    );

    return { data: discounted, palindrome: true};
  }
}

/** Divide entre 2 un Decimal de Prisma. */
function halveDecimal(value: Decimal): Decimal {
  return value.mul(0.5);
}

/** Palíndromo ignorando tildes, espacios y no-alfa-num. */
function isPalindrome(raw: string): boolean {
  if (!raw) return false;
  const n = raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]/gi, "");
  return n.length > 1 && n === [...n].reverse().join("");
}
