# CRM Backend

Backend de la prueba técnica Mini CRM. NestJS + Prisma + SQL Server.

## Setup

```bash
npm install
cp .env.example .env
# edita .env con tu connection string y claves
npx prisma migrate deploy
npm run start:dev
```

La app corre en `http://localhost:3000` y el Swagger en `http://localhost:3000/api/docs`.

## Variables de entorno

Mira `.env.example`, son 6 variables. Lo más importante:

- `ENCRYPTION_KEY` — debe tener exactamente 32 caracteres
- `JWT_REFRESH_SECRET` — usa algo distinto al `JWT_SECRET`

## Migraciones

```bash
npx prisma migrate deploy     # aplica migraciones existentes (producción)
npx prisma migrate dev        # genera y aplica en desarrollo
npx prisma migrate status     # ver estado
```

## Credenciales demo

Registra los usuarios con `POST /auth/register` y luego sube el rol del admin en la BD:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@demo.com';
```

- admin: `admin@demo.com` / `Admin1234#`
- user: `user@demo.com` / `User1234#`

## Cifrado

Los campos `direccion`, `documentoFiscal` (customers) y `notasInternas` (orders) se cifran con **AES-256-GCM** antes de guardar en BD.

Cada registro usa un IV de 12 bytes aleatorio generado en el momento del cifrado, así dos inserciones del mismo valor no producen el mismo ciphertext. Lo que se guarda en BD tiene el formato `iv:authTag:ciphertext` (todo en hex).

La clave nunca está hardcodeada, viene de `ENCRYPTION_KEY` en `.env`.

## JWT

Access token expira en 15 min. El login también devuelve un refresh token (7 días, firmado con secreto separado) que puedes usar en `POST /auth/refresh` para obtener un nuevo access token sin volver a loguearte.

Claims incluidos: `sub`, `email`, `role`, `nombre`.

## Roles

- `ADMIN`: CRUD completo, puede cancelar órdenes y ve `notasInternas`.
- `USER`: puede leer y crear, no puede borrar clientes ni cancelar órdenes.
