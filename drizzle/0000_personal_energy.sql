CREATE TABLE IF NOT EXISTS profiles (
 user_id TEXT PRIMARY KEY,
 tariff REAL NOT NULL DEFAULT 8,
 budget REAL NOT NULL DEFAULT 1500,
 emission REAL NOT NULL DEFAULT 0.7
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS device_entries (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL,
 name TEXT NOT NULL,
 watts REAL NOT NULL,
 hours REAL NOT NULL,
 qty INTEGER NOT NULL,
 day TEXT NOT NULL,
 source TEXT NOT NULL,
 created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS entry_user_day ON device_entries(user_id,day);
