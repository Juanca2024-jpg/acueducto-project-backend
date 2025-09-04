import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { SearchProductDto } from '../SearchProduct.dto';
import { describe, it, expect } from '@jest/globals';

function messagesFor(errors: any[], property: string): string[] {
  const node = errors.find(e => e.property === property);
  if (!node) return [];
  const constraints = node.constraints ?? {};
  return Object.values(constraints);
}

describe('SearchProductDto', () => {
  it('valida OK con valores correctos (search 3..50 y limit dentro de rango)', async () => {
    const dto = plainToInstance(SearchProductDto, { search: '  oso  ', limit: '20' });
    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
    // Transform aplica trim y parseInt/clamp
    expect(dto.search).toBe('oso');
    expect(dto.limit).toBe(20);
  });

  describe('search', () => {
    it('aplica trim automáticamente', async () => {
      const dto = plainToInstance(SearchProductDto, { search: '   palindromo   ' });
      await validate(dto);
      expect(dto.search).toBe('palindromo');
    });

    it('falla si no es string', async () => {
      const dto = plainToInstance(SearchProductDto, { search: 123 as any });
      const errors = await validate(dto);
      const msgs = messagesFor(errors, 'search');
      expect(msgs).toContain('El campo "search" debe ser un texto.');
    });

    it('falla si está vacío (después de trim)', async () => {
      const dto = plainToInstance(SearchProductDto, { search: '   ' });
      const errors = await validate(dto);
      const msgs = messagesFor(errors, 'search');
      expect(msgs).toContain('El campo "search" no puede estar vacío.');
    });

    it('falla si longitud < 3', async () => {
      const dto = plainToInstance(SearchProductDto, { search: 'os' });
      const errors = await validate(dto);
      const msgs = messagesFor(errors, 'search');
      expect(msgs).toContain('El campo "search" debe tener al menos 3 caracteres.');
    });

    it('falla si longitud > 50', async () => {
      const dto = plainToInstance(SearchProductDto, { search: 'a'.repeat(51) });
      const errors = await validate(dto);
      const msgs = messagesFor(errors, 'search');
      expect(msgs).toContain('El campo "search" debe tener como máximo 50 caracteres.');
    });

    it('pasa en los bordes: 3 y 50', async () => {
      const dtoMin = plainToInstance(SearchProductDto, { search: 'abc' });
      const dtoMax = plainToInstance(SearchProductDto, { search: 'a'.repeat(50) });
      const [e1, e2] = await Promise.all([validate(dtoMin), validate(dtoMax)]);
      expect(e1).toHaveLength(0);
      expect(e2).toHaveLength(0);
    });
  });

  describe('limit', () => {
    it('usa 10 por defecto cuando no se envía', async () => {
      const dto = plainToInstance(SearchProductDto, { search: 'osito' });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.limit).toBe(10);
    });

    it('parsea strings numéricos', async () => {
      const dto = plainToInstance(SearchProductDto, { search: 'osito', limit: '5' });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.limit).toBe(5);
    });

    it('clampa valores por debajo del mínimo a 1', async () => {
      const dto = plainToInstance(SearchProductDto, { search: 'osito', limit: '0' });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.limit).toBe(1);
    });

    it('clampa valores por encima del máximo a 50', async () => {
      const dto = plainToInstance(SearchProductDto, { search: 'osito', limit: '999' });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.limit).toBe(50);
    });

    it('si no es número, deja 10 (default) tras Transform', async () => {
      const dto = plainToInstance(SearchProductDto, { search: 'osito', limit: 'abc' });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.limit).toBe(10);
    });

    it('acepta undefined (IsOptional)', async () => {
      const dto = plainToInstance(SearchProductDto, { search: 'osito', limit: undefined });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.limit).toBe(10);
    });

    it('respeta que sea número tras Transform (IsNumber)', async () => {
      const dto = plainToInstance(SearchProductDto, { search: 'osito', limit: '12' });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0); // transformó a number
      expect(typeof dto.limit).toBe('number');
      expect(dto.limit).toBe(12);
    });
  });
});
