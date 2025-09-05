import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

// Configure WebSocket for Neon with SSL support
class CustomWebSocket extends ws {
  constructor(url: string | URL, options?: any) {
    // For development, allow self-signed certificates
    const wsOptions = {
      ...options,
      rejectUnauthorized: false
    };
    super(url, wsOptions);
  }
}

neonConfig.webSocketConstructor = CustomWebSocket;
neonConfig.useSecureWebSocket = true;
neonConfig.pipelineConnect = false;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL
});
export const db = drizzle({ client: pool, schema });