// src/config/paymentez.config.ts
export const PAYMENTEZ_CONFIG = {
  // Credenciales reales de staging proporcionadas por Nuvei/Paymentez
  STAGING: {
    CLIENT_APP_CODE: 'NUVEISTG-EC-CLIENT',
    CLIENT_APP_KEY: 'rvpKAv2tc49x6YL38fvtv5jJxRRiPs',
    SERVER_APP_CODE: 'NUVEISTG-EC-SERVER',
    SERVER_APP_KEY: 'Kn9v6ICvoRXQozQG2rK92WtjG6l08a',
    ENV_MODE: 'stg' as const,
    BASE_URL: 'https://ccapi-stg.paymentez.com',
  },

  // Credenciales de producción (cambiar cuando las tengas)
  PRODUCTION: {
    CLIENT_APP_CODE: 'NUVEISTG-EC-CLIENT',
    CLIENT_APP_KEY: 'rvpKAv2tc49x6YL38fvtv5jJxRRiPs',
    SERVER_APP_CODE: 'NUVEISTG-EC-SERVER',
    SERVER_APP_KEY: 'Kn9v6ICvoRXQozQG2rK92WtjG6l08a',
    ENV_MODE: 'stg' as const,
    BASE_URL: 'https://ccapi-stg.paymentez.com',
    // CLIENT_APP_CODE: 'PROD_CLIENT_CODE',
    // CLIENT_APP_KEY: 'PROD_CLIENT_KEY', 
    // SERVER_APP_CODE: 'PROD_SERVER_CODE',
    // SERVER_APP_KEY: 'PROD_SERVER_KEY',
    // ENV_MODE: 'prod' as const,
    // BASE_URL: 'https://ccapi.paymentez.com',
  },

  // Configuración actual
  get CURRENT() {
    return __DEV__ ? this.STAGING : this.PRODUCTION;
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
};

export const getPaymentezConfig = () => PAYMENTEZ_CONFIG.CURRENT;