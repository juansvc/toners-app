import { Alert } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import CryptoJS from 'crypto-js';

export interface PaymentezConfig {
  client_app_code: string;
  client_app_key: string;
  env_mode: 'stg' | 'prod';
}

export interface CardData {
  number: string;
  holder_name: string;
  expiry_month: number;
  expiry_year: number;
  cvc: string;
}

export interface UserData {
  id: string;
  email: string;
  phone?: string;
  fiscal_number?: string;
  ip_address?: string;
}

export interface OrderData {
  amount: number;
  description: string;
  dev_reference: string;
  vat?: number;
  installments?: number;
  currency?: string;
  country?: string;
}

export interface PaymentData {
  user: UserData;
  order: OrderData;
  card?: CardData;
}

export interface PaymentResponse {
  transaction: {
    id: string;
    status: string;
    status_detail: number;
    payment_date?: string;
    amount: number;
    authorization_code?: string;
    dev_reference: string;
    message?: string;
    carrier_code?: string;
  };
  card?: {
    token: string;
    bin: string;
    number: string;
    type: string;
    status: string;
    transaction_reference?: string;
  };
}

export interface AddCardResponse {
  card: {
    token: string;
    status: 'valid' | 'review' | 'pending' | 'rejected';
    bin: string;
    number: string;
    type: string;
    transaction_reference?: string;
    message?: string;
  };
}

class PaymentezService {
  private config: PaymentezConfig;
  private baseUrl: string;

  constructor(config: PaymentezConfig) {
    this.config = config;
    this.baseUrl = config.env_mode === 'prod' 
      ? 'https://ccapi.paymentez.com'
      : 'https://ccapi-stg.paymentez.com';
  }

  // Generar auth token para Paymentez según documentación
  private generateAuthToken(): { authToken: string; timestamp: number } {
    const timestamp = Math.floor(Date.now() / 1000);
    
    // Crear UNIQ-TOKEN: sha256(secret-key + timestamp) en hexadecimal
    const uniqTokenString = this.config.client_app_key + timestamp.toString();
    const uniqToken = CryptoJS.SHA256(uniqTokenString).toString(CryptoJS.enc.Hex);
    
    // Crear AUTH-TOKEN: base64(APPLICATION-CODE;TIMESTAMP;UNIQ-TOKEN)
    const authString = `${this.config.client_app_code};${timestamp};${uniqToken}`;
    const authToken = btoa(authString);
    
    return { authToken, timestamp };
  }

  // Headers comunes para todas las requests
  private getHeaders(): HeadersInit {
    const { authToken } = this.generateAuthToken();
    
    return {
      'Content-Type': 'application/json',
      'Auth-Token': authToken,
    };
  }

