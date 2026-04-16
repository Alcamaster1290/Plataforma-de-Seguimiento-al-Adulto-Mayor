import { AppError } from "@/lib/server/errors";

interface AnthropicLikeError {
  error?: {
    error?: {
      message?: string;
      type?: string;
    };
    message?: string;
  };
  message?: string;
  status?: number;
}

function resolveMessage(error: AnthropicLikeError) {
  return error.error?.error?.message ?? error.error?.message ?? error.message;
}

export function toAnthropicAppError(error: unknown) {
  const maybeAnthropicError = error as AnthropicLikeError;
  const message = resolveMessage(maybeAnthropicError);

  if (message?.includes("credit balance is too low")) {
    return new AppError(
      503,
      "La integracion con Anthropic no tiene credito disponible. El dataset demo es valido, pero el proveedor rechazo la generacion por saldo insuficiente.",
      "ANTHROPIC_BILLING_REQUIRED",
    );
  }

  if (message?.includes("api_key")) {
    return new AppError(
      401,
      "La clave de Anthropic no es valida o no esta habilitada para este entorno.",
      "ANTHROPIC_AUTH_ERROR",
    );
  }

  if (message?.trim()) {
    return new AppError(502, message, "ANTHROPIC_PROVIDER_ERROR");
  }

  return null;
}
