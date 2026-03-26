# Plataforma de Seguimiento del Adulto Mayor

MVP navegable de continuidad de cuidados para seguimiento longitudinal entre medico responsable, cuidadores y paciente.

## Stack

- Next.js 16
- App Router
- TypeScript
- Tailwind CSS v4
- Persistencia demo en `localStorage`

## Como correr

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

## Flujo demo recomendado

1. Entrar a `/`.
2. Abrir el rol `Medico`.
3. Revisar `Dashboard`, `Pacientes`, `Ficha` y `Registrar seguimiento`.
4. Crear una tarea o alerta.
5. Cambiar al rol `Cuidador` y revisar `Dashboard`, `Tareas` y `Registro rapido`.
6. Cambiar al rol `Paciente` y probar `Inicio`, `Indicaciones` y `Reporte rapido`.

## Rutas principales

- `/doctor/dashboard`
- `/doctor/patients`
- `/doctor/patients/[id]`
- `/doctor/assessments/[id]`
- `/doctor/follow-up/[id]`
- `/caregiver/dashboard`
- `/caregiver/patients/[id]`
- `/caregiver/tasks`
- `/caregiver/report/[id]`
- `/patient/home`
- `/patient/instructions`
- `/patient/report`

## Estado demo

- El MVP usa seed estructurada y un overlay persistente en `localStorage`.
- La clave local es `adulto-mayor-mvp-demo-v1`.
- Desde la portada `/` puedes usar `Reiniciar demo local` para volver al dataset base.

## Estructura tecnica

- `src/lib/domain`: tipos de dominio y etiquetas
- `src/lib/data`: seeds normalizadas
- `src/lib/demo-state`: provider y comandos demo persistentes
- `src/lib/selectors`: queries y view models
- `src/components`: layouts, vistas por rol y componentes reutilizables
- `src/app`: rutas App Router

## Fase 2 preparada

La UI y la capa de datos quedaron separadas para poder sustituir el adapter demo por autenticacion real, API y Postgres sin reescribir pantallas.
