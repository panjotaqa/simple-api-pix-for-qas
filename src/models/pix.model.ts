export interface Customer {
  /** Nome do cliente */
  name?: string;
  /** Telefone celular do cliente */
  cellphone?: string;
  /** Email do cliente */
  email?: string;
  /** CPF/CNPJ do cliente */
  taxId?: string;
}

export interface PixQRCode {
  /** ID único do QRCode PIX */
  id: string;
  /** Valor da cobrança em centavos */
  amount: number;
  /** Status do pagamento */
  status: 'PENDING' | 'PAID' | 'EXPIRED';
  /** Indica se está em modo de desenvolvimento */
  devMode: boolean;
  /** Método de pagamento */
  method: 'PIX';
  /** Código PIX copia-e-cola */
  brCode: string;
  /** Código PIX em base64 */
  brCodeBase64: string;
  /** Taxa da plataforma em centavos */
  platformFee: number;
  /** Descrição do pagamento */
  description?: string;
  /** Metadados da cobrança */
  metadata?: Record<string, any>;
  /** Data de criação */
  createdAt: string;
  /** Data de última atualização */
  updatedAt: string;
  /** Data de expiração */
  expiresAt: string;
}

export interface CreatePixQRCodeRequest {
  /** Valor da cobrança em centavos */
  amount: number;
  /** Tempo de expiração da cobrança em segundos */
  expiresIn?: number;
  /** Mensagem que aparecerá na hora do pagamento do PIX (máximo 140 caracteres) */
  description?: string;
  /** Dados do cliente. Se informado, todos os campos são obrigatórios */
  customer?: Customer;
  /** Metadados opcionais para a cobrança */
  metadata?: Record<string, any>;
}

export interface SimulatePaymentRequest {
  /** Metadados opcionais para a requisição */
  metadata?: Record<string, any>;
}

