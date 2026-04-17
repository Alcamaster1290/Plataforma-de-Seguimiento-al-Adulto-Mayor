# Plan — Refactor visual hacia temática de atención médica domiciliaria

**Objetivo único:** Que la Plataforma Peruana de Seguimiento al Adulto Mayor presente una identidad visual cálido-profesional coherente (landing público + dashboards internos) inspirada en el rubro de atención médica domiciliaria, sin perder densidad operativa en los paneles.

**Criterios de éxito (verificables):**
1. `/` muestra un landing comercial navegable con hero, servicios, testimonios, stats, FAQ, footer — y un acceso secundario a la demo de roles.
2. Los tres dashboards (médico, cuidador, paciente) heredan la nueva paleta cyan + verde salud y las nuevas tipografías, sin romper su estructura de datos ni flujos.
3. Lighthouse accesibilidad ≥ 95 en landing y en una página de cada rol.
4. Responsive verificado en 375 / 768 / 1024 / 1440 px.
5. Zero cambios en lógica de dominio, Prisma, API routes o stores. Este plan es **100% capa de presentación**.

---

## Decisiones ya tomadas (de la fase de brainstorming)

- **Alcance:** landing nuevo + refactor de dashboards (opción C).
- **Identidad:** inspirada, no calco. Paleta cyan + verde salud con toques cálidos (opción B, recomendación UI/UX Pro Max).
- **Contenido landing:** placeholders + demo data. Fotos por `<div>` con gradiente tintado o SVG ilustrado simple.
- **Stack:** Next.js 16 + Tailwind v4 + tokens `oklch` en `globals.css` vía `@theme inline`. No se introducen dependencias nuevas.

---

## Fase 0 — Preparación (1 commit)

Crear rama `feat/home-care-redesign` desde `main`. Todo el trabajo vive aquí hasta el merge final.

**Archivos tocados:** ninguno. Solo rama.

---

## Fase 1 — Sistema de diseño: tokens

**Por qué primero:** los dashboards y el landing consumen los mismos tokens CSS. Cambiar los tokens primero propaga el rebrand a toda la app sin tocar cada componente.

### 1.1 Reescribir `src/app/globals.css`

Mantener la estructura `@import "tailwindcss"` + `:root` + `@theme inline`. Reemplazar paleta y fondo:

