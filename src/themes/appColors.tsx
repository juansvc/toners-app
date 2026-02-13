const appColors = {
  // Colores primarios para Toners Store
  primary: '#1196d4', // CYAN principal
  primaryDark: '#0e7bb0', // CYAN más oscuro
  secondary: '#d50880', // MAGENTA secundario
  accent: '#fbe912', // AMARILLO adicional

  // Variaciones de los colores principales
  primaryLight: '#4db3e0', // CYAN claro
  secondaryLight: '#e03fa3', // MAGENTA claro
  accentLight: '#fcf045', // AMARILLO claro

  // Colores de texto (mantener buenos contrastes)
  textPrimary: '#1D1D1F', // Negro principal
  textSecondary: '#86868B', // Gris para texto secundario
  textTertiary: '#C7C7CC', // Gris claro
  textOnPrimary: '#FFFFFF', // Texto blanco sobre cyan
  textOnSecondary: '#FFFFFF', // Texto blanco sobre magenta
  textOnAccent: '#000000', // Texto negro sobre amarillo

  // Colores de fondo
  background: '#FFFFFF', // Fondo blanco
  backgroundSecondary: '#F2F2F7', // Gris muy claro
  backgroundDark: '#1C1C1E', // Fondo oscuro para modo dark

  // Estados usando los colores de Toners
  success: '#1196d4', // Usar cyan para éxito
  warning: '#fbe912', // Usar amarillo para advertencias
  error: '#d50880', // Usar magenta para errores
  info: '#1196d4', // Usar cyan para información

  // Modo oscuro
  dark: {
    primary: '#1196d4',
    secondary: '#d50880',
    accent: '#fbe912',
    background: '#000000',
    surface: '#1C1C1E',
    text: '#FFFFFF',
    textSecondary: '#98989D',
  },

  // Gradientes con los colores de Toners
  gradients: {
    primary: ['#1196d4', '#0e7bb0'], // Gradient cyan
    secondary: ['#d50880', '#a8065a'], // Gradient magenta
    accent: ['#fbe912', '#f9e00e'], // Gradient amarillo
    tonersMain: ['#1196d4', '#d50880'], // Gradient cyan a magenta
    tonersAlt: ['#fbe912', '#1196d4'], // Gradient amarillo a cyan
  },

  // Colores existentes de MidoExpo que mantenemos pero adaptamos
  screenBg: '#F2F2F7',
  white: '#FFFFFF',
  black: '#000000',

  // Mapeo de colores MidoExpo a Toners (sobrescribir los existentes)
  primaryColor: '#1196d4', // Reemplaza el color primario de MidoExpo
  secondaryColor: '#d50880', // Reemplaza el color secundario
  accentColor: '#fbe912', // Nuevo color de acento
  lightBackground: '#F2F2F7',
  darkBackground: '#1C1C1E',
  shadowColor: '#000000',
  titleText: '#1D1D1F',
  lightScreenBg: '#F2F2F7',
  cardBorder: '#E5E5EA',
  solideLine: '#C6C6C8',
  modelBg: 'rgba(0,0,0,0.5)',
  subtitle: '#86868B',
  bgLayer: 'rgba(0,0,0,0.5)',
}

export default appColors
