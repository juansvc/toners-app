import { PAYMENTEZ_CONFIG } from '@src/config/paymentez.config';

export interface UserData {
  id: string;
  email: string;
  phone?: string;
  fiscal_number?: string;
}

export interface OrderData {
  amount: number;
  description: string;
  dev_reference: string;
  vat?: number;
  currency: string;
  country: string;
}

export interface CardData {
  number: string;
  holder_name: string;
  expiry_month: number;
  expiry_year: number;
  cvc: string;
  description?: string;
}

export interface PaymentData {
  user: UserData;
  order: OrderData;
  card: CardData;
}

export interface TransactionResult {
  transaction: {
    id: string;
    status: 'success' | 'failure' | 'pending' | 'review';
    status_detail: number;
    date: string;
    amount: number;
    authorization_code?: string;
    carrier_code?: string;
  };
  card?: {
    token: string;
    type: string;
    number: string;
    status: string;
    message?: string;
    transaction_reference?: string;
  };
}

export class PaymentezService {
  private config: any;
  private isInitialized: boolean = false;

  constructor() {
    this.config = PAYMENTEZ_CONFIG.CURRENT;
  }

  // Simular inicialización (ya que no tenemos el SDK real)
  async initialize(): Promise<boolean> {
    try {
      console.log('Initializing Paymentez with config:', {
        clientAppCode: this.config.CLIENT_APP_CODE,
        envMode: this.config.ENV_MODE
      });
      
      // Simular delay de inicialización
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error('Failed to initialize Paymentez:', error);
      return false;
    }
  }

  // Test de conexión
  async testConnection(): Promise<boolean> {
    try {
      await this.ensureInitialized();
      
      // Simular test de conexión
      console.log('Testing Paymentez connection...');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Simular respuesta exitosa
      console.log('✅ Paymentez connection test successful');
      return true;
    } catch (error) {
      console.error('❌ Paymentez connection test failed:', error);
      throw new Error('Connection test failed');
    }
  }

