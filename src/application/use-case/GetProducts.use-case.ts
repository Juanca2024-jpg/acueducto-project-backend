import { GetProductsRepository } from "@/domain/repositories/GetProducts.repository";
import { Injectable } from "@nestjs/common";

@Injectable()
export class GetProductsUseCase {
  constructor(
    private readonly getProductsRepository: GetProductsRepository,
  ) { }

  async execute(limit: number) {
    // Nota: si no se envía limit, se usa 10 por defecto.
    const products = await this.getProductsRepository.getProducts(limit);
    return { data: products || [] };    
  }
}