  // Agregar tarjeta (tokenización) - Endpoint /v2/card/add
  async addCard(userData: UserData, cardData: CardData): Promise<AddCardResponse> {
    try {
      const headers = this.getHeaders();
      
      const body = {
        card: cardData,
        user: userData,
      };

      console.log('Adding card with Paymentez...', { 
        url: `${this.baseUrl}/v2/card/add`,
        user_id: userData.id 
      });

      const response = await fetch(`${this.baseUrl}/v2/card/add`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.description || `HTTP ${response.status}: ${response.statusText}`);
      }

      console.log('Card added successfully:', result);
      return result;
    } catch (error: unknown) {
      console.error('Add card error:', error);
      throw new Error(`Failed to add card: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Procesar pago con token - Endpoint /v2/transaction/debit_cc
  async processPaymentWithToken(
    userData: UserData, 
    orderData: OrderData, 
    cardToken: string
  ): Promise<PaymentResponse> {
    try {
      const headers = this.getHeaders();
      
      const body = {
        user: userData,
        order: orderData,
        card: { token: cardToken },
      };

      console.log('Processing payment with token...', { 
        url: `${this.baseUrl}/v2/transaction/debit_cc`,
        order_reference: orderData.dev_reference,
        amount: orderData.amount 
      });

      const response = await fetch(`${this.baseUrl}/v2/transaction/debit_cc`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.description || `HTTP ${response.status}: ${response.statusText}`);
      }

      console.log('Payment processed:', result);
      return result;
    } catch (error: unknown) {
      console.error('Payment processing error:', error);
      throw new Error(`Payment failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Procesar pago directo con tarjeta - Endpoint /v2/transaction/debit
  async processPayment(paymentData: PaymentData): Promise<PaymentResponse> {
    try {
      const headers = this.getHeaders();

      console.log('Processing direct payment...', { 
        url: `${this.baseUrl}/v2/transaction/debit`,
        order_reference: paymentData.order.dev_reference,
        amount: paymentData.order.amount 
      });

      const response = await fetch(`${this.baseUrl}/v2/transaction/debit`, {
        method: 'POST',
        headers,
        body: JSON.stringify(paymentData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.description || `HTTP ${response.status}: ${response.statusText}`);
      }

      console.log('Direct payment processed:', result);
      return result;
    } catch (error: unknown) {
      console.error('Direct payment error:', error);
      throw new Error(`Direct payment failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Verificar transacción si está pendiente - Endpoint /v2/transaction/verify
  async verifyTransaction(
    transactionId: string, 
    userId: string, 
    verificationType: 'BY_AMOUNT' | 'BY_AUTH_CODE' | 'BY_OTP',
    verificationValue: string
  ): Promise<PaymentResponse> {
    try {
      const headers = this.getHeaders();
      
      const body = {
        transaction: { id: transactionId },
        user: { id: userId },
        type: verificationType,
        value: verificationValue,
      };

      console.log('Verifying transaction...', { transactionId, verificationType });

      const response = await fetch(`${this.baseUrl}/v2/transaction/verify`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.description || `HTTP ${response.status}: ${response.statusText}`);
      }

      console.log('Transaction verified:', result);
      return result;
    } catch (error: unknown) {
      console.error('Transaction verification error:', error);
      throw new Error(`Verification failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Obtener estado de transacción - Endpoint /v2/transaction/{id}
  async getTransactionStatus(transactionId: string): Promise<PaymentResponse> {
    try {
      const headers = this.getHeaders();

      console.log('Getting transaction status...', { transactionId });

      const response = await fetch(`${this.baseUrl}/v2/transaction/${transactionId}`, {
        method: 'GET',
        headers,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.description || `HTTP ${response.status}: ${response.statusText}`);
      }

      console.log('Transaction status retrieved:', result);
      return result;
    } catch (error: unknown) {
      console.error('Get transaction status error:', error);
      throw new Error(`Failed to get transaction status: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Refund de transacción - Endpoint /v2/transaction/refund
  async refundTransaction(transactionId: string, amount?: number): Promise<any> {
    try {
      const headers = this.getHeaders();
      
      const body: any = {
        transaction: { id: transactionId },
      };

      if (amount) {
        body.order = { amount };
      }

      console.log('Processing refund...', { transactionId, amount });

      const response = await fetch(`${this.baseUrl}/v2/transaction/refund`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.description || `HTTP ${response.status}: ${response.statusText}`);
      }

      console.log('Refund processed:', result);
      return result;
    } catch (error: unknown) {
      console.error('Refund error:', error);
      throw new Error(`Refund failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Obtener tarjetas guardadas de un usuario - Endpoint /v2/card/list
  async getUserCards(userId: string): Promise<AddCardResponse[]> {
    try {
      const headers = this.getHeaders();

      console.log('Getting user cards...', { userId });

      const response = await fetch(`${this.baseUrl}/v2/card/list?uid=${userId}`, {
        method: 'GET',
        headers,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.description || `HTTP ${response.status}: ${response.statusText}`);
      }

      console.log('User cards retrieved:', result);
      return result.cards || [];
    } catch (error: unknown) {
      console.error('Get user cards error:', error);
      throw new Error(`Failed to get user cards: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Eliminar tarjeta - Endpoint /v2/card/delete
  async deleteCard(userId: string, cardToken: string): Promise<any> {
    try {
      const headers = this.getHeaders();
      
      const body = {
        user: { id: userId },
        card: { token: cardToken },
      };

      console.log('Deleting card...', { userId, cardToken });

      const response = await fetch(`${this.baseUrl}/v2/card/delete`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.description || `HTTP ${response.status}: ${response.statusText}`);
      }

      console.log('Card deleted successfully:', result);
      return result;
    } catch (error: unknown) {
      console.error('Delete card error:', error);
      throw new Error(`Failed to delete card: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Abrir checkout web usando el browser (para casos específicos)
  async openWebCheckout(paymentData: Omit<PaymentData, 'card'>, returnUrl?: string) {
    try {
      // Para checkout web, se puede usar Link To Pay
      const redirectUrl = returnUrl || 'tonersapp://payment-result';
      
      // Crear una URL de checkout personalizada o usar WebView
      const checkoutUrl = `${this.baseUrl}/checkout/?` + new URLSearchParams({
        amount: paymentData.order.amount.toString(),
        description: paymentData.order.description,
        dev_reference: paymentData.order.dev_reference,
        user_id: paymentData.user.id,
        user_email: paymentData.user.email,
        return_url: redirectUrl,
      }).toString();

      console.log('Opening web checkout...', { checkoutUrl });

      const result = await WebBrowser.openBrowserAsync(checkoutUrl, {
        dismissButtonStyle: 'close',
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
      });

      return result;
    } catch (error: unknown) {
      console.error('Web checkout error:', error);
      throw new Error(`Web checkout failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Utilidades para validaciones
  static validateCard(cardData: CardData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!cardData.number || cardData.number.length < 13 || cardData.number.length > 19) {
      errors.push('Número de tarjeta inválido');
    }

    if (!cardData.holder_name || cardData.holder_name.trim().length < 2) {
      errors.push('Nombre del titular requerido');
    }

    if (!cardData.expiry_month || cardData.expiry_month < 1 || cardData.expiry_month > 12) {
      errors.push('Mes de expiración inválido');
    }

    const currentYear = new Date().getFullYear();
    if (!cardData.expiry_year || cardData.expiry_year < currentYear) {
      errors.push('Año de expiración inválido');
    }

    if (!cardData.cvc || cardData.cvc.length < 3 || cardData.cvc.length > 4) {
      errors.push('CVC inválido');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Obtener tipo de tarjeta por BIN
  static getCardType(cardNumber: string): string {
    const number = cardNumber.replace(/\s/g, '');
    
    if (/^4/.test(number)) return 'visa';
    if (/^5[1-5]/.test(number)) return 'mastercard';
    if (/^3[47]/.test(number)) return 'amex';
    if (/^3[0689]/.test(number)) return 'diners';
    if (/^6(?:011|5)/.test(number)) return 'discover';
    if (/^35/.test(number)) return 'jcb';
    
    return 'unknown';
  }

  // Formatear número de tarjeta
  static formatCardNumber(cardNumber: string): string {
    const number = cardNumber.replace(/\s/g, '');
    const cardType = PaymentezService.getCardType(number);
    
    if (cardType === 'amex') {
      return number.replace(/(\d{4})(\d{6})(\d{5})/, '$1 $2 $3');
    }
    
    return number.replace(/(\d{4})/g, '$1 ').trim();
  }
}

// Configuración por defecto para testing (reemplazar con credenciales reales)
const paymentezConfig: PaymentezConfig = {
  client_app_code: 'TONERS_TEST_CODE', // Reemplazar con código real
  client_app_key: 'TONERS_TEST_KEY',   // Reemplazar con clave real
  env_mode: 'stg', // Cambiar a 'prod' en producción
};

export const paymentezService = new PaymentezService(paymentezConfig);
export default PaymentezService;