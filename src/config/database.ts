import sqlite3 from 'sqlite3';
import bcrypt from 'bcrypt';
import { promisify } from 'util';

const dbPath = './db.sqlite';

export class Database {
  private db: sqlite3.Database;

  constructor() {
    this.db = new sqlite3.Database(dbPath, (err: Error | null) => {
      if (err) {
        console.error('Erro ao conectar ao banco de dados:', err);
      } else {
        console.log('Conectado ao banco de dados SQLite');
        this.initialize();
      }
    });
  }

  private async initialize() {
    const dbRun = promisify(this.db.run.bind(this.db));
    const dbGet = promisify(this.db.get.bind(this.db));

    try {
      // Criar tabela de usuários
      await dbRun(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'user',
          createdAt TEXT NOT NULL
        )
      `);

      // Criar tabela de QRCode PIX
      await dbRun(`
        CREATE TABLE IF NOT EXISTS pix_qrcodes (
          id TEXT PRIMARY KEY,
          amount INTEGER NOT NULL,
          status TEXT NOT NULL DEFAULT 'PENDING',
          devMode INTEGER NOT NULL DEFAULT 1,
          method TEXT NOT NULL DEFAULT 'PIX',
          brCode TEXT NOT NULL,
          brCodeBase64 TEXT NOT NULL,
          platformFee INTEGER NOT NULL,
          description TEXT,
          metadata TEXT,
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL,
          expiresAt TEXT NOT NULL
        )
      `);

      // Inserir usuário admin padrão se não existir
      const admin = await dbGet('SELECT * FROM users WHERE email = ?', ['admin@admin.com']);

      if (!admin) {
        const hashedPassword = await bcrypt.hash('admin', 10);
        const now = new Date().toISOString();
        const adminId = 'admin-' + Date.now();

        await dbRun(
          `INSERT INTO users (id, email, password, role, createdAt) VALUES (?, ?, ?, ?, ?)`,
          [adminId, 'admin@admin.com', hashedPassword, 'admin', now]
        );
        console.log('Usuário admin criado: admin@admin.com / admin');
      }
    } catch (error) {
      console.error('Erro ao inicializar banco de dados:', error);
    }
  }

  getDb(): sqlite3.Database {
    return this.db;
  }

  close() {
    return new Promise<void>((resolve, reject) => {
      this.db.close((err: Error | null) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }
}

export const database = new Database();

