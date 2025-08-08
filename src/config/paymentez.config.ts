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
  
  // Endpoints de la API según documentación oficial
  ENDPOINTS: {
    ADD_CARD: '/v2/card/add',
    DELETE_CARD: '/v2/card/delete', 
    LIST_CARDS: '/v2/card/list',
    DEBIT: '/v2/transaction/debit',
    DEBIT_WITH_TOKEN: '/v2/transaction/debit_cc',
    AUTHORIZE: '/v2/transaction/authorize',
    CAPTURE: '/v2/transaction/capture',
    REFUND: '/v2/transaction/refund',
    VERIFY: '/v2/transaction/verify',
  },
  
  // Configuraciones de la app para Ecuador
  APP_CONFIG: {
    CURRENCY: 'USD',
    COUNTRY: 'ECU', 
    VAT_RATE: 0.12, // 12% IVA Ecuador
  },
};

export const getPaymentezConfig = () => PAYMENTEZ_CONFIG.CURRENT;