/**
 * Gera um código PIX no formato EMV QR Code brasileiro (simulado)
 * O formato real seria muito complexo, então geramos um código simulado
 * que segue a estrutura básica do padrão brasileiro
 */
export function generateBrCode(amount: number, description?: string): string {
  // Formato simulado de EMV QR Code PIX
  // Estrutura básica: 00020126... (código de exemplo)
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  
  // Gerar um código que simula o formato EMV QR Code
  // No formato real, seria um código binário codificado, mas para testes
  // geramos uma string que simula a estrutura
  const pixKey = `00020126${timestamp}${random}`;
  const amountStr = amount.toString().padStart(10, '0');
  const desc = description ? description.substring(0, 25) : 'Pagamento PIX';
  
  // Código simulado no padrão brasileiro (não é um código real válido)
  const brCode = `00020126580014BR.GOV.BCB.PIX0136${pixKey}52040000530398654${amountStr}5802BR59${desc.length}${desc}62070503***6304`;
  
  return brCode;
}

/**
 * Gera o código base64 do brCode
 */
export function generateBrCodeBase64(brCode: string): string {
  return Buffer.from(brCode).toString('base64');
}

/**
 * Calcula a taxa da plataforma (2% do valor)
 */
export function calculatePlatformFee(amount: number): number {
  return Math.round(amount * 0.02);
}

