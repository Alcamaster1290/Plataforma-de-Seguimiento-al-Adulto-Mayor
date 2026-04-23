# Sistema de cuidado en casa

MVP navegable de continuidad de cuidados para seguimiento longitudinal entre médico responsable, cuidadores y paciente. Pensado como piloto comercial Healthtech B2B2C.

## Stack

- **Next.js 16** — App Router, RSC
- **TypeScript** — strict mode
- **Tailwind CSS v4**
- **Anthropic Claude** — chat clínico, análisis de evaluaciones, sugerencias de seguimiento y generación de reportes
- **localStorage** — persistencia de estado demo (sin backend externo)

## Requisitos

```bash
cp .env.example .env.local
# Agregar ANTHROPIC_API_KEY obtenida en https://console.anthropic.com/
```

## Cómo correr

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

## Flujo demo recomendado

1. Entrar a `/` y seleccionar un rol desde las tarjetas.
2. **Médico** → Dashboard → revisar indicadores clicables → abrir ficha de paciente → chat IA → registrar seguimiento.
3. **Cuidador** → Dashboard → Tareas → abrir paciente → registro rápido de incidencia.
4. **Paciente** → Inicio → Indicaciones → Reporte rápido.
5. Usar `Reiniciar demo local` en la portada para volver al dataset base.

## Rutas principales

| Rol | Ruta |
|-----|------|
| Médico | `/doctor/dashboard` |
| | `/doctor/patients` |
| | `/doctor/patients/[id]` |
| | `/doctor/assessments/[id]` |
| | `/doctor/follow-up/[id]` |
| Cuidador | `/caregiver/dashboard` |
| | `/caregiver/patients/[id]` |
| | `/caregiver/tasks` |
| | `/caregiver/report/[id]` |
| Paciente | `/patient/home` |
| | `/patient/instructions` |
| | `/patient/report` |

## API Routes (IA)

| Endpoint | Descripción |
|----------|-------------|
| `POST /api/chat` | Chat clínico contextual del médico |
| `POST /api/assessments/analyze` | Análisis IA de evaluación funcional |
| `POST /api/follow-ups/suggest` | Sugerencias de plan de seguimiento |
| `POST /api/reports/generate` | Generación de reporte de incidencia |

## Estado demo

- Seed estructurada en `src/lib/data/` con 8 pacientes, médicos y cuidadores.
- Estado mutable persistido en `localStorage` bajo la clave `adulto-mayor-mvp-demo-v1`.
- `Reiniciar demo local` en la portada restaura el dataset base.

## Estructura técnica

```
src/
├── app/              # Rutas App Router + API routes
├── components/
│   ├── ai/           # PatientChatPanel (chat Claude)
│   ├── doctor/       # Vistas del rol médico
│   ├── caregiver/    # Vistas del rol cuidador
│   ├── patient/      # Vistas del rol paciente
│   ├── shared/       # Widgets reutilizables, demo-entry
│   ├── layout/       # RoleShell, AppProviders
│   └── ui/           # Primitivos UI (Button, Panel, Badge, StatCard…)
└── lib/
    ├── ai/           # Cliente Anthropic + prompts del sistema
    ├── data/         # Seeds normalizadas
    ├── demo-state/   # Provider localStorage + tipos
    ├── domain/       # Tipos de dominio + etiquetas
    ├── selectors/    # Queries y view models
    └── utils/        # cn, format, id
```

## Fase 2 preparada

La UI y la capa de datos están desacopladas. Sustituir el adapter demo por autenticación real, API REST y Postgres no requiere reescribir pantallas.
