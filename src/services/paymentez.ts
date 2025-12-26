// src/services/paymentez.ts
import { PAYMENTEZ_CONFIG } from '@src/config/paymentez.config';
import CryptoJS from 'crypto-js';

// Interfaces según la documentación oficial de Paymentez
export interface PaymentezUser {
  id: string;
  email: string;
}

export interface PaymentezOrder {
  amount: number;
  description: string;
  dev_reference: string;
  vat?: number;
}

export interface PaymentezResponse {
  transaction?: {
    id: string;
    status: string;
    status_detail: number;
    amount: number;
    authorization_code?: string;
    carrier_code?: string;
    dev_reference: string;
    message: string;
  };
}

export class PaymentezService {
  private config = PAYMENTEZ_CONFIG.CURRENT;

  private generateAuthToken(isServerCall: boolean = false): string {
    const timestamp = Math.floor(Date.now() / 1000);
    const appCode = isServerCall ? this.config.SERVER_APP_CODE : this.config.CLIENT_APP_CODE;
    const appKey = isServerCall ? this.config.SERVER_APP_KEY : this.config.CLIENT_APP_KEY;

    console.log('🎯 Generando Auth Token - ALGORITMO OFICIAL:', {
      isServerCall,
      appCode,
      appKey: appKey.substring(0, 20) + '...',
      timestamp
    });

    const stringToHash = `${appKey}${timestamp}`;

    const sha256Hash = CryptoJS.SHA256(stringToHash).toString();

    const tokenFormat = `${appCode};${timestamp};${sha256Hash}`;

    const finalToken = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(tokenFormat));

    return finalToken;
  }

  private async makePaymentezRequest(
    endpoint: string,
    data: any,
    isServerCall: boolean = false
  ): Promise<PaymentezResponse> {
    const url = `${this.config.BASE_URL}${endpoint}`;
    const authToken = this.generateAuthToken(isServerCall);

    console.log('🔵 Paymentez Request REAL:', {
      url,
      endpoint,
      isServerCall,
      dataPreview: { ...data },
      authTokenPreview: authToken.substring(0, 20) + '...',
    });

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Auth-Token': authToken,
          'User-Agent': 'Toners-Store-ReactNative/1.0'
        },
        body: JSON.stringify(data),
      });

      console.log('🔵 Response status:', response.status);
      const responseText = await response.text();
      // console.log('🔵 Raw response:', responseText);

      if (!response.ok) {
        console.log('🔴 HTTP Error:', response.status, responseText);

        if (response.status === 401 && responseText.toLowerCase().includes('token')) {
          throw new Error(`Auth Token Error (HTTP ${response.status}): ${responseText}`);
        }

        throw new Error(`HTTP ${response.status}: ${responseText}`);
      }

      const result = JSON.parse(responseText);
      // console.log('🟢 Paymentez Response SUCCESS:', result);

      return result;
    } catch (error: any) {
      console.error('🔴 Paymentez Request Error:', error);
      throw error;
    }
  }

  // Verificar estado de transacción REAL
  async verifyTransaction(transactionId: string): Promise<PaymentezResponse> {
    const data = {
      transaction: {
        id: transactionId
      }
    };

    return this.makePaymentezRequest(PAYMENTEZ_CONFIG.ENDPOINTS.VERIFY, data, true);
  }

  // Inicializar referencia para Checkout
  async initReference(user: PaymentezUser, order: PaymentezOrder): Promise<string> {
    console.log('🔵 Iniciando referencia para Checkout...');

    // Calcular impuestos si no vienen (asumiendo 12% EC)
    let vat = order.vat;
    let taxableAmount = order.amount;

    if (vat === undefined) {
      const baseAmount = order.amount / 1.12;
      vat = parseFloat((order.amount - baseAmount).toFixed(2));
      taxableAmount = parseFloat(baseAmount.toFixed(2));
    }

    const data = {
      user: {
        id: user.id,
        email: user.email,
        ...(user as any).phone ? { phone: (user as any).phone } : {},
        ...(user as any).first_name ? { first_name: (user as any).first_name } : {},
        ...(user as any).last_name ? { last_name: (user as any).last_name } : {},
      },
      order: {
        amount: order.amount,
        description: order.description,
        dev_reference: order.dev_reference,
        vat: vat,
        taxable_amount: taxableAmount,
        tax_percentage: 12
      }
    };

    // Init reference require SERVER credentials
    const response = await this.makePaymentezRequest(
      PAYMENTEZ_CONFIG.ENDPOINTS.INIT_REFERENCE,
      data,
      true
    );

    // La respuesta debería contener la referencia
    // Ajustar según estructura real de respuesta, usualmente es transaction.reference o campo directo
    const reference = (response as any).reference;

    if (!reference) {
      console.error('🔴 No se recibió referencia en init_reference:', response);
      throw new Error('No se pudo inicializar la referencia de pago');
    }

    console.log('✅ Referencia obtenida:', reference);
    return reference;
  }

  // Validar email
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

// Instancia singleton del servicio
export const paymentezService = new PaymentezService();