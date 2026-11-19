import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { testDbConnection } from './config/db.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  await testDbConnection();

  app.listen(PORT, () => {
    console.log(`🚀 Citizen Portal Backend running on http://localhost:${PORT}`);
    console.log(`📌 Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

startServer();
