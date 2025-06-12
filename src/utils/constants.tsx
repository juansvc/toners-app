export const APP_CONFIG = {
  name: 'Toners Store',
  version: '1.0.0',
  api: {
    baseUrl: 'https://tonersst.tfactura.ec/api/method',
    timeout: 10000,
  },
  paymentez: {
    clientAppCode: process.env.PAYMENTEZ_CLIENT_APP_CODE || 'YOUR_CLIENT_APP_CODE',
    clientAppKey: process.env.PAYMENTEZ_CLIENT_APP_KEY || 'YOUR_CLIENT_APP_KEY',
    envMode: 'stg', // o 'prod'
  },
  colors: {
    primary: '#1196d4',    // CYAN
    secondary: '#d50880',  // MAGENTA  
    accent: '#fbe912',     // AMARILLO
  }
};