import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import authRoutes from './routes/auth.routes';
import pixRoutes from './routes/pix.routes';
import { database } from './config/database';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger Documentation
try {
  const swaggerDocument = require('./swagger/swagger.json');
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'API REST PIX - Documentação'
  }));
} catch (error) {
  console.warn('⚠️  Swagger não encontrado. Verifique se o arquivo src/swagger/swagger.json existe.');
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'API está funcionando' });
});

// Routes
app.use('/auth', authRoutes);
app.use('/pixQrCode', pixRoutes);

// Middleware de erro global
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({
    data: null,
    error: {
      message: err.message || 'Erro interno do servidor',
      code: 'INTERNAL_ERROR'
    }
  });
});

// Middleware para rotas não encontradas
app.use((req, res) => {
  res.status(404).json({
    data: null,
    error: {
      message: 'Rota não encontrada',
      code: 'NOT_FOUND'
    }
  });
});

// Inicializar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📝 Health check: http://localhost:${PORT}/health`);
  console.log(`📚 Swagger Docs: http://localhost:${PORT}/api-docs`);
  console.log(`🔐 Login: POST http://localhost:${PORT}/auth/login`);
  console.log(`💳 PIX: POST http://localhost:${PORT}/pixQrCode/create`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Encerrando servidor...');
  await database.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Encerrando servidor...');
  await database.close();
  process.exit(0);
});

