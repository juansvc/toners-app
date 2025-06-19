import { APP_CONFIG } from '@src/utils/constants';

export interface PaymentezConfig {
  clientAppCode: string;
  clientAppKey: string;
  envMode: 'stg' | 'prod';
}

export interface PaymentData {
  user_id: string;
  user_email: string;
  order_description: string;
  order_amount: number;
  order_vat?: number;
  order_reference: string;
  order_installments_type?: number;
  success_url?: string;
  failure_url?: string;
}

export interface CardData {
  number: string;
  holder_name: string;
  expiry_month: number;
  expiry_year: number;
  cvc: string;
  type?: string;
}

export interface PaymentResponse {
  transaction: {
    id: string;
    status: 'success' | 'failure' | 'pending';
    status_detail: number;
    date: string;
    amount: number;
    authorization_code?: string;
    carrier_code?: string;
  };
  card?: {
    bin: string;
    last4: string;
    brand: string;
    exp_month: number;
    exp_year: number;
  };
}

class PaymentezService {
  private config: PaymentezConfig;
  private paymentez: any;

  constructor() {
    this.config = {
      clientAppCode: APP_CONFIG.paymentez.clientAppCode,
      clientAppKey: APP_CONFIG.paymentez.clientAppKey,
      envMode: APP_CONFIG.paymentez.envMode,
    };
  }

  // Inicializar Paymentez
  async initialize(): Promise<boolean> {
    try {
      // En React Native, necesitarás instalar el SDK de Paymentez
      // npm install @paymentez/react-native-paymentez
      
      const { PaymentezSDK } = await import('@paymentez/react-native-paymentez');
      
      this.paymentez = new PaymentezSDK({
        client_app_code: this.config.clientAppCode,
        client_app_key: this.config.clientAppKey,
        env_mode: this.config.envMode,
      });

      console.log('Paymentez initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize Paymentez:', error);
      return false;
    }
  }

  // Procesar pago con tarjeta
  async processCardPayment(
    cardData: CardData,
    paymentData: PaymentData
  ): Promise<PaymentResponse> {
    try {
      if (!this.paymentez) {
        const initialized = await this.initialize();
        if (!initialized) {
          throw new Error('Failed to initialize Paymentez');
        }
      }

      // Validar datos de la tarjeta
      this.validateCardData(cardData);
      
      // Validar datos del pago
      this.validatePaymentData(paymentData);

      console.log('Processing card payment...', {
        amount: paymentData.order_amount,
        reference: paymentData.order_reference
      });

      const response = await this.paymentez.debit({
        card: {
          number: cardData.number,
          holder_name: cardData.holder_name,
          expiry_month: cardData.expiry_month,
          expiry_year: cardData.expiry_year,
          cvc: cardData.cvc,
        },
        user: {
          id: paymentData.user_id,
          email: paymentData.user_email,
        },
        order: {
          amount: paymentData.order_amount,
          description: paymentData.order_description,
          dev_reference: paymentData.order_reference,
          vat: paymentData.order_vat || 0,
          installments_type: paymentData.order_installments_type || 0,
        },
      });

      console.log('Payment processed successfully:', response);
      return response;
    } catch (error) {
      console.error('Payment processing failed:', error);
      throw this.handlePaymentError(error);
    }
  }

  // Verificar estado de transacción
  async verifyTransaction(transactionId: string): Promise<PaymentResponse> {
    try {
      if (!this.paymentez) {
        await this.initialize();
      }

      const response = await this.paymentez.verify({
        transaction: {
          id: transactionId,
        },
      });

      console.log('Transaction verified:', response);
      return response;
    } catch (error) {
      console.error('Transaction verification failed:', error);
      throw this.handlePaymentError(error);
    }
  }

  // Procesar reembolso
  async processRefund(
    transactionId: string,
    amount?: number
  ): Promise<PaymentResponse> {
    try {
      if (!this.paymentez) {
        await this.initialize();
      }

      const response = await this.paymentez.refund({
        transaction: {
          id: transactionId,
        },
        order: {
          amount: amount, // Si no se especifica, reembolso total
        },
      });

      console.log('Refund processed:', response);
      return response;
    } catch (error) {
      console.error('Refund processing failed:', error);
      throw this.handlePaymentError(error);
    }
  }

  // Validar datos de tarjeta
  private validateCardData(cardData: CardData): void {
    if (!cardData.number || cardData.number.length < 13) {
      throw new Error('Invalid card number');
    }

    if (!cardData.holder_name || cardData.holder_name.trim().length < 2) {
      throw new Error('Invalid cardholder name');
    }

    if (!cardData.cvc || cardData.cvc.length < 3) {
      throw new Error('Invalid CVC');
    }

    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;

    if (cardData.expiry_year < currentYear || 
        (cardData.expiry_year === currentYear && cardData.expiry_month < currentMonth)) {
      throw new Error('Card has expired');
    }

    if (cardData.expiry_month < 1 || cardData.expiry_month > 12) {
      throw new Error('Invalid expiry month');
    }
  }

  // Validar datos de pago
  private validatePaymentData(paymentData: PaymentData): void {
    if (!paymentData.user_id) {
      throw new Error('User ID is required');
    }

    if (!paymentData.user_email || !this.isValidEmail(paymentData.user_email)) {
      throw new Error('Valid email is required');
    }

    if (!paymentData.order_amount || paymentData.order_amount <= 0) {
      throw new Error('Valid order amount is required');
    }

    if (!paymentData.order_reference) {
      throw new Error('Order reference is required');
    }

    if (!paymentData.order_description) {
      throw new Error('Order description is required');
    }
  }

  // Validar email
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Manejar errores de pago
  private handlePaymentError(error: any): Error {
    if (error.detail) {
      switch (error.detail) {
        case 3:
          return new Error('Tarjeta rechazada');
        case 5:
          return new Error('Tarjeta expirada');
        case 6:
          return new Error('Fondos insuficientes');
        case 9:
          return new Error('Tarjeta restringida');
        case 19:
          return new Error('Error en la transacción');
        default:
          return new Error(`Error de pago: ${error.message || 'Error desconocido'}`);
      }
    }

    return new Error(error.message || 'Error en el procesamiento del pago');
  }

  // Obtener tipos de tarjeta soportados
  getSupportedCardTypes(): string[] {
    return ['visa', 'mastercard', 'american_express', 'diners_club'];
  }

  // Detectar tipo de tarjeta por número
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
}

export const paymentezService = new PaymentezService();

// Hook para usar Paymentez
export const usePaymentez = () => {
  return {
    processCardPayment: paymentezService.processCardPayment.bind(paymentezService),
    verifyTransaction: paymentezService.verifyTransaction.bind(paymentezService),
    processRefund: paymentezService.processRefund.bind(paymentezService),
    getSupportedCardTypes: paymentezService.getSupportedCardTypes.bind(paymentezService),
    detectCardType: paymentezService.detectCardType.bind(paymentezService),
    formatCardNumber: paymentezService.formatCardNumber.bind(paymentezService),
  };
};