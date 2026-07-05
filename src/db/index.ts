import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import path from "path";
import fs from "fs";

const dbDir = process.env.VERCEL ? "/tmp/are-you-dead" : path.join(process.cwd(), "data");
fs.mkdirSync(dbDir, { recursive: true });

const dbPath = path.join(dbDir, "app.db");

export const sqlite = new Database(dbPath);
sqlite.pragma("journal_mode = WAL");
initializeSchema();

export const db = drizzle(sqlite, { schema });

function initializeSchema() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id text PRIMARY KEY NOT NULL,
      name text NOT NULL,
      phone text NOT NULL UNIQUE,
      password_hash text NOT NULL,
      role text NOT NULL,
      created_at integer DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS elderly_profiles (
      id text PRIMARY KEY NOT NULL,
      user_id text NOT NULL REFERENCES users(id),
      self_care_level text NOT NULL,
      monthly_income real NOT NULL,
      address text,
      emergency_contact text,
      emergency_phone text,
      created_at integer DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS service_demands (
      id text PRIMARY KEY NOT NULL,
      elderly_id text NOT NULL REFERENCES elderly_profiles(id),
      service_type text NOT NULL,
      monthly_frequency integer NOT NULL,
      month text NOT NULL,
      created_at integer DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS health_records (
      id text PRIMARY KEY NOT NULL,
      elderly_id text NOT NULL REFERENCES elderly_profiles(id),
      blood_pressure text,
      heart_rate integer,
      blood_sugar real,
      temperature real,
      weight real,
      notes text,
      recorded_at integer DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS daily_checkins (
      id text PRIMARY KEY NOT NULL,
      elderly_id text NOT NULL REFERENCES elderly_profiles(id),
      checkin_date text NOT NULL,
      checkin_time integer DEFAULT (unixepoch()),
      source text NOT NULL
    );

    CREATE TABLE IF NOT EXISTS family_bindings (
      id text PRIMARY KEY NOT NULL,
      family_user_id text NOT NULL REFERENCES users(id),
      elderly_id text NOT NULL REFERENCES elderly_profiles(id),
      created_at integer DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS alerts (
      id text PRIMARY KEY NOT NULL,
      elderly_id text NOT NULL REFERENCES elderly_profiles(id),
      alert_type text NOT NULL,
      alert_date text NOT NULL,
      status text DEFAULT 'pending' NOT NULL,
      resolved_by text REFERENCES users(id),
      resolved_at integer,
      notes text,
      created_at integer DEFAULT (unixepoch())
    );
  `);
}
