import 'reflect-metadata';
import { describe, it, expect } from '@jest/globals';
import { Decimal } from '@prisma/client/runtime/library';
import { ProductsEntity } from '../Products.entity';

describe('ProductsEntity', () => {
  it('construye la entidad con todos los campos', () => {
    const price = new Decimal(123.45);

    const p = new ProductsEntity(
      'prod-1',
      'https://cdn.example.com/p1.jpg',
      'SKU-ABC-123',
      'Producto Demo',
      'Descripción del producto demo',
      price,
      'Acme',
    );

    expect(p).toBeInstanceOf(ProductsEntity);
    expect(p.idProduct).toBe('prod-1');
    expect(p.image).toBe('https://cdn.example.com/p1.jpg');
    expect(p.sku).toBe('SKU-ABC-123');
    expect(p.title).toBe('Producto Demo');
    expect(p.description).toBe('Descripción del producto demo');
    expect(p.nameBrand).toBe('Acme');

    // price es Decimal y conserva el valor
    expect(Decimal.isDecimal(p.price)).toBe(true);
    expect(p.price.equals(new Decimal(123.45))).toBe(true);
  });

  it('acepta precios Decimal con string (precisión tipo 99.90)', () => {
    const p = new ProductsEntity(
      'p2',
      'img.jpg',
      'SKU-2',
      'Otro',
      'Otro desc',
      new Decimal('99.90'),
      'BrandX',
    );

    expect(Decimal.isDecimal(p.price)).toBe(true);
    expect(p.price.equals(new Decimal('99.90'))).toBe(true);
  });

  it('permite modificar propiedades (no son readonly)', () => {
    const p = new ProductsEntity(
      'p3',
      'img.jpg',
      'SKU-3',
      'Titulo',
      'Desc',
      new Decimal('10.00'),
      'BrandY',
    );

    // comportamiento actual: propiedades públicas y mutables
    p.title = 'Titulo Editado';
    p.price = p.price.mul(2); // 10.00 * 2 = 20.00

    expect(p.title).toBe('Titulo Editado');
    expect(p.price.equals(new Decimal('20.00'))).toBe(true);
  });

  it('mantiene tipos esperados', () => {
    const p = new ProductsEntity(
      'p4',
      'img.jpg',
      'SKU-4',
      'Titulo',
      'Desc',
      new Decimal(0),
      'BrandZ',
    );

    expect(typeof p.idProduct).toBe('string');
    expect(typeof p.image).toBe('string');
    expect(typeof p.sku).toBe('string');
    expect(typeof p.title).toBe('string');
    expect(typeof p.description).toBe('string');
    expect(typeof p.nameBrand).toBe('string');
    expect(Decimal.isDecimal(p.price)).toBe(true);
  });
});
