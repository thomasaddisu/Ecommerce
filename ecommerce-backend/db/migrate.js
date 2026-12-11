import 'dotenv/config';
import path from 'path';
import { DataTypes } from 'sequelize';
import { fileURLToPath } from 'url';
import { sequelize, saveDatabaseToFile } from '../models/index.js';
import * as migration001 from './migrations/001_initial_schema.js';
import * as migration002 from './migrations/002_add_users_and_scoping.js';

const migrations = [migration001, migration002];

export async function runMigrations() {
  const queryInterface = sequelize.getQueryInterface();
  const tables = await queryInterface.showAllTables();
  const hasMetaTable = tables
    .map((t) => (typeof t === 'string' ? t : t.tableName).toLowerCase())
    .includes('sequelizemeta');

  if (!hasMetaTable) {
    await queryInterface.createTable('SequelizeMeta', {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        primaryKey: true,
      },
    });
  }

  const rows = await sequelize.query('SELECT name FROM "SequelizeMeta"', {
    type: sequelize.QueryTypes.SELECT,
  });
  const applied = new Set(rows.map((r) => r.name));

  for (const migration of migrations) {
    if (applied.has(migration.name)) {
      continue;
    }
    await migration.up(queryInterface);
    await sequelize.query('INSERT INTO "SequelizeMeta" (name) VALUES (:name)', {
      replacements: { name: migration.name },
    });
    if (process.env.NODE_ENV !== 'test') {
      console.log(`Applied migration: ${migration.name}`);
    }
  }

  await saveDatabaseToFile();
}

const isDirectRun = process.argv[1] && path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);
if (isDirectRun) {
  runMigrations()
    .then(async () => {
      await sequelize.close();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Migration failed:', err);
      await sequelize.close();
      process.exit(1);
    });
}
