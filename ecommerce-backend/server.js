import 'dotenv/config';
import app from './app.js';
import { sequelize } from './models/index.js';
import { getJwtSecret } from './utils/jwt.js';
import { runMigrations } from './db/migrate.js';
import { seedDefaults } from './db/seed.js';

const PORT = process.env.PORT || 3000;

// Fail fast if required production configuration is missing
getJwtSecret();

await runMigrations();
await seedDefaults();

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

function shutdown(signal) {
  console.log(`${signal} received, shutting down gracefully...`);
  server.close(async () => {
    try {
      await sequelize.close();
      process.exit(0);
    } catch (err) {
      console.error('Error closing database connection:', err);
      process.exit(1);
    }
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
