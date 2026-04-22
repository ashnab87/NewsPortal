const { executeQuery } = require('./config/database');

(async () => {
  // Check existing columns
  const cols = await executeQuery("SHOW COLUMNS FROM articles");
  const colNames = cols.data.map(c => c.Field);
  
  if (!colNames.includes('source_url')) {
    const r = await executeQuery("ALTER TABLE articles ADD COLUMN source_url VARCHAR(500) DEFAULT NULL");
    console.log('Added source_url:', r.success ? 'OK' : r.error);
  } else {
    console.log('source_url already exists');
  }

  if (!colNames.includes('source_name')) {
    const r = await executeQuery("ALTER TABLE articles ADD COLUMN source_name VARCHAR(100) DEFAULT NULL");
    console.log('Added source_name:', r.success ? 'OK' : r.error);
  } else {
    console.log('source_name already exists');
  }

  console.log('Migration complete. Enum already updated.');
  process.exit(0);
})();
