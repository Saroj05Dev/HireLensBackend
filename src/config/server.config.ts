// Here we'll be exporting server configuration settings

interface ServerConfig {
  PORT: number | string;
  MONGO_URL: string;
  JWT_ACCESS_SECRET: string | undefined;
  JWT_REFRESH_SECRET: string | undefined;
  FRONTEND_URL: string;
  BREVO_API_KEY: string | undefined;
  EMAIL_FROM: string;
  REDIS_URL: string | undefined;
}

// Use getters so process.env is read at call time, not at module load time.
// This ensures dotenv/tsx env injection has already populated process.env
// before any value is accessed.
export const SERVER_CONFIG: ServerConfig = {
  get PORT() { return process.env.PORT || 3000; },
  get MONGO_URL() { return process.env.MONGO_URL || "mongodb://localhost:27017/hire-lens"; },
  get JWT_ACCESS_SECRET() { return process.env.JWT_ACCESS_SECRET || ""; },
  get JWT_REFRESH_SECRET() { return process.env.JWT_REFRESH_SECRET || ""; },
  get FRONTEND_URL() { return process.env.FRONTEND_URL || "http://localhost:5173"; },
  get BREVO_API_KEY() { return process.env.BREVO_API_KEY || ""; },
  get EMAIL_FROM() { return process.env.EMAIL_FROM || "noreply@hirelens.app"; },
  get REDIS_URL() { return process.env.REDIS_URL || "redis://localhost:6379"; },
};