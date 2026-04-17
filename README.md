# Plataforma de Seguimiento del Adulto Mayor

MVP navegable de continuidad de cuidados para seguimiento longitudinal entre medico responsable, cuidadores y paciente. La UX actual se mantiene, pero la base tecnica ya incorpora PostgreSQL local con Prisma, migraciones reales, seed coherente con el dominio y envio seguro de WhatsApp solo desde servidor.

## Stack real

- Next.js 16 con App Router
- TypeScript
- Tailwind CSS v4
- Prisma 7 + PostgreSQL
- Docker Compose para entorno local
- `zod` para validacion formal server-side
- Cloud API de WhatsApp integrada solo del lado servidor

## Como correr

1. Instala dependencias:

```bash
npm install
```

2. Crea tu `.env.local` tomando `.env.example` como base.

3. Levanta PostgreSQL local:

```bash
npm run db:up
```

4. Aplica migraciones:

```bash
npx prisma migrate deploy
```

Para desarrollo tambien puedes usar:

```bash
npm run db:migrate
```

5. Carga la seed inicial:

```bash
npm run db:seed
```

6. Inicia Next.js:

```bash
npm run dev
```

Abrir `http://localhost:3000`.

## Variables de entorno

Minimas para desarrollo local:

- `POSTGRES_HOST`
- `POSTGRES_PORT`
- `POSTGRES_DB`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `DATABASE_URL`
- `DIRECT_URL`

Para funciones IA:

- `ANTHROPIC_API_KEY`

Para WhatsApp server-side:

- `INTERNAL_API_KEY`
- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`
- `WHATSAPP_BUSINESS_ACCOUNT_ID`
- `WHATSAPP_TEMPLATE_LANGUAGE`
- `WHATSAPP_TEMPLATE_CONFIRMATION_ATTENTION`
- `WHATSAPP_TEMPLATE_VISIT_REMINDER`
- `WHATSAPP_TEMPLATE_POST_FOLLOW_UP`

## Scripts utiles

- `npm run dev`
- `npm run build`
- `npm run lint`
- `npm run db:up`
- `npm run db:down`
- `npm run db:generate`
- `npm run db:migrate`
- `npm run db:seed`
- `npm run db:studio`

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

## Flujo demo recomendado

1. Entrar a `/`.
2. Abrir el rol `Medico`.
3. Revisar `Dashboard`, `Pacientes`, `Ficha` y `Registrar seguimiento`.
4. Crear una tarea o alerta.
5. Cambiar al rol `Cuidador` y revisar `Dashboard`, `Tareas` y `Registro rapido`.
6. Cambiar al rol `Paciente` y probar `Inicio`, `Indicaciones` y `Reporte rapido`.

## Estado de datos

- `DemoDataProvider` mantiene el contrato actual del frontend.
- La fuente de verdad de lectura pasa por `GET /api/app-state`, que reconstruye un `DemoStoreState` desde PostgreSQL mediante un mapper explicito.
- `localStorage` queda solo para sesion demo y fallback operativo si el backend no responde.
- Las mutaciones criticas ya persisten en PostgreSQL:
  - valoraciones
  - seguimientos
  - incidencias
  - autorreportes
  - tareas
  - alertas
  - mediciones
  - auditoria

## Estructura tecnica nueva

- `prisma/schema.prisma`: esquema relacional real
- `prisma/migrations`: migraciones SQL versionadas
- `prisma/seed.ts`: seed ejecutable
- `src/lib/server/db.ts`: Prisma Client server-side
- `src/lib/server/env.ts`: validacion de entorno
- `src/lib/server/demo-seed.ts`: seed reutilizable desde CLI y backend
- `src/lib/server/mappers/demo-store.ts`: mapper Prisma -> `DemoStoreState`
- `src/lib/server/operations.ts`: persistencia de flujos clinicos
- `src/lib/server/whatsapp.ts`: envio seguro a WhatsApp con auditoria
- `src/app/api/*`: endpoints tipados y validados con `zod`

## WhatsApp seguro

Endpoint disponible:

- `POST /api/whatsapp/send-template`
- `GET /api/whatsapp/template-status`

Reglas:

- Requiere `Authorization: Bearer <INTERNAL_API_KEY>`.
- No acepta templates arbitrarios.
- Usa `WHATSAPP_PHONE_NUMBER_ID` para envio y deja validado `WHATSAPP_BUSINESS_ACCOUNT_ID` para administracion futura, templates y webhooks.
- Antes de enviar, consulta el inventario de templates del WABA en Meta y falla cerrado si el contrato no coincide.
- Solo permite:
  - `confirmation_attention`
  - `visit_reminder`
  - `post_follow_up`
- El flujo del medico usa un contrato fijo:
  - `WHATSAPP_TEMPLATE_POST_FOLLOW_UP=post_follow_up`
  - `WHATSAPP_TEMPLATE_LANGUAGE=es_PE`
  - el template debe estar `APPROVED`
  - no debe exigir variables, header ni botones
- El token y el `phone number id` nunca salen al cliente.
- Cada envio queda persistido en `whatsapp_messages` con payload, respuesta del proveedor, estado y campos de auditoria.
- Si Meta no tiene un match exacto aprobado, el backend devuelve `409 WHATSAPP_TEMPLATE_MISCONFIGURED` con candidatos resumidos y tambien deja el fallo auditado en base de datos.

Ejemplo manual:

```bash
curl -X POST http://localhost:3000/api/whatsapp/send-template \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_INTERNAL_API_KEY" \
  -d '{
    "templateKey": "visit_reminder",
    "recipientRole": "patient",
    "recipientId": "patient-rosa",
    "patientId": "patient-rosa",
    "requestedByUserId": "user-doctor-mariana",
    "parameters": ["Rosa Huaman", "26 de marzo", "09:00 a. m."]
  }'
```

No se dispara automaticamente desde la UI en esta fase. El trigger queda manual y controlado.

Diagnostico interno:

```bash
curl http://localhost:3000/api/whatsapp/template-status \
  -H "Authorization: Bearer TU_INTERNAL_API_KEY"
```

Ese endpoint devuelve el nombre e idioma configurados, el WABA y phone number activos, si existe un match aprobado y los candidatos encontrados en Meta para depurar desalineaciones de template.

## Constraints duras incorporadas

- `users.email` unico
- `doctors.userId` unico
- `caregivers.userId` unico
- `patients.userId` unico
- `patient_clinical_summaries.patientId` unico
- `patient_caregivers(patientId, caregiverId)` unico
- `conditions.name` unico
- `medications(name, presentation)` unico
- `whatsapp_templates.templateKey` unico
- `whatsapp_templates.providerTemplateName` unico
- indice parcial para una sola asignacion activa por paciente
- indice parcial para un solo cuidador principal por paciente

## Que sigue en demo temporal

- No hay autenticacion real todavia.
- No hay webhook de WhatsApp.
- La UI sigue consumiendo el read model `DemoStoreState` por compatibilidad.
- El fallback local sigue existiendo para no romper la demo si la base no esta disponible.

## Preparado para fase 2

La arquitectura queda lista para:

- autenticacion real
- API/backend mas formal
- Railway PostgreSQL
- scoring de riesgo
- recordatorios automaticos
- PDF clinico
- multi-medico y multi-tenant liviano
