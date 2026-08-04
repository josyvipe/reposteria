import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://ffplsmvweequhfgwwtam.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmcGxzbXZ3ZWVxdWhmZ3d3dGFtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MDQyODg4MywiZXhwIjoyMDk2MDA0ODgzfQ.U1GXS_gjCjTSrs9DvnW7m1nkPoKIjjQdwzKkf9lsrLk'
);

const sql = `ALTER TABLE products ADD COLUMN IF NOT EXISTS ingredients TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS size_options JSONB DEFAULT NULL;`;

const { data, error } = await supabase.rpc('exec_sql', { query: sql });
if (error) {
  console.log('RPC failed:', error.message);
  console.log('\nCreate this function first in Supabase SQL Editor:\n');
  console.log(`CREATE OR REPLACE FUNCTION exec_sql(query text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$ BEGIN EXECUTE query; END; $$;`);
  process.exit(1);
}
console.log('Columns added successfully:', data);
