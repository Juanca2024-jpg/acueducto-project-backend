import 'reflect-metadata';
import { Decimal } from '@prisma/client/runtime/library';
import { describe, it, expect, beforeEach, jest } from '@jest/globals'; 
import { SearchProductUseCase } from '../SearchProduct.use-case';

// Firma del método del repositorio
type GetProductsFn = (search: string, limit: number) => Promise<any[] | null | undefined>;

// Mock del repositorio usando MockedFunction (compatible con Jest v30 types)
type RepoMock = {
  getProducts: jest.MockedFunction<GetProductsFn>;
};

// Factory de producto "similar a ProductsEntity"
const makeProduct = (over: Partial<any> = {}) => ({
  idProduct: 'p1',
  image: 'img.jpg',
  sku: 'SKU-1',
  title: 'Osito de Peluche',
  description: 'Suave y bonito',
  price: new Decimal(100),
  nameBrand: 'Toys Co',
  ...over,
});

describe('SearchProductUseCase', () => {
  let repo: RepoMock;
  let useCase: SearchProductUseCase;

  beforeEach(() => {
    const getProducts = jest.fn() as unknown as jest.MockedFunction<GetProductsFn>;
    repo = { getProducts };
    useCase = new SearchProductUseCase(repo as any);
    jest.clearAllMocks();
  });

  it('llama al repo con (search, limit) y NO aplica descuento si no es palíndromo', async () => {
    const p = makeProduct({ price: new Decimal(80) });
    repo.getProducts.mockResolvedValue([p]);

    const res = await useCase.execute('osito', 5);

    expect(repo.getProducts).toHaveBeenCalledWith('osito', 5);
    expect(res.palindrome).toBe(false);
    expect(res.data).toHaveLength(1);
    expect(res.data[0].price.equals(new Decimal(80))).toBe(true);
    expect(res.data[0]).toBe(p);
  });

  it('aplica 50% cuando es palíndromo simple ("reconocer")', async () => {
    const p = makeProduct({ price: new Decimal(150) });
    repo.getProducts.mockResolvedValue([p]);

    const res = await useCase.execute('reconocer', 3);

    expect(repo.getProducts).toHaveBeenCalledWith('reconocer', 3);
    expect(res.palindrome).toBe(true);
    expect(res.data).toHaveLength(1);

    const discounted = res.data[0];
    expect(Decimal.isDecimal(discounted.price)).toBe(true);
    expect(discounted.price.equals(new Decimal(75))).toBe(true);
    expect(discounted).not.toBe(p);
  });

  it('palíndromo ignorando tildes/espacios/signos ("Ánita, lava la tina!!")', async () => {
    const p1 = makeProduct({ price: new Decimal('99.90') });
    const p2 = makeProduct({ idProduct: 'p2', price: new Decimal('0.10') });
    repo.getProducts.mockResolvedValue([p1, p2]);

    const res = await useCase.execute('Ánita, lava la tina!!', 10);

    expect(res.palindrome).toBe(true);
    expect(res.data).toHaveLength(2);
    expect(res.data[0].price.equals(new Decimal('49.95'))).toBe(true);
    expect(res.data[1].price.equals(new Decimal('0.05'))).toBe(true);
  });

  it('usa limit=10 por defecto si no se envía', async () => {
    repo.getProducts.mockResolvedValue([]);

    await useCase.execute('reconocer'); // sin limit

    expect(repo.getProducts).toHaveBeenCalledWith('reconocer', 10);
  });

  it('si el repo retorna null/undefined, responde [] y palindrome=false cuando no es palíndromo', async () => {
    repo.getProducts.mockResolvedValueOnce(null as any);
    const r1 = await useCase.execute('osito', 2);
    expect(r1).toEqual({ data: [], palindrome: false });

    repo.getProducts.mockResolvedValueOnce(undefined as any);
    const r2 = await useCase.execute('oso largo', 2);
    expect(r2).toEqual({ data: [], palindrome: false });
  });

  it('si es palíndromo y no hay resultados, [] con palindrome=true', async () => {
    repo.getProducts.mockResolvedValue([]);
    const res = await useCase.execute('reconocer', 2);
    expect(res).toEqual({ data: [], palindrome: true });
  });

  it('propaga errores del repositorio', async () => {
    repo.getProducts.mockRejectedValue(new Error('DB down'));
    await expect(useCase.execute('osito', 5)).rejects.toThrow('DB down');
  });
});
