import { PrismaService } from "@/config/prisma/prisma.service";
import { ProductsEntity } from "@/domain/entities/Products.entity";
import { SearchProductsRepository } from "@/domain/repositories/SearchProduct.repository";
import { Injectable } from "@nestjs/common";

/**
 * Repositorio de búsqueda de productos con Prisma.
 *
 * Reglas aplicadas aquí:
 * 1) Si `search` coincide exactamente con `title`, se retorna solo ese producto.
 * 2) En caso contrario, se buscan coincidencias por `brand.name` o `description` con "contains" (case-insensitive).
 *
 * Nota: Este repositorio **no** realiza validaciones de longitud/forma del término;
 * se asume que eso lo maneja la capa de DTO/Pipes.
 */
@Injectable()
export class SearchProductsPrisma implements SearchProductsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getProducts(search: string, limit: number): Promise<ProductsEntity[] | null> {
    // 1) Exact match por título (exacto, sin mode: 'insensitive' para respetar "resultado exacto")
    const exact = await this.prisma.product.findFirst({
      where: { title: search },
      include: { brand: true },
    });

    if (exact) {
      return [
        new ProductsEntity(
          exact.id,
          exact.image,
          exact.sku,
          exact.title,
          exact.description,
          exact.price,       // Decimal (Prisma)
          exact.brand.name,
        ),
      ];
    }

    // 2) Búsqueda por marca o descripción (contains, case-insensitive), sin validar longitud aquí
    const results = await this.prisma.product.findMany({
      where: {
        OR: [
          { brand: { name: { contains: search, mode: "insensitive" } } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      },
      orderBy: { createdAt: "desc" },
      include: { brand: true },
      take: limit, // ajusta si quieres paginar/configurar
    });

    return results.map(
      (p) =>
        new ProductsEntity(
          p.id,
          p.image,
          p.sku,
          p.title,
          p.description,
          p.price,          // Decimal
          p.brand.name,
        ),
    );
  }
}
