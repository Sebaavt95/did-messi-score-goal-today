# Did Messi score a goal today?

## Objetivo

La aplicación permite consultar todos los goles convertidos por Lionel Messi a lo largo de su carrera.

Casos de uso principales:

1. Al ingresar a la aplicación, mostrar los goles convertidos por Messi en la fecha actual (mismo día y mes, sin importar el año).
2. Buscar una fecha específica desde un calendario.
3. Mostrar todos los goles convertidos en esa fecha.
4. Mostrar días con goles resaltados en un calendario.

## Stack obligatorio

Monorepo

Utilizar un monorepo con npm workspaces.

Estructura deseada:

´´´
├── frontend/
├── backend/
│
├── packages/
│
├── package.json
├── .gitignore
└── README.md
´´´

### Frontend

- React
- Vite
- JavaScript (NO TypeScript)
- React Router
- React Query (TanStack Query)
- React Day Picker para calendario

### Backend

- Hono
- JavaScript (NO TypeScript)
- Node.js

### Base de datos

- Supabase PostgreSQL

Acceso a datos

- Cliente oficial de Supabase
- NO usar Prisma
- NO usar Drizzle
- NO usar ORM

Fuente de datos

Los datos serán importados desde: `https://messistats.com/en/goals/0/0/all/0/0/0/t/all/all/all/0/0/1`

Preparar el proyecto para soportar scripts de importación y actualización.

#### Diseño de base de datos

Crear las tablas SQL necesarias.

`matches`

Campos:

- id UUID PRIMARY KEY
- match_date DATE NOT NULL
- season VARCHAR(20) NOT NULL
- competition VARCHAR(100) NOT NULL
- team VARCHAR(100) NOT NULL
- opponent VARCHAR(100) NOT NULL
- final_score VARCHAR(20) NOT NULL
- created_at TIMESTAMP DEFAULT NOW()

Índices:

- match_date
- season
- competition

`goals`

Campos:

- id UUID PRIMARY KEY
- match_id UUID REFERENCES matches(id)
- minute VARCHAR(10) NOT NULL
- goal_order INTEGER
- created_at TIMESTAMP DEFAULT NOW()

Relación:

- Un partido tiene muchos goles.
- Un gol pertenece a un partido.

## Backend structure

Estructura deseada:

```
backend/
│
├── src/
│ ├── routes/
│ ├── services/
│ ├── db/
│ ├── validators/
│ ├── middleware/
│ ├── utils/
│ ├── app.js
│ └── server.js
│
├── scripts/
│ └── importMessiData.js
│
├── package.json
└── .env.example
```

Variables de entorno backend

```
PORT=3001
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

## API REST

`GET /api/health`

Respuesta:

```json
{
  "status": "ok"
}
```

`GET /api/today`

Devuelve todos los goles convertidos por Messi en el día y mes actuales.

Ejemplo:

```json
{
"date": "06-22",
"count": 2,
"matches": [...]
}
```

GET /api/calendar?year=YYYY

Ejemplo:

GET /api/calendar?year=2012

Respuesta:

{
"year": 2012,
"dates": [
"2012-03-20",
"2012-03-24",
"2012-03-31"
]
}

Las fechas deben ser únicas.

`GET /api/stats`

Respuesta:

```json
{
  "totalGoals": 0,
  "totalMatchesWithGoals": 0,
  "firstGoalDate": "",
  "lastGoalDate": ""
}
```

### Script de importación

Crear:

`backend/scripts/importMessiData.js`

Objetivos:

- Obtener los datos desde MessiStats.
- Transformarlos.
- Insertarlos en Supabase.
- Evitar duplicados.
- Ser idempotente.
- Poder ejecutarse múltiples veces sin generar registros repetidos.

Agregar script npm:

`npm run import-data`

## Frontend structure

Estructura deseada:

```
frontend/
│
├── src/
│ ├── api/
│ ├── components/
│ ├── pages/
│ ├── hooks/
│ ├── services/
│ ├── router/
│ └── App.jsx
│
├── package.json
└── vite.config.js
```

### Pantalla principal

Al abrir la aplicación:

- Mostrar la fecha actual.
- Mostrar goles convertidos en esa fecha histórica.
- Mostrar mensaje cuando no existan goles.

Ejemplo:

22 de junio
Messi convirtió 2 goles un día como hoy.

o

22 de junio
Messi no convirtió goles en esta fecha.

#### Calendario

Implementar calendario utilizando React Day Picker.

Requisitos:

- Permitir seleccionar una fecha.
- Consultar la API.
- Mostrar los goles encontrados.
- Resaltar días con goles.

## Calidad

Requisitos obligatorios:

- JavaScript puro (NO TypeScript).
- ES Modules.
- Código limpio y mantenible.
- Separación entre rutas, servicios y acceso a datos.
- Manejo centralizado de errores.
- Validación de requests con Zod.
- README completo.
- Scripts npm funcionales.
- Comentarios solo cuando aporten valor.

Entregables

Generar:

1. Estructura completa del monorepo.
2. `package.json` raíz con workspaces.
3. `package.json` del frontend.
4. `package.json` del backend.
5. SQL completo para Supabase.
6. Backend completo con Hono.
7. Cliente Supabase.
8. Script de importación.
9. Frontend base conectado al backend.
10. README detallado para instalación, desarrollo y despliegue.
11. Instrucciones para ejecutar todo localmente con un solo comando.
