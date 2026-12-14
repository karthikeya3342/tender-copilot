import dotenv from "dotenv";
import path from "path";
import { z } from "zod";
if (process.env.NODE_ENV !== "production") {
    dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
    dotenv.config({ path: path.resolve(process.cwd(), "../.env.local") });
}
const envSchema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(4000),
    SUPABASE_URL: z
        .string()
        .url("SUPABASE_URL must be a valid URL")
        .default(process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""),
    SUPABASE_ANON_KEY: z
        .string()
        .min(1, "SUPABASE_ANON_KEY is required")
        .default(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, "SUPABASE_SERVICE_ROLE_KEY is required"),
    GOOGLE_AI_API_KEY: z.string().optional().default(""),
    ADMIN_EMAIL: z.string().email().default("karthikeya@askd.in"),
    CORS_ORIGIN: z
        .string()
        .default("http://localhost:5173,https://tender-copilot.askd.in,https://tender-copilot-xi.vercel.app"),
    UPSTASH_REDIS_REST_URL: z.string().url().optional(),
    UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
});
function loadEnv() {
    const parsed = envSchema.safeParse({
        NODE_ENV: process.env.NODE_ENV,
        PORT: process.env.PORT,
        SUPABASE_URL: process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
        SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
        GOOGLE_AI_API_KEY: process.env.GOOGLE_AI_API_KEY,
        ADMIN_EMAIL: process.env.ADMIN_EMAIL || undefined,
        CORS_ORIGIN: process.env.CORS_ORIGIN || undefined,
        UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL || undefined,
        UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN || undefined,
    });
    if (!parsed.success) {
        const issues = parsed.error.issues
            .map((i) => `${i.path.join(".")}: ${i.message}`)
            .join("; ");
        throw new Error(`Invalid environment configuration: ${issues}`);
    }
    return parsed.data;
}
export const env = loadEnv();
export const corsAllowlist = env.CORS_ORIGIN.split(",")
    .map((o) => o.trim())
    .filter(Boolean);
//# sourceMappingURL=env.js.map