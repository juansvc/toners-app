// src/config/paymentez.config.ts
export const PAYMENTEZ_CONFIG = {
  // Credenciales reales de staging proporcionadas por Nuvei/Paymentez
  STAGING: {
    CLIENT_APP_CODE: 'TONERS2-EC-CLIENT',
    CLIENT_APP_KEY: 'KmsAVKBlfj9YH9w82ZOJNVBRzFqiow',
    SERVER_APP_CODE: 'TONERS2-EC-SERVER',
    SERVER_APP_KEY: 'orzhXn0PupAsfAk9BlZNNjAs5BDtYm',
    ENV_MODE: 'prod' as const,
    BASE_URL: 'https://ccapi.paymentez.com',
  },

  // Credenciales de producción (cambiar cuando las tengas)
  PRODUCTION: {
    CLIENT_APP_CODE: 'TONERS2-EC-CLIENT',
    CLIENT_APP_KEY: 'KmsAVKBlfj9YH9w82ZOJNVBRzFqiow',
    SERVER_APP_CODE: 'TONERS2-EC-SERVER',
    SERVER_APP_KEY: 'orzhXn0PupAsfAk9BlZNNjAs5BDtYm',
    ENV_MODE: 'prod' as const,
    BASE_URL: 'https://ccapi.paymentez.com',
  },

  // Configuración actual
  get CURRENT() {
    return __DEV__ ? this.STAGING : this.PRODUCTION
  },

  // Endpoints de la API
  ENDPOINTS: {
    VERIFY: '/v2/transaction/verify',
    INIT_REFERENCE: '/v2/transaction/init_reference',
  },

  // Configuraciones de la app para Ecuador
  APP_CONFIG: {
    CURRENCY: 'USD',
    COUNTRY: 'ECU',
    VAT_RATE: 0.12, // 12% IVA Ecuador
  },
}

export const getPaymentezConfig = () => PAYMENTEZ_CONFIG.CURRENT
