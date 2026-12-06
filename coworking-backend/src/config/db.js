import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config(); // lee las variables del archivo .env

const { Pool } = pg;

export const db = new Pool({
  connectionString: process.env.DATABASE_URL
});
