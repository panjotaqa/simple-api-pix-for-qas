import bcrypt from 'bcrypt';
import { database } from '../config/database';
import { generateToken } from '../utils/jwt.util';
import { promisify } from 'util';

const dbGet = promisify(database.getDb().get.bind(database.getDb()));

export interface LoginCredentials {
  email: string;
  password: string;
}

export async function login(credentials: LoginCredentials) {
  const { email, password } = credentials;

  const user: any = await dbGet('SELECT * FROM users WHERE email = ?', [email]);

  if (!user) {
    throw new Error('Credenciais inválidas');
  }

  const isValidPassword = await bcrypt.compare(password, user.password);

  if (!isValidPassword) {
    throw new Error('Credenciais inválidas');
  }

  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role
  });

  return {
    token: `Bearer ${token}`
  };
}

