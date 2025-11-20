import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.util';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
  };
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        data: null,
        error: {
          message: 'Token de autenticação não fornecido',
          code: 'UNAUTHORIZED'
        }
      });
    }

    const parts = authHeader.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({
        data: null,
        error: {
          message: 'Formato de token inválido. Use: Bearer <token>',
          code: 'UNAUTHORIZED'
        }
      });
    }

    const token = parts[1];
    const decoded = verifyToken(token);

    req.user = decoded;
    next();
  } catch (error: any) {
    return res.status(401).json({
      data: null,
      error: {
        message: error.message || 'Token inválido ou expirado',
        code: 'UNAUTHORIZED'
      }
    });
  }
}