  // Agregar tarjeta (tokenización)
  async addCard(user: UserData, card: CardData): Promise<TransactionResult> {
    try {
      await this.ensureInitialized();
      
      console.log('Adding card for user:', user.id);
      
      // Validar datos
      this.validateCardData(card);
      this.validateUserData(user);
      
      // Simular llamada a API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simular respuesta basada en la tarjeta de prueba
      const isSuccessCard = card.number === '4242424242424242';
      const isReviewCard = card.number === '4000000000000002';
      
      const result: TransactionResult = {
        transaction: {
          id: `txn_${Date.now()}`,
          status: isSuccessCard ? 'success' : isReviewCard ? 'review' : 'pending',
          status_detail: isSuccessCard ? 3 : isReviewCard ? 9 : 1,
          date: new Date().toISOString(),
          amount: 0, // No amount for tokenization
        },
        card: {
          token: `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: this.detectCardType(card.number),
          number: card.number.slice(-4),
          status: isSuccessCard ? 'valid' : isReviewCard ? 'review' : 'pending',
          message: isSuccessCard ? 'Card added successfully' : 
                   isReviewCard ? 'Card requires review' : 'Card pending validation',
          transaction_reference: `ref_${Date.now()}`
        }
      };
      
      console.log('Card added result:', result);
      return result;
    } catch (error) {
      console.error('Add card error:', error);
      throw error;
    }
  }

  // Procesar pago directo
  async processPayment(paymentData: PaymentData): Promise<TransactionResult> {
    try {
      await this.ensureInitialized();
      
      console.log('Processing payment:', {
        amount: paymentData.order.amount,
        reference: paymentData.order.dev_reference
      });
      
      // Validar datos
      this.validateCardData(paymentData.card);
      this.validateUserData(paymentData.user);
      this.validateOrderData(paymentData.order);
      
      // Simular procesamiento
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Simular resultado basado en monto y tarjeta
      const isSuccessCard = paymentData.card.number === '4242424242424242';
      const amount = paymentData.order.amount;
      const isSuccessAmount = amount <= 50;
      
      const success = isSuccessCard && isSuccessAmount;
      
      const result: TransactionResult = {
        transaction: {
          id: `pay_${Date.now()}`,
          status: success ? 'success' : 'failure',
          status_detail: success ? 3 : 5,
          date: new Date().toISOString(),
          amount: paymentData.order.amount,
          authorization_code: success ? `auth_${Math.random().toString(36).substr(2, 6)}` : undefined,
        },
        card: {
          token: `token_${Date.now()}`,
          type: this.detectCardType(paymentData.card.number),
          number: paymentData.card.number.slice(-4),
          status: success ? 'valid' : 'declined',
          message: success ? 'Payment successful' : 'Payment declined'
        }
      };
      
      console.log('Payment result:', result);
      return result;
    } catch (error) {
      console.error('Payment processing error:', error);
      throw error;
    }
  }

  // Obtener tarjetas guardadas del usuario
  async getUserCards(userId: string): Promise<any[]> {
    try {
      await this.ensureInitialized();
      
      console.log('Loading saved cards for user:', userId);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simular tarjetas guardadas
      const savedCards = [
        {
          token: 'token_visa_1234',
          type: 'visa',
          number: '1234',
          status: 'valid',
          expiry_month: 12,
          expiry_year: 2025
        },
        {
          token: 'token_mc_5678',
          type: 'mastercard', 
          number: '5678',
          status: 'valid',
          expiry_month: 10,
          expiry_year: 2024
        }
      ];
      
      console.log('Loaded cards:', savedCards);
      return savedCards;
    } catch (error) {
      console.error('Error loading saved cards:', error);
      throw error;
    }
  }

  // Pago con token de tarjeta guardada
  async payWithToken(user: UserData, order: OrderData, cardToken: string): Promise<TransactionResult> {
    try {
      await this.ensureInitialized();
      
      console.log('Processing payment with token:', cardToken);
      
      this.validateUserData(user);
      this.validateOrderData(order);
      
      if (!cardToken) {
        throw new Error('Card token is required');
      }
      
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      // Simular pago exitoso con token
      const result: TransactionResult = {
        transaction: {
          id: `token_pay_${Date.now()}`,
          status: 'success',
          status_detail: 3,
          date: new Date().toISOString(),
          amount: order.amount,
          authorization_code: `auth_${Math.random().toString(36).substr(2, 6)}`,
        },
        card: {
          token: cardToken,
          type: 'visa',
          number: '1234',
          status: 'valid',
          message: 'Payment with saved card successful'
        }
      };
      
      console.log('Token payment result:', result);
      return result;
    } catch (error) {
      console.error('Token payment error:', error);
      throw error;
    }
  }

  // Verificar estado de transacción
  async verifyTransaction(transactionId: string): Promise<TransactionResult> {
    try {
      await this.ensureInitialized();
      
      console.log('Verifying transaction:', transactionId);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simular verificación
      const result: TransactionResult = {
        transaction: {
          id: transactionId,
          status: 'success',
          status_detail: 3,
          date: new Date().toISOString(),
          amount: 25.99,
          authorization_code: 'auth_verified'
        }
      };
      
      return result;
    } catch (error) {
      console.error('Transaction verification error:', error);
      throw error;
    }
  }

  // Validaciones
  private validateCardData(card: CardData): void {
    if (!card.number || card.number.length < 13) {
      throw new Error('Invalid card number');
    }
    if (!card.holder_name || card.holder_name.trim().length < 2) {
      throw new Error('Invalid cardholder name');
    }
    if (!card.cvc || card.cvc.length < 3) {
      throw new Error('Invalid CVC');
    }
    if (card.expiry_month < 1 || card.expiry_month > 12) {
      throw new Error('Invalid expiry month');
    }
    if (card.expiry_year < new Date().getFullYear()) {
      throw new Error('Card has expired');
    }
  }

  private validateUserData(user: UserData): void {
    if (!user.id) {
      throw new Error('User ID is required');
    }
    if (!user.email || !this.isValidEmail(user.email)) {
      throw new Error('Valid email is required');
    }
  }

  private validateOrderData(order: OrderData): void {
    if (!order.amount || order.amount <= 0) {
      throw new Error('Valid order amount is required');
    }
    if (!order.description) {
      throw new Error('Order description is required');
    }
    if (!order.dev_reference) {
      throw new Error('Order reference is required');
    }
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Detectar tipo de tarjeta
  detectCardType(cardNumber: string): string {
    const cleanNumber = cardNumber.replace(/\s/g, '');
    
    if (/^4/.test(cleanNumber)) {
      return 'visa';
    } else if (/^5[1-5]/.test(cleanNumber) || /^2[2-7]/.test(cleanNumber)) {
      return 'mastercard';
    } else if (/^3[47]/.test(cleanNumber)) {
      return 'american_express';
    } else if (/^3[0689]/.test(cleanNumber)) {
      return 'diners_club';
    }
    
    return 'unknown';
  }

  // Formatear número de tarjeta
  formatCardNumber(cardNumber: string): string {
    const cleanNumber = cardNumber.replace(/\s/g, '');
    const cardType = this.detectCardType(cleanNumber);
    
    if (cardType === 'american_express') {
      return cleanNumber.replace(/(\d{4})(\d{6})(\d{5})/, '$1 $2 $3');
    } else {
      return cleanNumber.replace(/(\d{4})/g, '$1 ').trim();
    }
  }

  // Asegurar que está inicializado
  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      const initialized = await this.initialize();
      if (!initialized) {
        throw new Error('Failed to initialize Paymentez service');
      }
    }
  }

  // Métodos estáticos para validación
  static validateCard(card: CardData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!card.number || card.number.replace(/\s/g, '').length < 13) {
      errors.push('Invalid card number');
    }
    if (!card.holder_name || card.holder_name.trim().length < 2) {
      errors.push('Invalid cardholder name');
    }
    if (!card.cvc || card.cvc.length < 3) {
      errors.push('Invalid CVC');
    }
    if (card.expiry_month < 1 || card.expiry_month > 12) {
      errors.push('Invalid expiry month');
    }
    if (card.expiry_year < new Date().getFullYear()) {
      errors.push('Card has expired');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static getTransactionStatusMessage(status: string, statusDetail: number): string {
    const messages: { [key: string]: string } = {
      'success': '✅ Transacción exitosa',
      'failure': '❌ Transacción fallida',
      'pending': '⏳ Transacción pendiente',
      'review': '🔍 Transacción en revisión'
    };
    
    const detailMessages: { [key: number]: string } = {
      3: 'Transacción aprobada',
      5: 'Tarjeta rechazada',
      6: 'Fondos insuficientes',
      9: 'Tarjeta en revisión',
      19: 'Error en la transacción'
    };
    
    const statusMsg = messages[status] || `Estado: ${status}`;
    const detailMsg = detailMessages[statusDetail] || `Detalle: ${statusDetail}`;
    
    return `${statusMsg}\n${detailMsg}`;
  }
}

// Instancia única del servicio
export const paymentezService = new PaymentezService();

// Hook para usar Paymentez
export const usePaymentez = () => {
  return {
    testConnection: paymentezService.testConnection.bind(paymentezService),
    addCard: paymentezService.addCard.bind(paymentezService),
    processPayment: paymentezService.processPayment.bind(paymentezService),
    getUserCards: paymentezService.getUserCards.bind(paymentezService),
    payWithToken: paymentezService.payWithToken.bind(paymentezService),
    verifyTransaction: paymentezService.verifyTransaction.bind(paymentezService),
    detectCardType: paymentezService.detectCardType.bind(paymentezService),
    formatCardNumber: paymentezService.formatCardNumber.bind(paymentezService),
  };
};