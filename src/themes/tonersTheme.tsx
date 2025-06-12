import appColors from './appColors';

export const tonersTheme = {
  colors: appColors,
  
  // NO modificar tipografía - mantener la existente de MidoExpo
  // La app ya tiene su propia tipografía configurada
  
  // Espaciado (mantener el existente)
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  
  // Bordes y sombras (mantener existentes pero con colores Toners)
  borders: {
    radius: {
      sm: 4,
      md: 8,
      lg: 12,
      xl: 16,
      full: 9999,
    },
    width: {
      thin: 1,
      medium: 2,
      thick: 4,
    }
  },
  
  shadows: {
    sm: {
      shadowColor: '#1196d4', // Sombra cyan suave
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#1196d4',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    },
    lg: {
      shadowColor: '#1196d4',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 8,
    }
  }
};

// Archivo de utilidades para aplicar el tema de Toners sobre MidoExpo
export const applyTonersColors = (existingStyles: any) => ({
  ...existingStyles,
  primaryColor: appColors.primary, // #1196d4
  secondaryColor: appColors.secondary, // #d50880
  accentColor: appColors.accent, // #fbe912
  backgroundColor: appColors.background,
  textColor: appColors.textPrimary,
});

// Objeto para reemplazar colores específicos en componentes existentes
export const tonersColorOverrides = {
  // Mapeo directo para reemplazar en MidoExpo
  '#007AFF': '#1196d4', // Reemplazar azul por cyan
  '#34C759': '#1196d4', // Reemplazar verde por cyan  
  '#FF9500': '#fbe912', // Reemplazar naranja por amarillo
  '#FF3B30': '#d50880', // Reemplazar rojo por magenta
  
  // Gradientes de reemplazo
  'primary_gradient': ['#1196d4', '#0e7bb0'],
  'secondary_gradient': ['#d50880', '#a8065a'],
  'accent_gradient': ['#fbe912', '#f9e00e'],
};