# Backend

Proyecto **NestJS** con **PostgreSQL** (via **Prisma**), siguiendo **Arquitectura Hexagonal** y **documentado con TSDoc/TypeDoc**.

## 🚀 Stack
- **Runtime:** Node.js + NestJS
- **DB:** PostgreSQL (Docker) · ORM: Prisma
- **Arquitectura:** Hexagonal (puertos/adaptadores, casos de uso, dominio)
- **Docs:** Comentarios TSDoc + generación con TypeDoc

---

## 📦 Scripts útiles

- **Documentación:**  
  ```bash
  npm run docs
  ```
  > (alias “docs”)

- **Pruebas:**  
  ```bash
  npm run test
  ```
  > (alias “pruebas”)

- **Levantar Docker (DB, Backend.):**  
  ```bash
  npm run docker:dev
  ```
  > (alias “ejecutar docker”)

- **Generar `.env.development`:**  
  ```bash
  npm run env
  ```
  > (alias “generar .env.development”)

---

## 🛠 Requisitos
- Node.js LTS
- Docker + Docker Compose
- NPM

---

## ⚙️ Configuración inicial

1) **Variables de entorno**  
   Genera el archivo de entorno:
   ```bash
   npm run env
   ```
   Verifica/ajusta `DATABASE_URL` apuntando al Postgres del docker (p. ej. `postgresql://user:pass@localhost:5432/dbname?schema=public`).

2) **Instalar dependencias**
   ```bash
   npm install
   ```

---

## 🗄️ Base de datos (crear y preparar)

1) **Levanta los contenedores (PostgreSQL):**
   ```bash
   npm run docker:dev
   ```

2) **Aplicar schema Prisma**  
   Con la DB arriba, aplica el esquema (usa lo que tengas en el repo: migraciones o push directo):

   - Si tienes **migraciones**:
     ```bash
     npx prisma migrate deploy
     ```
     *(en desarrollo también puedes usar: `npx prisma migrate dev`)*

   - Si NO tienes migraciones y solo quieres reflejar el `schema.prisma`:
     ```bash
     npx prisma db push
     ```

3) **(Opcional) Generar cliente Prisma**
   ```bash
   npx prisma generate
   ```

4) **Seed de productos**  
   > **Después** de tener la BD creada desde el contenedor, ejecuta:
   ```bash
   npm run seed:products
   ```

---

## 🧪 Ejecutar pruebas
```bash
npm run test
# o en modo watch
npm run test:watch
```

---

## 📚 Documentación
Genera la documentación a partir de los comentarios TSDoc:
```bash
npm run docs
```
Salida en `./docs`.

---

## ▶️ Ejecutar la app
Desarrollo:
```bash
npm run start:dev
```

Producción (compilado):
```bash
npm run build
npm run start:prod
```