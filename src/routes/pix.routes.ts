import { Router } from 'express';
import { createPixQRCodeController, simulatePaymentController, checkStatusController } from '../controllers/pix.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Todas as rotas PIX requerem autenticação
router.use(authMiddleware);

router.post('/create', createPixQRCodeController);
router.post('/simulate-payment', simulatePaymentController);
router.get('/check', checkStatusController);

export default router;

