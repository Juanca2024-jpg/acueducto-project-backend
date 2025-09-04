import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { GetProductsController } from '../GetProducts.controller';
import { GetProductsUseCase } from '../../../application/use-case/GetProducts.use-case';
import { ProductsEntity } from '../../../domain/entities/Products.entity';
import { Decimal } from '@prisma/client/runtime/library';
import { describe, it, expect, beforeEach, jest } from '@jest/globals'; 

// 1) Define la firma real del método
type ExecuteReturn = { data: ProductsEntity[] };
type ExecuteFn = (limit: number) => Promise<ExecuteReturn>;

// 2) Mock tipado del use case
type UseCaseMock = { execute: jest.MockedFunction<ExecuteFn> };

describe('GetProductsController', () => {
  let controller: GetProductsController;
  let useCaseMock: UseCaseMock;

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

  beforeEach(async () => {
    // 3) Crea el mock con la firma tipada
    useCaseMock = {
      execute: jest.fn() as unknown as jest.MockedFunction<ExecuteFn>,
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [GetProductsController],
      providers: [{ provide: GetProductsUseCase, useValue: useCaseMock }],
    }).compile();

    controller = moduleRef.get(GetProductsController);
    jest.clearAllMocks();
  });

  it('usa 20 por defecto cuando no se envía limit', async () => {
    const products = [makeProduct(), makeProduct({ idProduct: 'p2' })];
    useCaseMock.execute.mockResolvedValue({ data: products });

    const resp = await controller.getProducts(undefined);

    expect(useCaseMock.execute).toHaveBeenCalledWith(20);
    expect(resp).toEqual({
      message: 'Productos obtenidos correctamente',
      success: true,
      data: products,
    });
  });

  it('parsea limit y lo pasa al use case', async () => {
    const products = [makeProduct()];
    useCaseMock.execute.mockResolvedValue({ data: products });

    const resp = await controller.getProducts('200');

    expect(useCaseMock.execute).toHaveBeenCalledWith(200);
    expect(resp.success).toBe(true);
    expect(resp.data).toHaveLength(1);
  });

  it('parseInt base 10 ("08" -> 8)', async () => {
    useCaseMock.execute.mockResolvedValue({ data: [] });
    await controller.getProducts('08');
    expect(useCaseMock.execute).toHaveBeenCalledWith(8);
  });

  it('propaga error como "Error obteniendo productos"', async () => {
    useCaseMock.execute.mockRejectedValue(new Error('DB down'));
    await expect(controller.getProducts('10')).rejects.toThrow('Error obteniendo productos');
  });
});
