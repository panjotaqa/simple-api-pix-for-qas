import { Request, Response } from 'express';
import { login } from '../services/auth.service';

export async function loginController(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        data: null,
        error: {
          message: 'Email e senha são obrigatórios',
          code: 'VALIDATION_ERROR'
        }
      });
    }

    const result = await login({ email, password });

    return res.status(200).json({
      data: result,
      error: null
    });
  } catch (error: any) {
    return res.status(401).json({
      data: null,
      error: {
        message: error.message || 'Credenciais inválidas',
        code: 'UNAUTHORIZED'
      }
    });
  }
}

