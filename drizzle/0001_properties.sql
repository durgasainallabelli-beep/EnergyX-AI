ALTER TABLE device_entries ADD COLUMN property_id TEXT NOT NULL DEFAULT 'default';
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS properties (
 id TEXT NOT NULL,
 user_id TEXT NOT NULL,
 name TEXT NOT NULL,
 kind TEXT NOT NULL,
 tariff REAL NOT NULL DEFAULT 8,
 budget REAL NOT NULL DEFAULT 1500,
 emission REAL NOT NULL DEFAULT 0.7,
 PRIMARY KEY (user_id,id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS entry_user_property_day ON device_entries(user_id,property_id,day);
