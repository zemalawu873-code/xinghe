import mysql from 'mysql2/promise';

let pool: mysql.Pool | null = null;

export const getPool = () => {
  if (!pool) {
    const config = {
      host: process.env.MYSQL_HOST || 'localhost',
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'admissions_db',
      port: parseInt(process.env.MYSQL_PORT || '3306', 10),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    };
    
    pool = mysql.createPool(config);
  }
  return pool;
};

export const initDb = async () => {
  const db = getPool();
  try {
    // Check connection
    await db.query('SELECT 1');
    console.log('✅ Connected to MySQL database');

    // Create tables if not exist
    await db.query(`
      CREATE TABLE IF NOT EXISTS scores (
        id INT AUTO_INCREMENT PRIMARY KEY,
        university VARCHAR(255) NOT NULL,
        year INT NOT NULL,
        province VARCHAR(100) NOT NULL,
        major VARCHAR(255) NOT NULL,
        type VARCHAR(50) NOT NULL,
        minScore INT DEFAULT 0,
        rank INT DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS knowledge (
        id INT AUTO_INCREMENT PRIMARY KEY,
        question TEXT NOT NULL,
        answer TEXT NOT NULL,
        category VARCHAR(100) DEFAULT '其他',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    return true;
  } catch (err) {
    console.error('❌ MySQL 连接失败:', (err as Error).message);
    console.log('--------------------------------------------------');
    console.log('💡 提示: 系统将自动切换到 [JSON 文件存储] 模式。');
    console.log('   如果您希望使用 MySQL，请在 .env 中检查配置，或确保已在 Workbench 中创建名为 admissions_db 的库。');
    console.log('--------------------------------------------------');
    return false;
  }
};
