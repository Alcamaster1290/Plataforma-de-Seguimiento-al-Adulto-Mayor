import { z } from "zod";

const postgresUrlSchema = z
  .string()
  .trim()
  .regex(/^postgres(ql)?:\/\//i, "Debe ser una URL PostgreSQL valida.");

const rawServerEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  VERCEL: z.string().trim().optional(),
  DATABASE_URL: postgresUrlSchema.optional(),
  DIRECT_URL: postgresUrlSchema.optional(),
  POSTGRES_HOST: z.string().trim().min(1).default("localhost"),
  POSTGRES_PORT: z.coerce.number().int().positive().default(5432),
  POSTGRES_DB: z.string().trim().min(1).default("adulto_mayor"),
  POSTGRES_USER: z.string().trim().min(1).default("postgres"),
  POSTGRES_PASSWORD: z.string().trim().min(1).default("postgres"),
  INTERNAL_API_KEY: z.string().trim().min(16).optional(),
  ANTHROPIC_API_KEY: z.string().trim().min(10).optional(),
  WHATSAPP_ACCESS_TOKEN: z.string().trim().min(10).optional(),
  WHATSAPP_PHONE_NUMBER_ID: z.string().trim().regex(/^\d+$/).optional(),
  WHATSAPP_BUSINESS_ACCOUNT_ID: z.string().trim().regex(/^\d+$/).optional(),
  WHATSAPP_GRAPH_API_VERSION: z.string().trim().min(1).default("v22.0"),
  WHATSAPP_TEMPLATE_LANGUAGE: z.string().trim().min(2).default("es_PE"),
  WHATSAPP_TEMPLATE_CONFIRMATION_ATTENTION: z
    .string()
    .trim()
    .min(1)
    .default("confirmation_attention"),
  WHATSAPP_TEMPLATE_VISIT_REMINDER: z
    .string()
    .trim()
    .min(1)
    .default("visit_reminder"),
  WHATSAPP_TEMPLATE_POST_FOLLOW_UP: z
    .string()
    .trim()
    .min(1)
    .default("post_follow_up"),
});

export type AllowedWhatsappTemplateKey =
  | "confirmation_attention"
  | "visit_reminder"
  | "post_follow_up";

interface WhatsappTemplateConfig {
  providerTemplateName: string;
  language: string;
}

export interface ServerEnv {
  nodeEnv: "development" | "test" | "production";
  databaseUrl: string;
  directUrl: string;
  postgres: {
    host: string;
    port: number;
    db: string;
    user: string;
    password: string;
  };
  internalApiKey?: string;
  anthropicApiKey?: string;
  whatsappAccessToken?: string;
  whatsappPhoneNumberId?: string;
  whatsappBusinessAccountId?: string;
  whatsappGraphApiVersion: string;
  whatsappTemplates: Record<AllowedWhatsappTemplateKey, WhatsappTemplateConfig>;
}

let cachedEnv: ServerEnv | null = null;

function buildDatabaseUrl(raw: z.infer<typeof rawServerEnvSchema>) {
  return `postgresql://${encodeURIComponent(raw.POSTGRES_USER)}:${encodeURIComponent(
    raw.POSTGRES_PASSWORD,
  )}@${raw.POSTGRES_HOST}:${raw.POSTGRES_PORT}/${raw.POSTGRES_DB}?schema=public`;
}

function isLocalDatabaseUrl(value: string) {
  return /@(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?[/?]/i.test(value);
}

export function getServerEnv(): ServerEnv {
  if (cachedEnv) return cachedEnv;

  const raw = rawServerEnvSchema.parse(process.env);
  const databaseUrl = raw.DATABASE_URL ?? buildDatabaseUrl(raw);
  const directUrl = raw.DIRECT_URL ?? databaseUrl;
  const isVercelRuntime = raw.VERCEL === "1";

  if (isVercelRuntime) {
    if (!raw.DATABASE_URL) {
      throw new Error(
        "DATABASE_URL no esta configurada en Vercel. Vercel no puede conectarse a PostgreSQL local en localhost:5432; configura una base PostgreSQL remota y define DATABASE_URL y DIRECT_URL.",
      );
    }

    if (isLocalDatabaseUrl(databaseUrl) || isLocalDatabaseUrl(directUrl)) {
      throw new Error(
        "DATABASE_URL o DIRECT_URL apuntan a localhost en Vercel. Usa una base PostgreSQL remota accesible desde Vercel.",
      );
    }
  }

  cachedEnv = {
    nodeEnv: raw.NODE_ENV,
    databaseUrl,
    directUrl,
    postgres: {
      host: raw.POSTGRES_HOST,
      port: raw.POSTGRES_PORT,
      db: raw.POSTGRES_DB,
      user: raw.POSTGRES_USER,
      password: raw.POSTGRES_PASSWORD,
    },
    internalApiKey: raw.INTERNAL_API_KEY,
    anthropicApiKey: raw.ANTHROPIC_API_KEY,
    whatsappAccessToken: raw.WHATSAPP_ACCESS_TOKEN,
    whatsappPhoneNumberId: raw.WHATSAPP_PHONE_NUMBER_ID,
    whatsappBusinessAccountId: raw.WHATSAPP_BUSINESS_ACCOUNT_ID,
    whatsappGraphApiVersion: raw.WHATSAPP_GRAPH_API_VERSION,
    whatsappTemplates: {
      confirmation_attention: {
        providerTemplateName: raw.WHATSAPP_TEMPLATE_CONFIRMATION_ATTENTION,
        language: raw.WHATSAPP_TEMPLATE_LANGUAGE,
      },
      visit_reminder: {
        providerTemplateName: raw.WHATSAPP_TEMPLATE_VISIT_REMINDER,
        language: raw.WHATSAPP_TEMPLATE_LANGUAGE,
      },
      post_follow_up: {
        providerTemplateName: raw.WHATSAPP_TEMPLATE_POST_FOLLOW_UP,
        language: raw.WHATSAPP_TEMPLATE_LANGUAGE,
      },
    },
  };

  return cachedEnv;
}

export function requireAnthropicApiKey() {
  const apiKey = getServerEnv().anthropicApiKey;

  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY no esta configurada en el entorno del servidor.");
  }

  return apiKey;
}

export function requireInternalApiKey() {
  return getServerEnv().internalApiKey;
}

export function requireWhatsappConfig() {
  const env = getServerEnv();

  if (!env.whatsappAccessToken || !env.whatsappPhoneNumberId) {
    throw new Error(
      "WHATSAPP_ACCESS_TOKEN y WHATSAPP_PHONE_NUMBER_ID deben configurarse en el servidor.",
    );
  }

  return {
    accessToken: env.whatsappAccessToken,
    phoneNumberId: env.whatsappPhoneNumberId,
    businessAccountId: env.whatsappBusinessAccountId,
    graphApiVersion: env.whatsappGraphApiVersion,
    templates: env.whatsappTemplates,
  };
}
