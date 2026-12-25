import {openSync,closeSync,readFileSync,unlinkSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';

// Deliberately fixed LOCAL path. This script never contacts the hosted database.
const output = fileURLToPath(new URL('./energix-demo.sqlite',import.meta.url));
const migrations = ['../drizzle/0000_personal_energy.sql','../drizzle/0001_properties.sql','./seed.sql'];
let fd;
try {
  fd=openSync(output,'wx');
  closeSync(fd);
} catch(err) {
  if(err.code==='EEXIST') {
    console.error('Demo database already exists. Existing data was not overwritten. Rename or move it before generating another copy.');
    process.exit(1);
  }
  throw err;
}
let db;
try {
  db = new DatabaseSync(output);
  db.exec('BEGIN');
  for (const file of migrations) db.exec(readFileSync(new URL(file,import.meta.url),'utf8'));
  const counts = {
    fictionalAccounts: db.prepare('SELECT COUNT(*) AS n FROM profiles').get().n,
    additionalProperties: db.prepare('SELECT COUNT(*) AS n FROM properties').get().n,
    simulatedLogs: db.prepare('SELECT COUNT(*) AS n FROM device_entries').get().n
  };
  const invalid = db.prepare("SELECT COUNT(*) AS n FROM device_entries e WHERE e.source <> 'estimate' OR NOT EXISTS (SELECT 1 FROM profiles p WHERE p.user_id=e.user_id) OR (e.property_id <> 'default' AND NOT EXISTS (SELECT 1 FROM properties p WHERE p.id=e.property_id AND p.user_id=e.user_id))").get().n;
  if(counts.fictionalAccounts!==3 || counts.additionalProperties!==3 || counts.simulatedLogs!==126 || invalid!==0) throw Error('Unexpected demo data or invalid property mapping.');
  db.exec('COMMIT');
  db.close();
  db=undefined;
  console.log('Created local fictional database:',output);
  console.table(counts);
  console.log('No live data or identity accounts were created.');
} catch(err) {
  if(db) { try {db.close()} catch{} }
  unlinkSync(output);
  throw err;
}
