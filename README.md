# Mini CRM — Clientes y Órdenes

Full-stack CRM construido con NestJS, Vue 3 y SQL Server.

## Stack

- **Backend:** NestJS + Prisma + SQL Server
- **Frontend:** Vue 3 + Composition API + Pinia
- **Auth:** JWT (access + refresh token)
- **Cifrado:** AES-256-GCM

---

## Estructura del proyecto

```
mini-crm/
├── crm_backend/     # API REST con NestJS
└── crm_frontend/    # SPA con Vue 3
    └── MiniCRM/
```

---

## Instalación

### Requisitos
- Node.js >= 20
- SQL Server (local o remoto)
- npm

### Backend

```bash
cd crm_backend
npm install
cp .env.example .env
# Edita .env con tus credenciales de SQL Server
npx prisma db push
npm run start:dev
```

### Frontend

```bash
cd crm_frontend/MiniCRM
npm install
cp .env.example .env
npm run dev
```

---

## Variables de entorno

### Backend (`crm_backend/.env.example`)

```env
DATABASE_URL="sqlserver://localhost;database=minicrm;user=sa;password=TU_PASSWORD;trustServerCertificate=true"
JWT_SECRET=tu_jwt_secret_minimo_32_caracteres
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=tu_refresh_secret_minimo_32_caracteres
JWT_REFRESH_EXPIRES_IN=7d
ENCRYPTION_KEY=tu_encryption_key_de_32_caracteres_
PORT=3000
```

### Frontend (`crm_frontend/MiniCRM/.env.example`)

```env
VITE_API_URL=http://localhost:3000
```

---

## Migraciones

El proyecto usa Prisma con SQL Server. Pasos para inicializar la base de datos:

**1. Crear la base de datos en SSMS:**
```sql
CREATE DATABASE minicrm;
```

**2. Sincronizar el schema con Prisma:**
```bash
cd crm_backend
npx prisma db push
```

**3. Insertar usuario admin inicial:**
```sql
USE minicrm;
INSERT INTO dbo.[User] (email, password, nombre, role)
VALUES (
  'admin@minicrm.com',
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uQAfS/g.K',
  'Administrador',
  'ADMIN'
);
```

### Credenciales demo

| Campo | Valor |
|-------|-------|
| Email | `admin@minicrm.com` |
| Password | `password` |
| Rol | ADMIN |

---

## Cifrado AES-256-GCM

Los campos sensibles se cifran en base de datos antes de persistirse:

| Campo | Tabla |
|-------|-------|
| `direccion` | customers |
| `documentoFiscal` | customers |
| `notasInternas` | orders |

### Algoritmo

- **Algoritmo:** AES-256-GCM
- **IV/Nonce:** 12 bytes aleatorios generados por operación con `crypto.randomBytes(12)`
- **Auth Tag:** 16 bytes — garantiza integridad del dato cifrado
- **Formato almacenado en BD:** `iv_hex:authTag_hex:ciphertext_hex`
- **Clave:** 32 caracteres leídos desde variable de entorno `ENCRYPTION_KEY` — nunca hardcodeada

### Ejemplo del formato cifrado en BD

```
a1b2c3d4e5f60708090a0b0c:f1e2d3c4b5a6978869504132:9f8e7d6c5b4a3...
```

### Flujo de cifrado/descifrado

```
Dato plano  →  EncryptionService.encrypt()  →  BD (cifrado)
BD (cifrado)  →  EncryptionService.decrypt()  →  Dato plano  →  UI
```

### Rotación de clave (opcional)

Para rotar la clave de cifrado:
1. Leer todos los registros y descifrar con la clave actual
2. Actualizar `ENCRYPTION_KEY` en `.env`
3. Re-cifrar y guardar todos los registros con la nueva clave

---

## JWT

- **Algoritmo:** HS256
- **Claims incluidos:** `sub` (userId), `email`, `role`, `nombre`, `iat`, `exp`
- **Access token:** expira en 15 minutos
- **Refresh token:** expira en 7 días

### Endpoints de autenticación

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/auth/register` | Registro de usuario |
| POST | `/auth/login` | Login — devuelve `access_token` + `refresh_token` |
| POST | `/auth/refresh` | Renueva el access token con el refresh token |
| GET | `/auth/me` | Perfil del usuario autenticado |

---

## Roles y permisos

| Acción | ADMIN | USER |
|--------|-------|------|
| Leer clientes | ✅ | ✅ |
| Crear clientes | ✅ | ✅ |
| Editar clientes | ✅ | ✅ |
| Eliminar clientes | ✅ | ❌ |
| Leer órdenes | ✅ | ✅ |
| Crear órdenes | ✅ | ✅ |
| Cancelar órdenes | ✅ | ❌ |
| Ver notas internas | ✅ | ❌ |

---

## API Docs (Swagger)

Con el backend corriendo, accede a la documentación en:

```
http://localhost:3000/api/docs
```

---

## Seguridad implementada

- Helmet configurado para headers HTTP seguros
- CORS habilitado
- Rate limiting en todos los endpoints (10 req / 60 seg)
- Contraseñas hasheadas con bcrypt (10 rounds)
- Campos sensibles cifrados con AES-256-GCM
- JWT con expiración corta (15 min) + refresh token de 7 días
- Variables sensibles en `.env` — nunca en el código fuente
