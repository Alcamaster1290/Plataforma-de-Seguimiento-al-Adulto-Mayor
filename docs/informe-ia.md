# Informe tecnico: error en "Informe IA" con datos de ejemplo

## Resumen ejecutivo

El error observado en la seccion `Informe IA` no esta causado por el dataset demo del paciente. La causa real es externa al dominio clinico: la cuenta configurada para Anthropic no tiene credito disponible para ejecutar generaciones.

## Evidencia reproducida

- Se probo una llamada directa al SDK de Anthropic usando la misma `ANTHROPIC_API_KEY` y el mismo modelo configurado por la app.
- La API respondio con un rechazo del proveedor por saldo insuficiente.
- La ficha del paciente estaba enviando un `PatientProfileView` valido; el payload no era la causa del fallo.

## Causa raiz

La ruta anterior de `Informe IA` usaba streaming. Cuando Anthropic rechazaba la solicitud en medio de la apertura del stream, Next terminaba registrando un `failed to pipe response`, lo que degradaba el error visible en frontend y daba la impresion de que el problema podia venir de los datos de ejemplo.

En realidad:

1. El dataset demo es estructuralmente valido para `reportAiRequestSchema`.
2. El backend alcanzaba a construir la solicitud correctamente.
3. Anthropic rechazaba la generacion por billing.
4. El stream rompia la respuesta y ocultaba la causa legible.

## Cambio implementado

- La ruta `src/app/api/reports/generate/route.ts` ya no usa streaming para el informe.
- Ahora ejecuta la generacion de forma sincrona y devuelve JSON con `text`.
- Los errores del proveedor se traducen a mensajes legibles.
- Cuando Anthropic no tiene credito, la UI muestra una causa entendible en vez de un fallo de pipe o socket.

## Impacto funcional

- La ficha del medico ahora permite distinguir entre:
  - payload invalido
  - error de configuracion
  - error del proveedor
  - falta de credito en Anthropic

## Accion requerida para recuperar la funcion

- Recargar saldo o habilitar billing en la cuenta Anthropic asociada a `ANTHROPIC_API_KEY`.
- Volver a probar `Informe IA`.

## Riesgos residuales

- Otras funciones IA que siguen usando streaming pueden mostrar un error menos claro si Anthropic vuelve a rechazar la operacion.
- El problema de negocio real sigue siendo externo: mientras no haya credito, la generacion no podra completarse.
