/**
 * Script to check table structure in the database
 * Run with: node scripts/check-tables.js
 */

const { sequelize } = require('../src/config/database');
const logger = require('../src/utils/logger');

async function checkTables() {
  try {
    console.log('Checking database table structure...');
    
    // Get all tables
    const tablesQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `;
    
    const [tables] = await sequelize.query(tablesQuery);
    console.log('\nDatabase Tables:');
    console.table(tables.map(t => ({ table: t.table_name })));
    
    // We'll focus on payment_records and payment_transactions since we're having issues there
    const targetTables = ['payment_records', 'payment_transactions'];
    
    for (const tableName of targetTables) {
      // Check if table exists
      const tableExistsQuery = `
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_name = '${tableName}'
        ) as "exists";
      `;
      
      const [tableExists] = await sequelize.query(tableExistsQuery);
      console.log(`\n${tableName.toUpperCase()} TABLE EXISTS:`, tableExists[0].exists);
      
      if (!tableExists[0].exists) {
        console.log(`Table ${tableName} does not exist, skipping...`);
        continue;
      }
      
      // Get column details
      const columnsQuery = `
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_name = '${tableName}'
        ORDER BY ordinal_position;
      `;
      
      const [columns] = await sequelize.query(columnsQuery);
      console.log(`\n${tableName.toUpperCase()} TABLE STRUCTURE:`);
      console.table(columns);
      
      // Check primary key
      const pkQuery = `
        SELECT a.attname
        FROM   pg_index i
        JOIN   pg_attribute a ON a.attrelid = i.indrelid
                            AND a.attnum = ANY(i.indkey)
        WHERE  i.indrelid = '${tableName}'::regclass
        AND    i.indisprimary;
      `;
      
      const [primaryKeys] = await sequelize.query(pkQuery);
      console.log(`\n${tableName.toUpperCase()} PRIMARY KEY:`, primaryKeys.map(pk => pk.attname));
      
      // Check foreign keys
      const fkQuery = `
        SELECT
          tc.constraint_name,
          kcu.column_name,
          ccu.table_name AS foreign_table_name,
          ccu.column_name AS foreign_column_name
        FROM information_schema.table_constraints AS tc
        JOIN information_schema.key_column_usage AS kcu
          ON tc.constraint_name = kcu.constraint_name
          AND tc.table_schema = kcu.table_schema
        JOIN information_schema.constraint_column_usage AS ccu
          ON ccu.constraint_name = tc.constraint_name
          AND ccu.table_schema = tc.table_schema
        WHERE tc.constraint_type = 'FOREIGN KEY'
          AND tc.table_name = '${tableName}'
      `;
      
      const [foreignKeys] = await sequelize.query(fkQuery);
      console.log(`\n${tableName.toUpperCase()} FOREIGN KEYS:`);
      
      if (foreignKeys.length > 0) {
        console.table(foreignKeys);
      } else {
        console.log(`No foreign keys found for ${tableName}`);
      }
    }
    
    // Exit successfully
    process.exit(0);
  } catch (error) {
    console.error('Error checking tables:', error);
    process.exit(1);
  }
}

// Run the function
checkTables();
