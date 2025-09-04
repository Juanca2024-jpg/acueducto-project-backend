/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

// Palabras/expresiones palíndromas
const PAL_WORDS = [
  'reconocer', 'radar', 'level', 'oso', 'ana',
  'racecar', 'salas', 'somos', 'anita lava la tina',
];

const TITLE_PREFIX = [
  'Ultra','Pro','Max','Lite','Eco','Neo','Core','Prime','Air','Flex',
  'Street','Trail','City','Studio','Sport','Smart','Edge','X','Z','One'
];

const NOUNS = [
  'Sneaker', 'Runner', 'Backpack', 'Bottle', 'Tee', 'Hoodie', 'Watch', 'Shorts',
  'Socks', 'Cap', 'Jacket', 'Pants', 'Gloves', 'Ball', 'Mat', 'Chair', 'Lamp', 'Mouse', 'Keyboard'
];

const DESCR_BITS = [
  'con espuma reactiva',
  'edición limitada',
  'material reciclado',
  'apto para entrenamiento funcional',
  'diseño ergonómico',
  'alto rendimiento',
  'secado rápido',
  'suela antideslizante',
  'tejido transpirable',
  'compatible con accesorios',
];

type BrandSeed = { name: string; code: string };
const BRANDS: BrandSeed[] = [
  { name: 'Nike',         code: 'NK' },
  { name: 'Adidas',       code: 'AD' },
  { name: 'Puma',         code: 'PM' },
  { name: 'Reebok',       code: 'RB' },
  { name: 'ASICS',        code: 'AS' },
  { name: 'New Balance',  code: 'NB' },
  { name: 'Fila',         code: 'FL' },
  { name: 'Under Armour', code: 'UA' },
  { name: 'Converse',     code: 'CV' },
  { name: 'Vans',         code: 'VN' },
];

// ===== Imágenes reales estandarizadas (800x800 JPG) =====
// Picsum genera fotos reales y permite usar un "seed" estable por producto.
// Nota: No garantiza temática (zapatillas, mochilas, etc.). Si necesitas
function realImageUrl(sku: string, noun: string) {
  const seed = encodeURIComponent(`${sku}-${noun.toLowerCase()}`);
  // Formato estandarizado: 800x800 JPG
  return `https://picsum.photos/seed/${seed}/800/800.jpg`;
}

function buildSku(brandCode: string, index: number) {
  return `${brandCode}-${String(index).padStart(4, '0')}`;
}
function randomPriceCOP(): string {
  return (randInt(50000, 900000) + Math.random()).toFixed(2);
}

function makeTitleWithPalindrome(baseTitle: string): string {
  const where = randInt(0, 2); // 0: delante, 1: detrás, 2: ambos
  const pal = pick(PAL_WORDS);
  const cap = capitalize(pal);
  if (where === 0) return `${cap} ${baseTitle}`;
  if (where === 1) return `${baseTitle} ${cap}`;
  return `${cap} ${baseTitle} ${cap}`;
}
function makeDescWithPalindrome(): string {
  const pal = pick(PAL_WORDS);
  const bit1 = pick(DESCR_BITS);
  const bit2 = pick(DESCR_BITS);
  return `Incluye la palabra clave "${pal}" para pruebas de palíndromo, ${bit1}, ${bit2}.`;
}
function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

async function main() {
  console.time('seed');
  // 1) Upsert marcas
  const brandMap = new Map<string, { id: string; code: string }>();
  for (const b of BRANDS) {
    const brand = await prisma.brand.upsert({
      where: { name: b.name },
      update: {},
      create: { name: b.name },
      select: { id: true },
    });
    brandMap.set(b.name, { id: brand.id, code: b.code });
  }

  // 2) 240 productos (24 por marca x 10 marcas)
  const TOTAL_PER_BRAND = 24;
  const productsData: {
    image: string;
    sku: string;
    title: string;
    description: string;
    price: string;
    brandId: string;
  }[] = [];

  for (const b of BRANDS) {
    const { id: brandId, code } = brandMap.get(b.name)!;

    for (let i = 1; i <= TOTAL_PER_BRAND; i++) {
      const sku = buildSku(code, i);
      const noun = pick(NOUNS);
      const pref = pick(TITLE_PREFIX);
      let title = `${pref} ${noun}`;

      if (Math.random() < 0.30) {
        title = makeTitleWithPalindrome(title);
      }

      let description = `${capitalize(noun)} ${pick(DESCR_BITS)}. ${capitalize(pick(DESCR_BITS))}.`;
      if (Math.random() < 0.30) {
        description = makeDescWithPalindrome();
      }

      productsData.push({
        image: realImageUrl(sku, noun),
        sku,
        title,
        description,
        price: randomPriceCOP(),
        brandId,
      });
    }
  }

  // 3) Títulos forzados palíndromos (exact match)
  const forcedPalTitles = [
    'Reconocer','Radar','Level','Oso','Ana','Racecar','Salas','Somos','Anita lava la tina',
  ];
  const firstBrand = brandMap.values().next().value as { id: string; code: string };
  const existingCount = productsData.length;

  forcedPalTitles.forEach((t, idx) => {
    const sku = buildSku(firstBrand.code, existingCount + idx + 1);
    const noun = pick(NOUNS);
    productsData.push({
      image: realImageUrl(sku, noun),
      sku,
      title: t,
      description: 'Producto con título palíndromo exacto para probar coincidencia exacta y descuento.',
      price: randomPriceCOP(),
      brandId: firstBrand.id,
    });
  });

  // 4) Inserta en lotes
  const BATCH = 100;
  for (let i = 0; i < productsData.length; i += BATCH) {
    const slice = productsData.slice(i, i + BATCH);
    await prisma.product.createMany({ data: slice, skipDuplicates: true });
    console.log(`insertados ${Math.min(i + BATCH, productsData.length)} / ${productsData.length}`);
  }

  console.timeEnd('seed');
}

main()
  .then(async () => {
    console.log('✅ Seed completado');
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seed con error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
