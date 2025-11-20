import { v4 as uuidv4 } from 'uuid';
import { database } from '../config/database';
import { generateBrCode, generateBrCodeBase64, calculatePlatformFee } from '../utils/pix.util';
import { PixQRCode, CreatePixQRCodeRequest, Customer } from '../models/pix.model';
import { promisify } from 'util';

const dbGet = promisify(database.getDb().get.bind(database.getDb()));
const dbRun = promisify(database.getDb().run.bind(database.getDb()));

export async function createPixQRCode(request: CreatePixQRCodeRequest): Promise<PixQRCode> {
  const { amount, expiresIn = 3600, description, customer, metadata } = request;

  // Validação: se customer for informado, todos os campos são obrigatórios
  if (customer) {
    const { name, cellphone, email, taxId } = customer;
    if (!name || !cellphone || !email || !taxId) {
      throw new Error('Se o customer for informado, todos os campos (name, cellphone, email, taxId) são obrigatórios');
    }
  }

  const id = uuidv4();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + expiresIn * 1000);

  const brCode = generateBrCode(amount, description);
  const brCodeBase64 = generateBrCodeBase64(brCode);
  const platformFee = calculatePlatformFee(amount);

  const pixQRCode: PixQRCode = {
    id,
    amount,
    status: 'PENDING',
    devMode: true,
    method: 'PIX',
    brCode,
    brCodeBase64,
    platformFee,
    description: description || 'Pagamento PIX com AbacatePay',
    metadata: metadata || {},
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString()
  };

  await dbRun(
    `INSERT INTO pix_qrcodes 
     (id, amount, status, devMode, method, brCode, brCodeBase64, platformFee, description, metadata, createdAt, updatedAt, expiresAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      pixQRCode.id,
      pixQRCode.amount,
      pixQRCode.status,
      pixQRCode.devMode ? 1 : 0,
      pixQRCode.method,
      pixQRCode.brCode,
      pixQRCode.brCodeBase64,
      pixQRCode.platformFee,
      pixQRCode.description,
      JSON.stringify(pixQRCode.metadata),
      pixQRCode.createdAt,
      pixQRCode.updatedAt,
      pixQRCode.expiresAt
    ]
  );

  return pixQRCode;
}

export async function simulatePayment(id: string, metadata?: Record<string, any>): Promise<PixQRCode> {
  const pixQRCode: any = await dbGet('SELECT * FROM pix_qrcodes WHERE id = ?', [id]);

  if (!pixQRCode) {
    throw new Error('QRCode PIX não encontrado');
  }

  if (pixQRCode.status === 'PAID') {
    throw new Error('QRCode PIX já foi pago');
  }

  if (pixQRCode.status === 'EXPIRED') {
    throw new Error('QRCode PIX expirado');
  }

  const now = new Date().toISOString();
  const updatedMetadata = metadata ? { ...JSON.parse(pixQRCode.metadata || '{}'), ...metadata } : JSON.parse(pixQRCode.metadata || '{}');

  await dbRun(
    'UPDATE pix_qrcodes SET status = ?, updatedAt = ?, metadata = ? WHERE id = ?',
    ['PAID', now, JSON.stringify(updatedMetadata), id]
  );

  return {
    id: pixQRCode.id,
    amount: pixQRCode.amount,
    status: 'PAID',
    devMode: pixQRCode.devMode === 1,
    method: pixQRCode.method,
    brCode: pixQRCode.brCode,
    brCodeBase64: pixQRCode.brCodeBase64,
    platformFee: pixQRCode.platformFee,
    description: pixQRCode.description,
    metadata: updatedMetadata,
    createdAt: pixQRCode.createdAt,
    updatedAt: now,
    expiresAt: pixQRCode.expiresAt
  };
}

export async function checkStatus(id: string): Promise<PixQRCode> {
  const pixQRCode: any = await dbGet('SELECT * FROM pix_qrcodes WHERE id = ?', [id]);

  if (!pixQRCode) {
    throw new Error('QRCode PIX não encontrado');
  }

  // Verificar se expirou
  const expiresAt = new Date(pixQRCode.expiresAt);
  const now = new Date();
  let status = pixQRCode.status;

  if (status === 'PENDING' && now > expiresAt) {
    status = 'EXPIRED';
    await dbRun('UPDATE pix_qrcodes SET status = ? WHERE id = ?', ['EXPIRED', id]);
  }

  return {
    id: pixQRCode.id,
    amount: pixQRCode.amount,
    status: status as 'PENDING' | 'PAID' | 'EXPIRED',
    devMode: pixQRCode.devMode === 1,
    method: pixQRCode.method,
    brCode: pixQRCode.brCode,
    brCodeBase64: pixQRCode.brCodeBase64,
    platformFee: pixQRCode.platformFee,
    description: pixQRCode.description,
    metadata: JSON.parse(pixQRCode.metadata || '{}'),
    createdAt: pixQRCode.createdAt,
    updatedAt: pixQRCode.updatedAt,
    expiresAt: pixQRCode.expiresAt
  };
}

