import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = "APP_ERROR",
    public details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function badRequest(message: string, details?: unknown) {
  return new AppError(400, message, "BAD_REQUEST", details);
}

export function unauthorized(message = "No autorizado.") {
  return new AppError(401, message, "UNAUTHORIZED");
}

export function notFound(message: string) {
  return new AppError(404, message, "NOT_FOUND");
}

export function conflict(message: string, details?: unknown) {
  return new AppError(409, message, "CONFLICT", details);
}

export function whatsappTemplateMisconfigured(message: string, details?: unknown) {
  return new AppError(409, message, "WHATSAPP_TEMPLATE_MISCONFIGURED", details);
}

export function internalError(message = "Ocurrio un error interno.") {
  return new AppError(500, message, "INTERNAL_ERROR");
}

export function serviceUnavailable(message: string, details?: unknown) {
  return new AppError(503, message, "SERVICE_UNAVAILABLE", details);
}

export function parseRequestJson<T>(value: T | null) {
  if (value == null) {
    throw badRequest("El cuerpo del request es requerido.");
  }

  return value;
}

export function normalizeError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof ZodError) {
    return badRequest("La solicitud no cumple el contrato esperado.", error.flatten());
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return conflict("La operacion viola una restriccion unica.", error.meta);
    }

    if (error.code === "P2003") {
      return conflict("La operacion rompe una relacion requerida.", error.meta);
    }

    if (error.code === "P2025") {
      return notFound("La entidad solicitada no existe o ya no esta disponible.");
    }
  }

  if (error instanceof Error) {
    if (
      error.name === "PrismaClientInitializationError" &&
      /can't reach database server/i.test(error.message)
    ) {
      return serviceUnavailable(
        "La base de datos no es accesible desde el servidor. En Vercel configura DATABASE_URL y DIRECT_URL hacia una base PostgreSQL remota; localhost no funciona en produccion.",
      );
    }

    if (/DATABASE_URL no esta configurada en Vercel/i.test(error.message)) {
      return serviceUnavailable(error.message);
    }

    if (/DATABASE_URL o DIRECT_URL apuntan a localhost en Vercel/i.test(error.message)) {
      return serviceUnavailable(error.message);
    }

    return internalError(error.message);
  }

  return internalError();
}

export function handleRouteError(error: unknown) {
  const normalized = normalizeError(error);
  return NextResponse.json(
    {
      error: normalized.message,
      code: normalized.code,
      details: normalized.details ?? null,
    },
    { status: normalized.status },
  );
}