**Paleta nueva (oklch, documentada contra la guía UI/UX Pro Max):**
- `--primary` → `oklch(0.58 0.09 205)` (cyan médico, ≈ #0891B2)
- `--primary-strong` → `oklch(0.42 0.08 210)` (hover / acentos fuertes)
- `--primary-soft` → `oklch(0.96 0.02 205)` (fondos tintados, badges)
- `--accent-cta` → `oklch(0.62 0.13 162)` (verde salud, ≈ #059669) — solo para CTA primario y botón WhatsApp
- `--warm` → `oklch(0.88 0.035 70)` (beige cálido tenue para secciones hero/testimonios)
- `--canvas` → `oklch(0.985 0.005 200)` (crema blanca casi blanca)
- `--surface` → `oklch(1 0 0)` (blanco puro, tarjetas)
- `--ink` → `oklch(0.24 0.03 230)` (azul carbón, texto principal)
- `--muted` → `oklch(0.5 0.018 220)` (texto secundario)
- `--border` → `oklch(0.9 0.012 210)`
- `--danger`, `--warning`, `--success` — conservar, solo reequilibrar croma si choca.

**Fondo del `body`:** sustituir el patrón punteado actual por un gradiente suave cálido-a-claro (`linear-gradient(180deg, color-mix(in oklab, var(--warm) 24%, white) 0%, var(--canvas) 40%)`). Sin puntos.

**Tipografías:** cambiar `src/app/layout.tsx`:
- `Source_Sans_3` → `Figtree` (mantener variable `--font-source-sans` renombrada a `--font-sans`).
- `Source_Serif_4` → `Noto_Sans` peso 500/700 como `--font-display`, o mantener un serif humanista si se prefiere calidez; dejar comentario `// TODO decidir` y elegir al ver render.

**Archivos tocados:**
- `src/app/globals.css` (reescritura completa del bloque `:root` y `body`).
- `src/app/layout.tsx` (cambiar imports de fuentes).

**Verificación Fase 1:** `npm run dev`, abrir `/` → ver que las páginas no explotan (los componentes viejos siguen usando `bg-accent-soft`, `text-accent-strong` etc.; como solo cambiamos el valor de los tokens, el estilo se actualiza automáticamente a la nueva paleta). Si algún componente se ve roto, anotarlo — se arregla en Fase 2.

---

## Fase 2 — Primitivos compartidos

### 2.1 Actualizar `src/components/ui/primitives.tsx`

**Botón:** añadir dos tonos nuevos sin romper los existentes:
- `primary`: reemplazar `bg-ink` por `bg-primary hover:bg-primary-strong text-white`. El botón primario deja de ser casi-negro, pasa a cyan médico.
- Nuevo tono `cta`: `bg-accent-cta` + sombra verde tenue. Es el botón de acción comercial del landing (llamada / WhatsApp / "Contratar cuidado").
- Nuevo tono `whatsapp`: variante de `cta` con icono SVG de WhatsApp (añadir como prop opcional `icon?: ReactNode`).
- Conservar `secondary`, `ghost`, `danger` — solo cambian por los tokens.

**Panel:** conservar. El `bg-white/82` se ve bien sobre el nuevo canvas.

**Badge:** añadir tono `primary` (usa `--primary-soft` + `--primary-strong`). El actual `accent` se mapea al mismo.

**Nuevo primitivo `ServiceCard`:** tarjeta de servicio del landing. Props: `icon`, `title`, `description`, `href`. Imagen/icono superior en contenedor `rounded-2xl bg-primary-soft` de altura fija, bajo el patrón de enfermeras24horas. Exportar desde `primitives.tsx`.

**Nuevo primitivo `SectionHeader`:** `eyebrow` + `title` (display serif/Figtree 700) + `description`. Para reusar en todas las secciones del landing y como encabezado de panel en dashboards.

**Archivos tocados:**
- `src/components/ui/primitives.tsx` (añadir tonos de Button + `ServiceCard` + `SectionHeader`; no eliminar nada).

**Verificación Fase 2:** navegar manualmente a `/doctor/dashboard`, `/caregiver/dashboard`, `/patient/home`. Todo debe seguir funcionando con botones ahora cyan en lugar de azul-carbón. Ningún layout roto.

---

## Fase 3 — Landing público en `/`

### 3.1 Mover el selector de roles actual

- Crear `src/app/acceso/page.tsx` que re-exporta `DemoEntry` (contenido actual de `/`).
- `DemoEntry` (`src/components/shared/demo-entry.tsx`) se mantiene intacto; solo se monta en otra ruta. Esto preserva toda la lógica de Zustand demo intacta.

### 3.2 Nuevo `src/app/page.tsx` — landing comercial

Componente servidor por defecto (sin `"use client"`). Composición de secciones en orden:

1. **Navbar sticky translúcido** (componente nuevo `src/components/landing/navbar.tsx`, client — porque el menú móvil requiere state): logo textual "Plataforma Peruana de Seguimiento al Adulto Mayor", links de ancla (`#servicios`, `#como-funciona`, `#testimonios`, `#preguntas`), CTA derecha con botón `cta` "Acceso profesional" que apunta a `/acceso`.
2. **Hero** (`src/components/landing/hero.tsx`): grid 2 columnas desktop, 1 columna móvil. Izquierda: eyebrow "Atención domiciliaria integral", h1 display 4xl/6xl, párrafo, dos botones (`cta` "Agendar valoración" + `secondary` "Conocer el servicio"). Derecha: bloque visual placeholder — `<div>` con gradiente `from-primary-soft via-warm/40 to-white`, bordes redondeados, dentro una "tarjeta flotante" con icon heroicon "HeartPulse" + texto "Seguimiento continuo".
3. **Stats** (`src/components/landing/stats.tsx`): tres cifras en línea, tipo "+3000 pacientes", "5+ años", "30+ profesionales". Números grandes display. Fondo `bg-primary-soft/60`.
4. **Servicios** (`src/components/landing/services.tsx`): `SectionHeader` + grid 3 columnas desktop / 2 tablet / 1 móvil. 9 `ServiceCard` con servicios placeholder (valoración geriátrica, control de medicación, rehabilitación domiciliaria, acompañamiento, aseo y confort, heridas y curaciones, nutrición asistida, terapia ocupacional, telemonitoreo). Cada `ServiceCard` usa icono `lucide` — si no está instalado, improvisar con SVG inline en `primitives.tsx`.
5. **Cómo funciona** (`src/components/landing/how-it-works.tsx`): 3 pasos horizontales numerados (01 Valoración · 02 Plan personalizado · 03 Seguimiento 24/7). Cada paso es una `Panel` compacta.
6. **Testimonios** (`src/components/landing/testimonials.tsx`): 3 cards placeholder con avatar circular (gradient), nombre ficticio, relación con paciente, testimonio, rating de 5 estrellas (SVG).
7. **FAQ** (`src/components/landing/faq.tsx`): `<details>` nativo (ya deshabilitado el marker en `globals.css`), 5 preguntas placeholder. Server component.
8. **CTA final** (`src/components/landing/cta-final.tsx`): Panel ancho, bg `primary-soft` con gradiente cálido, título "¿Necesita cuidado domiciliario hoy?", dos botones (`cta` WhatsApp + `secondary` "Llamar ahora"). Links `wa.me` y `tel:` con números placeholder `+51 900 000 000`.
9. **Footer** (`src/components/landing/footer.tsx`): 4 columnas desktop (marca, servicios, empresa, contacto) + banda inferior con © año actual.

**Archivos creados:**
- `src/app/acceso/page.tsx`
- `src/components/landing/navbar.tsx`
- `src/components/landing/hero.tsx`
- `src/components/landing/stats.tsx`
- `src/components/landing/services.tsx`
- `src/components/landing/how-it-works.tsx`
- `src/components/landing/testimonials.tsx`
- `src/components/landing/faq.tsx`
- `src/components/landing/cta-final.tsx`
- `src/components/landing/footer.tsx`

**Archivos tocados:**
- `src/app/page.tsx` (reemplaza `DemoEntry` por composición del landing).

**Verificación Fase 3:**
- `/` carga el landing, scroll por las 9 secciones, CTAs no explotan (ancla o `tel:`/`wa.me` abren correctamente).
- `/acceso` sigue mostrando el selector de rol.
- Móvil 375px: navbar con hamburguesa, hero apila en una columna, servicios en una columna.
- `prefers-reduced-motion` respetado (no agregar animaciones `transform` automáticas; solo `transition` en hover).

---

## Fase 4 — Propagación a dashboards

**Principio rector:** no rediseñamos los dashboards. Solo los **retintamos**. Se preserva densidad, jerarquía, toda la UX existente. El único cambio estructural permitido es reemplazar acentos visuales huérfanos por tokens.

### 4.1 `src/components/layout/role-shell.tsx`

- Reemplazar `bg-ink text-white` del link activo por `bg-primary text-white` (el azul-carbón pasa a cyan).
- En `roleMeta`: cambiar `surface: "bg-accent-soft"` (doctor) → `bg-primary-soft`. Para cuidador usar `bg-warm/40` (toque cálido distintivo). Para paciente usar `bg-primary-soft/70`.
- Botón "Demo roles" en sidebar pasa a decir "Inicio público" y apunta a `/`.

### 4.2 Barridos mínimos en páginas internas

Buscar usos huérfanos de `text-accent-strong`, `bg-accent-soft`, `border-accent` en `src/app/doctor/**`, `src/app/caregiver/**`, `src/app/patient/**` y reemplazar por los tokens equivalentes cuando choquen visualmente. Como los tokens ya fueron redefinidos en Fase 1, este paso es mayormente **auditivo** (abrir cada página, ver si algo se ve raro, solo ahí corregir).

**Archivos potenciales a tocar** (solo si la auditoría visual lo pide):
- `src/app/doctor/dashboard/page.tsx`
- `src/app/doctor/patients/page.tsx`
- `src/app/caregiver/dashboard/page.tsx`
- `src/app/caregiver/tasks/page.tsx`
- `src/app/patient/home/page.tsx`
- `src/app/patient/instructions/page.tsx`
- `src/app/patient/report/page.tsx`
- `src/components/doctor/*`, `src/components/caregiver/*`, `src/components/patient/*`

**Verificación Fase 4:**
- Los 3 dashboards conservan su estructura actual.
- Ningún componente pierde legibilidad (contraste texto/fondo ≥ 4.5:1 verificado con DevTools color picker).
- El botón primario ahora es cyan en todos lados de forma consistente.

---

## Fase 5 — Verificación final

### 5.1 Checklist UI/UX Pro Max (de la skill)

- [ ] Sin emojis como iconos (usar SVG heroicons o Lucide inline).
- [ ] `cursor-pointer` en todo elemento clickable.
- [ ] Hover con transición 150-300 ms.
- [ ] Light mode: contraste texto ≥ 4.5:1.
- [ ] Estados de focus visibles para navegación de teclado.
- [ ] `prefers-reduced-motion` respetado.
- [ ] Responsive probado en 375 / 768 / 1024 / 1440 px.

### 5.2 Lighthouse

- Ejecutar Lighthouse en `/`, `/doctor/dashboard`, `/caregiver/dashboard`, `/patient/home`.
- Meta: accesibilidad ≥ 95, performance ≥ 85 (el landing debe ser estático; los dashboards usan client components pesados, 85 es realista).

### 5.3 Smoke test funcional

- Ruta completa `/` → `/acceso` → seleccionar médico → ver dashboard → volver a `/`.
- Ruta completa `/` → `/acceso` → seleccionar paciente → registrar reporte rápido.
- `localStorage` persiste tras refresh (no lo rompimos).

---

## Mapa de commits sugerido

1. `feat(design): migrate tokens to home-care palette (cyan + health green + warm)` — Fase 1.
2. `feat(ui): add cta/whatsapp button tones and ServiceCard primitive` — Fase 2.
3. `refactor(routing): move demo role entry to /acceso` — Fase 3.1.
4. `feat(landing): add public marketing home at /` — Fase 3.2 (puede ser varios commits por sección si se prefiere).
5. `refactor(dashboards): retint role-shell and page surfaces with new tokens` — Fase 4.
6. `chore(a11y): pass lighthouse audit and fix contrast regressions` — Fase 5.

---

## Fuera de alcance (explícito)

- No se instalan dependencias nuevas (ni `lucide-react`, ni `framer-motion`, ni librerías de iconos). Iconos inline SVG o heroicons copiados como componentes.
- No se toca Prisma, schema, API routes, selectores, stores, lógica de IA.
- No se agrega login real, formularios de contacto funcionales, integración de WhatsApp Business API, ni CMS. Todo placeholder.
- No se internacionaliza. Contenido en español neutro.
- No se crea modo oscuro. Solo light mode bien pulido.
- No se refactoriza la arquitectura de componentes existente más allá de ajustar colores y añadir los nuevos primitivos.

---

## Riesgos conocidos

1. **Tailwind v4 + `@theme inline`:** si renombro `--font-source-sans` → `--font-sans`, hay que buscar todos los usos de `font-sans`/`font-display` en el código y confirmar que resuelven correctamente. Mitigación: conservar los nombres actuales de las CSS vars, solo cambiar el valor de la fuente inyectada.
2. **Color muted sobre `--warm`:** si el beige queda muy amarillo, el texto muted pierde contraste. Mitigación: afinar croma del `--warm` en la primera revisión visual; si aún falla, usarlo solo como acento, no como fondo de sección.
3. **Los dashboards usan `bg-ink text-white` para el item activo de nav**, que hoy es casi negro y se ve fuerte. Al pasar a cyan, el contraste baja. Mitigación: usar `bg-primary-strong` (la versión oscura del primario) en vez de `bg-primary` para el estado activo.
