import 'reflect-metadata';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { GetProductsUseCase } from '../GetProducts.use-case';
import { GetProductsRepository } from '../../../domain/repositories/GetProducts.repository';

describe('GetProductsUseCase (unit, mock manual)', () => {
  let repo: jest.Mocked<GetProductsRepository>;
  let useCase: GetProductsUseCase;

  beforeEach(() => {
    repo = {
      getProducts: jest.fn()
    } as unknown as jest.Mocked<GetProductsRepository>;

    useCase = new GetProductsUseCase(repo);
  });

  it('llama getProducts con el limit y retorna {data}', async () => {
    const products = [{ id: 1 }, { id: 2 }];
    repo.getProducts.mockResolvedValue(products as any);

    const res = await useCase.execute(5);

    expect(repo.getProducts).toHaveBeenCalledWith(5);
    expect(res).toEqual({ data: products });
  });

  it('si repo retorna null/undefined, responde { data: [] }', async () => {
    repo.getProducts.mockResolvedValueOnce(null as any);
    await expect(useCase.execute(10)).resolves.toEqual({ data: [] });

    repo.getProducts.mockResolvedValueOnce(undefined as any);
    await expect(useCase.execute(1)).resolves.toEqual({ data: [] });
  });

  it('propaga errores del repositorio', async () => {
    repo.getProducts.mockRejectedValueOnce(new Error('DB down'));
    await expect(useCase.execute(3)).rejects.toThrow('DB down');
    expect(repo.getProducts).toHaveBeenCalledWith(3);
  });

  it('acepta 10 como valor típico', async () => {
    repo.getProducts.mockResolvedValue([]);
    const res = await useCase.execute(10);
    expect(repo.getProducts).toHaveBeenCalledWith(10);
    expect(res).toEqual({ data: [] });
  });
});
