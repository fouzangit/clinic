// Automatic Supabase Table Setup Script
// This will create the appointments table in your Supabase database

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function createAppointmentsTable() {
    console.log('Creating appointments table in Supabase...');

    const sqlQuery = `
    CREATE TABLE IF NOT EXISTS appointments (
      id BIGSERIAL PRIMARY KEY,
      date DATE NOT NULL,
      time TEXT NOT NULL,
      patient_name TEXT NOT NULL,
      patient_phone TEXT NOT NULL,
      booked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_appointments_date_time ON appointments(date, time);

    ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS "Allow all operations on appointments" ON appointments;
    CREATE POLICY "Allow all operations on appointments"
    ON appointments
    FOR ALL
    USING (true)
    WITH CHECK (true);
  `;

    try {
        // Execute the SQL using Supabase's RPC or direct query
        const { data, error } = await supabase.rpc('exec_sql', { query: sqlQuery });

        if (error) {
            console.error('❌ Error creating table:', error.message);
            console.log('\n⚠️  The RPC method might not be available.');
            console.log('Please create the table manually using the Supabase dashboard:');
            console.log('1. Go to: https://app.supabase.com/project/arvzhxnmziuxxjnnlntt/sql');
            console.log('2. Copy the SQL from supabase_setup.sql');
            console.log('3. Paste and click RUN\n');
            return false;
        }

        console.log('✅ Table created successfully!');
        return true;
    } catch (err) {
        console.error('❌ Failed to create table:', err.message);
        console.log('\n📝 Manual setup required:');
        console.log('1. Go to: https://app.supabase.com/project/arvzhxnmziuxxjnnlntt/sql');
        console.log('2. Copy the SQL from supabase_setup.sql');
        console.log('3. Paste and click RUN\n');
        return false;
    }
}

// Test connection and create table
async function main() {
    console.log('🔌 Testing Supabase connection...');
    console.log(`URL: ${process.env.SUPABASE_URL}\n`);

    // Try to query existing tables to verify connection
    const { data, error } = await supabase
        .from('appointments')
        .select('count')
        .limit(0);

    if (error && error.code === '42P01') {
        console.log('✅ Connected to Supabase');
        console.log('ℹ️  Table does not exist yet (expected)\n');
        await createAppointmentsTable();
    } else if (error) {
        console.log('⚠️  Connection issue:', error.message);
        console.log('\nPlease create the table manually:');
        console.log('1. Go to: https://app.supabase.com/project/arvzhxnmziuxxjnnlntt/sql');
        console.log('2. Copy the SQL from supabase_setup.sql');
        console.log('3. Paste and click RUN\n');
    } else {
        console.log('✅ Connected to Supabase');
        console.log('✅ Table "appointments" already exists!\n');
        console.log('You can now test booking appointments at http://localhost:3000');
    }
}

main().catch(console.error);
