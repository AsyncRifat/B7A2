import fs from 'fs';
import path from 'path';
import { pool } from '../config/database';

const run = async (): Promise<void> => {
  const schemaPath = path.join(__dirname, '../../database/schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf-8');

  await pool.query(schema);
  console.log('Database schema initialized successfully');
  await pool.end();
};

run().catch((error: Error) => {
  console.error('Failed to initialize database:', error.message);
  process.exit(1);
});
