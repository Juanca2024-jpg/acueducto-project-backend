#!/usr/bin/env node
/**
 * generate-env.mjs
 * Cross-platform (Windows/macOS/Linux) script to create an .env file.
 *
 * Usage:
 *   node generate-env.mjs                    # creates .env.development if not exists
 *   node generate-env.mjs --file .env        # creates .env
 *   node generate-env.mjs --force            # overwrite if exists
 *   node generate-env.mjs --file .env --force
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const args = process.argv.slice(2);
let file = '.env.development';
let force = false;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--file') {
    file = args[i + 1] ?? '.env.development';
    i++;
  } else if (a === '--force') {
    force = true;
  } else if (a === '-h' || a === '--help') {
    console.log(`Usage: node ${path.basename(__filename)} [--file <path>] [--force]`);
    process.exit(0);
  }
}

const target = path.resolve(process.cwd(), file);
if (fs.existsSync(target) && !force) {
  console.error(`⚠️  File '${target}' already exists. Use --force to overwrite.`);
  process.exit(1);
}

const content = `# === App config ===
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/prueba

PORT=8001
NODE_ENV=development

# === PostgreSQL Docker container environment variables ===
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=prueba

# === CORS ===
CORS_ORIGIN=*
`;

// ensure directory exists
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, content, { encoding: 'utf8' });

console.log(`✅ Env file created at: ${target}`);
