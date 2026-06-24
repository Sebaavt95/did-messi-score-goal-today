# Messi convirtió un gol hoy? — Messi Goal Tracker

Consultá todos los goles de Lionel Messi a lo largo de su carrera. Una SPA que responde una pregunta simple: **¿convirtió un gol hoy?**

🌐 **Producción**: [did-messi-score-goal-today.netlify.app](https://did-messi-score-goal-today.netlify.app/)

## Stack

| Capa | Tecnología |
|-------|------------|
| **Frontend** | React 18, Vite, TanStack Query v5, react-day-picker, react-router-dom v6, Lucide |
| **Backend** | Hono 4, @hono/node-server, Zod |
| **DB** | Supabase PostgreSQL |
| **Infra** | npm workspaces, concurrently |

## Requisitos

- **Node.js 20+** (usá [nvm](https://github.com/nvm-sh/nvm) si tenés otra versión)
- Una cuenta gratuita en [Supabase](https://supabase.com)

## Configuración inicial

### 1. Base de datos

1. Creá un proyecto en [Supabase](https://supabase.com).
2. Andá a **SQL Editor**, pegá el contenido de `backend/src/db/schema.sql` y ejecutalo.
   Esto crea las tablas `matches` y `goals` con índices y constraints únicos para upserts idempotentes.
3. Andá a **Project Settings → API** y copiá estas credenciales:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

### 2. Variables de entorno

```bash
cp backend/.env.example backend/.env
```

Completá las tres variables de Supabase en `backend/.env`.

### 3. Instalación

```bash
npm install
```

### 4. Importar datos

Esto scrapea [messistats.com](https://messistats.com) y guarda todos los goles en Supabase:

```bash
npm run import-data -w backend
```

Son ~600 partidos, tarda unos minutos porque usa upserts individuales.

## Desarrollo

Un solo comando arranca backend y frontend simultáneamente:

```bash
npm run dev
```

- **Frontend** → `http://localhost:5173`
- **Backend** → `http://localhost:3001`

### Por separado

```bash
# Solo backend
npm run dev -w backend

# Solo frontend
npm run dev -w frontend
```

### Build de producción

```bash
npm run build -w frontend
```

Genera el frontend estático en `frontend/dist/`.

## Scripts

| Script | Descripción |
|--------|-------------|
| `npm run import-data -w backend` | Scrapea messistats.com y upserta en Supabase |

## Despliegue

### Frontend (estático)

Deployado en **Netlify**: [did-messi-score-goal-today.netlify.app](https://did-messi-score-goal-today.netlify.app/)

El build de Vite genera archivos estáticos que podés hostear en:

- **[Vercel](https://vercel.com)**: conectá el repo, elegí `frontend/` como root, `build` → `npm run build`, `output` → `dist`.
- **[Netlify](https://netlify.com)**: mismo approach.
- **Cualquier CDN**: serví `frontend/dist/` como static site.

Configurá la variable de entorno `VITE_API_URL` con la URL del backend en producción.

### Backend (Node.js)

El backend corre con Node.js 20+ nativo (sin frameworks de servidor):

- **[Render](https://render.com)**: conectá el repo, root → `backend/`, start → `npm run start`.
- **[Fly.io](https://fly.io)**: usá `fly launch` desde `backend/` con `cmd = "node src/server.js"`.
- **Cualquier VPS**: `node --env-file=.env backend/src/server.js`.

No olvidés setear las mismas variables de entorno (`SUPABASE_*`) en el entorno de producción.

### Base de datos

La base de datos ya está en Supabase. No necesita migraciones adicionales — el schema está en `schema.sql` para referencia y replicación.
