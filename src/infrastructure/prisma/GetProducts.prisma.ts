import { PrismaService } from "@/config/prisma/prisma.service";
import { ProductsEntity } from "@/domain/entities/Products.entity";
import { GetProductsRepository } from "@/domain/repositories/GetProducts.repository";
import { Injectable } from "@nestjs/common";

/**
 * Implementación del repositorio de lectura de productos usando **Prisma**.
 *
 * - Consulta la tabla `Product` ordenando por `createdAt` (desc).
 * - Incluye la relación `brand` para exponer `brand.name` en la entidad de dominio.
 * - El campo `price` proviene como `Decimal` (Prisma) y se entrega tal cual a la entidad.
 *
 * @remarks
 * `prisma.product.findMany()` **nunca** retorna `null`; retorna un arreglo (posiblemente vacío).
 * Si deseas que el contrato del repositorio use `[]` en lugar de `null`, puedes ajustarlo.
 */
@Injectable()
export class GetProductsPrisma implements GetProductsRepository {
  /**
   * @param prisma Servicio de Prisma inyectado para acceder a la base de datos.
   */
  constructor(private readonly prisma: PrismaService) { }

  /**
   * Obtiene productos desde la base de datos con un límite máximo.
   *
   * @param limit Cantidad máxima de productos a devolver. Debe ser un entero positivo.
   *
   * @returns
   * - Arreglo de {@link GetProductsEntity} con los productos encontrados (puede ser vacío).
   * - `null` únicamente si decides conservar el contrato actual (aunque `findMany` no retorna `null`).
   *
   * @throws Propaga cualquier error lanzado por Prisma (conexión, timeouts, etc.).
   */
  async getProducts(limit: number): Promise<ProductsEntity[] | null> {
    const products = await this.prisma.product.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      include: { brand: true },
    });

    // Nota: findMany() retorna [] cuando no hay registros.
    if (!products) {
      return null;
    }

    return products.map(
      (product) =>
        new ProductsEntity(
          product.id,
          product.image,
          product.sku,
          product.title,
          product.description,
          product.price,
          product.brand.name,
        ),
    );
  }
}
