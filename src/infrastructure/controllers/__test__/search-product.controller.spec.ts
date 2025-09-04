import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { Decimal } from '@prisma/client/runtime/library';

import { SearchProductController } from '../SearchProduct.controller';
import { SearchProductUseCase } from '../../../application/use-case/SearchProduct.use-case';
import { ProductsEntity } from '../../../domain/entities/Products.entity';
import { describe, it, expect, beforeEach, jest } from '@jest/globals'; 

// Firma del use case
type ExecuteReturn = { data: ProductsEntity[]; palindrome?: boolean };
type ExecuteFn = (search: string, limit?: number) => Promise<ExecuteReturn>;
type UseCaseMock = { execute: jest.MockedFunction<ExecuteFn> };

const makeProduct = (over: Partial<ProductsEntity> = {}) =>
  new ProductsEntity(
    over.idProduct ?? 'p1',
    over.image ?? 'img.jpg',
    over.sku ?? 'SKU-1',
    over.title ?? 'Producto',
    over.description ?? 'Desc',
    over.price ?? new Decimal('99.90'),
    over.nameBrand ?? 'Marca',
  );

describe('SearchProductController', () => {
  let controller: SearchProductController;
  let useCaseMock: UseCaseMock;

  beforeEach(async () => {
    useCaseMock = {
      execute: jest.fn() as unknown as jest.MockedFunction<ExecuteFn>,
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [SearchProductController],
      providers: [{ provide: SearchProductUseCase, useValue: useCaseMock }],
    }).compile();

    controller = moduleRef.get(SearchProductController);
    jest.clearAllMocks();
  });

  it('llama al use case con dto.search y dto.limit, y retorna estructura OK', async () => {
    const products = [makeProduct(), makeProduct({ idProduct: 'p2' })];
    useCaseMock.execute.mockResolvedValue({ data: products, palindrome: false });

    const resp = await controller.getProductsSearch({ search: 'nike', limit: 20 } as any);

    expect(useCaseMock.execute).toHaveBeenCalledWith('nike', 20);
    expect(resp).toEqual({
      message: 'Productos obtenidos correctamente',
      success: true,
      data: products,
      palindrome: false,
    });
  });

  it('si limit viene undefined en el dto, se pasa undefined al use case (usa default interno)', async () => {
    useCaseMock.execute.mockResolvedValue({ data: [], palindrome: true });

    const resp = await controller.getProductsSearch({ search: 'reconocer', limit: undefined } as any);

    expect(useCaseMock.execute).toHaveBeenCalledWith('reconocer', undefined);
    expect(resp.palindrome).toBe(true);
    expect(resp.data).toEqual([]);
  });

  it('si el use case no define palindrome, el controller devuelve palindrome=false', async () => {
    const products = [makeProduct()];
    // palindrome omitido (undefined)
    useCaseMock.execute.mockResolvedValue({ data: products });

    const resp = await controller.getProductsSearch({ search: 'zapatillas', limit: 5 } as any);

    expect(resp.palindrome).toBe(false);
    expect(resp.data).toEqual(products);
  });

  it('propaga error como "Error obteniendo productos"', async () => {
    useCaseMock.execute.mockRejectedValue(new Error('DB down'));

    await expect(controller.getProductsSearch({ search: 'nike', limit: 10 } as any))
      .rejects.toThrow('Error obteniendo productos');
  });
});
