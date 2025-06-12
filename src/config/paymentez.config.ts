export const PAYMENTEZ_CONFIG = {
  // 🔥 IMPORTANTE: Reemplazar con tus credenciales reales de Paymentez
  
  // Credenciales de Staging (para pruebas)
  STAGING: {
    CLIENT_APP_CODE: 'TONERS_STG_CODE',  // 🔥 Reemplazar con tu código de staging
    CLIENT_APP_KEY: 'TONERS_STG_KEY',    // 🔥 Reemplazar con tu clave de staging
    ENV_MODE: 'stg' as const,
    BASE_URL: 'https://ccapi-stg.paymentez.com',
  },
  
  // Credenciales de Producción (para cuando esté listo)
  PRODUCTION: {
    CLIENT_APP_CODE: 'TONERS_PROD_CODE', // 🔥 Reemplazar con tu código de producción
    CLIENT_APP_KEY: 'TONERS_PROD_KEY',   // 🔥 Reemplazar con tu clave de producción
    ENV_MODE: 'prod' as const,
    BASE_URL: 'https://ccapi.paymentez.com',
  },
  
  // Configuración actual (cambiar a PRODUCTION cuando esté listo)
  get CURRENT() {
    return __DEV__ ? this.STAGING : this.PRODUCTION;
  },
  
  // URLs de redirección para checkout web
  REDIRECT_URLS: {
    SUCCESS: 'tonersapp://payment-success',
    FAILURE: 'tonersapp://payment-failure', 
    PENDING: 'tonersapp://payment-pending',
  },
  
  // Tarjetas de prueba para staging
  TEST_CARDS: {
    VISA_SUCCESS: {
      number: '4242424242424242',
      holder_name: 'Test Toners User',
      expiry_month: 12,
      expiry_year: 2025,
      cvc: '123',
      description: 'Visa - Pago exitoso',
    },
    VISA_REVIEW: {
      number: '4000000000000002',
      holder_name: 'Test Review User',
      expiry_month: 12,
      expiry_year: 2025,
      cvc: '123',
      description: 'Visa - Requiere revisión',
    },
    MASTERCARD_SUCCESS: {
      number: '5555555555554444',
      holder_name: 'Test MC User',
      expiry_month: 12,
      expiry_year: 2025,
      cvc: '123',
      description: 'Mastercard - Pago exitoso',
    },
    VISA_DEBIT: {
      number: '4000056655665556',
      holder_name: 'Test Debit User',
      expiry_month: 12,
      expiry_year: 2025,
      cvc: '123',
      description: 'Visa Debit - Pago exitoso',
    },
    CARD_DECLINED: {
      number: '4000000000000002',
      holder_name: 'Test Declined',
      expiry_month: 12,
      expiry_year: 2025,
      cvc: '123',
      description: 'Tarjeta rechazada para testing',
    },
  },
  
  // Montos de prueba recomendados
  TEST_AMOUNTS: {
    SUCCESS: 25.99,      // Monto que siempre aprueba
    PENDING: 50.00,      // Monto que queda pendiente
    DECLINED: 100.00,    // Monto que se rechaza
    REVIEW: 75.50,       // Monto que va a revisión
  },
  
  // Configuraciones de la app
  APP_CONFIG: {
    CURRENCY: 'USD',
    COUNTRY: 'ECU', 
    VAT_RATE: 0.12,      // 12% IVA en Ecuador
    TIMEOUT: 30000,      // 30 segundos timeout
  },
};

// Función helper para obtener configuración actual
export const getPaymentezConfig = () => PAYMENTEZ_CONFIG.CURRENT;

// Función para validar si las credenciales están configuradas
export const isPaymentezConfigured = () => {
  const config = getPaymentezConfig();
  return config.CLIENT_APP_CODE !== 'TONERS_STG_CODE' && 
    config.CLIENT_APP_KEY !== 'TONERS_STG_KEY';
};

// Función para obtener mensaje de estado de configuración
export const getConfigurationStatus = () => {
  const isConfigured = isPaymentezConfigured();
  const config = getPaymentezConfig();
  
  return {
    isConfigured,
    environment: config.ENV_MODE,
    message: isConfigured 
      ? `✅ Configurado para ${config.ENV_MODE.toUpperCase()}`
      : '⚠️ Credenciales de prueba - Configurar credenciales reales'
  };
};
