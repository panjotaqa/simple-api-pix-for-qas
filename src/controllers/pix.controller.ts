import { Request, Response } from 'express';
import { createPixQRCode, simulatePayment, checkStatus } from '../services/pix.service';
import { CreatePixQRCodeRequest, SimulatePaymentRequest } from '../models/pix.model';

export async function createPixQRCodeController(req: Request, res: Response) {
  try {
    const request: CreatePixQRCodeRequest = req.body;

    if (!request.amount || request.amount <= 0) {
      return res.status(400).json({
        data: null,
        error: {
          message: 'Amount é obrigatório e deve ser maior que zero',
          code: 'VALIDATION_ERROR'
        }
      });
    }

    const pixQRCode = await createPixQRCode(request);

    return res.status(200).json({
      data: pixQRCode,
      error: null
    });
  } catch (error: any) {
    return res.status(400).json({
      data: null,
      error: {
        message: error.message || 'Erro ao criar QRCode PIX',
        code: 'VALIDATION_ERROR'
      }
    });
  }
}

export async function simulatePaymentController(req: Request, res: Response) {
  try {
    const { id } = req.query;
    const body: SimulatePaymentRequest = req.body;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({
        data: null,
        error: {
          message: 'ID do QRCode PIX é obrigatório',
          code: 'VALIDATION_ERROR'
        }
      });
    }

    const pixQRCode = await simulatePayment(id, body.metadata);

    return res.status(200).json({
      data: pixQRCode,
      error: null
    });
  } catch (error: any) {
    const statusCode = error.message.includes('não encontrado') ? 404 : 400;
    return res.status(statusCode).json({
      data: null,
      error: {
        message: error.message || 'Erro ao simular pagamento',
        code: 'VALIDATION_ERROR'
      }
    });
  }
}

export async function checkStatusController(req: Request, res: Response) {
  try {
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({
        data: null,
        error: {
          message: 'ID do QRCode PIX é obrigatório',
          code: 'VALIDATION_ERROR'
        }
      });
    }

    const pixQRCode = await checkStatus(id);

    return res.status(200).json({
      data: pixQRCode,
      error: null
    });
  } catch (error: any) {
    return res.status(404).json({
      data: null,
      error: {
        message: error.message || 'QRCode PIX não encontrado',
        code: 'NOT_FOUND'
      }
    });
  }
}

