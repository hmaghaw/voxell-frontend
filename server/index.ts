// Frontend-only application with external API integration
import express from "express";
import { createServer } from "http";
import { setupVite } from "./vite";

const PORT = process.env.PORT || 5000;

async function main() {
  console.log('🚀 Starting frontend-only application...');
  console.log('🔗 All API calls go to external endpoints');
  
  const app = express();
  const server = createServer(app);
  
  await setupVite(app, server);
  
  server.listen(PORT, "0.0.0.0" as any, () => {
    console.log(`✅ Frontend running on http://0.0.0.0:${PORT}`);
    console.log('📄 Ready to connect to your external APIs');
  });
}

main().catch(console.error);