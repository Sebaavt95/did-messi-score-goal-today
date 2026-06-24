# Did Messi score a goal today?

Consultá todos los goles convertidos por Lionel Messi a lo largo de su carrera.

## Stack

- **Monorepo** — npm workspaces
- **Frontend** — React + Vite
- **Backend** — Hono (Node.js)
- **DB** — Supabase PostgreSQL

## Requisitos

- Node.js 20+
- Una cuenta de Supabase (plan gratuito)

## Base de datos

1. Crear un proyecto en [Supabase](https://supabase.com).
2. Ir a **SQL Editor** y pegar el contenido de `backend/src/db/schema.sql`.
3. Ejecutar. Esto crea las tablas `matches` y `goals` con sus índices.
4. Desde **Project Settings → API** copiar las credenciales:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

## Instalación

```bash
npm install
```

## Desarrollo

```bash
# Backend
npm run dev -w backend

# Frontend
npm run dev -w frontend
```

## Scripts

```bash
# Importar datos desde MessiStats
npm run import-data -w backend
```

## Despliegue

Instrucciones próximamente.
