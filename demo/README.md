# Fictional EnergiX AI database sample

**Synthetic data only — not actual user records or measured electricity usage.**

This example includes three fictional account IDs, three additional property records (plus each account's implicit default property), and 126 appliance usage estimates over 19–25 December 2026. Each fictional account has separate electricity tariff, budget and emission-factor settings. All entries use the `estimate` source.

| Fictional account | Extra property | Records |
| --- | --- | ---: |
| demo-fictional-001 | Demo Apartment | 42 |
| demo-fictional-002 | Demo Office | 42 |
| demo-fictional-003 | Demo Workshop | 42 |

## Create the local database (Windows, macOS or Linux)

1. Install Node.js 24 (Node 22.13+ also supports the SQLite API).
2. Clone or download this repository and open the folder in VS Code.
3. Open the terminal in the folder containing `package.json`.
4. Run:

```sh
node demo/create-demo-db.mjs
```

The script applies the application's migrations, inserts the synthetic rows from `seed.sql`, verifies their ownership mapping, and creates `demo/energix-demo.sqlite`. It refuses to overwrite an existing database. No package installation, API key, or cloud account is needed.

5. Open the resulting SQLite file using a local database viewer, for example DB Browser for SQLite, or execute SQL queries against it. The file is excluded from Git.

## Example analysis

```sql
SELECT user_id, property_id, SUM(watts * hours * qty / 1000.0) AS estimated_kwh
FROM device_entries
GROUP BY user_id, property_id;
```

The SQL demonstrates independent property and account records and estimates in kWh. It does not provide valid login IDs or passwords. The application's regular hosted authentication is unchanged, and the local Vite frontend is not connected to this sample SQLite file. Use this sample for database demonstrations, offline analysis, or tests, not as a production seed. Never copy real account records, credentials, or database exports into a public repository.
