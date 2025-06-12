// Utilidad para aplicar colores de Toners sobre componentes existentes de MidoExpo

export const TONERS_COLORS = {
  primary: '#1196d4',    // CYAN
  secondary: '#d50880',  // MAGENTA  
  accent: '#fbe912',     // AMARILLO
  
  // Variaciones
  primaryDark: '#0e7bb0',
  secondaryDark: '#a8065a', 
  accentDark: '#f9e00e',
  
  // Para textos
  textOnPrimary: '#FFFFFF',
  textOnSecondary: '#FFFFFF', 
  textOnAccent: '#000000',
};

// Hook para aplicar colores de Toners a cualquier componente
export const useTonersColors = () => {
  return {
    // Colores principales
    primary: TONERS_COLORS.primary,
    secondary: TONERS_COLORS.secondary,
    accent: TONERS_COLORS.accent,
    
    // Funciones helper para aplicar a estilos existentes
    applyPrimary: (style: any) => ({
      ...style,
      backgroundColor: TONERS_COLORS.primary,
      color: TONERS_COLORS.textOnPrimary,
    }),
    
    applySecondary: (style: any) => ({
      ...style,
      backgroundColor: TONERS_COLORS.secondary,
      color: TONERS_COLORS.textOnSecondary,
    }),
    
    applyAccent: (style: any) => ({
      ...style,
      backgroundColor: TONERS_COLORS.accent,
      color: TONERS_COLORS.textOnAccent,
    }),
    
    // Para bordes y texto
    primaryBorder: { borderColor: TONERS_COLORS.primary },
    secondaryBorder: { borderColor: TONERS_COLORS.secondary },
    accentBorder: { borderColor: TONERS_COLORS.accent },
    
    primaryText: { color: TONERS_COLORS.primary },
    secondaryText: { color: TONERS_COLORS.secondary },
    accentText: { color: TONERS_COLORS.accent },
  };
};

// Objeto para inyectar en el contexto de valores existente de MidoExpo
export const tonersColorInjection = {
  // Sobrescribir valores del contexto existente
  primaryColor: TONERS_COLORS.primary,
  secondaryColor: TONERS_COLORS.secondary,
  accentColor: TONERS_COLORS.accent,
  
  // Para gradientes existentes
  linearColorStyle: [TONERS_COLORS.primary, TONERS_COLORS.primaryDark],
  secondaryLinearStyle: [TONERS_COLORS.secondary, TONERS_COLORS.secondaryDark],
  accentLinearStyle: [TONERS_COLORS.accent, TONERS_COLORS.accentDark],
};

// Función para modificar el archivo appColors.tsx existente
export const injectTonersColors = (existingAppColors: any) => ({
  ...existingAppColors,
  
  // Sobrescribir colores principales
  primary: TONERS_COLORS.primary,
  secondary: TONERS_COLORS.secondary,
  accent: TONERS_COLORS.accent,
  
  // Sobrescribir otros colores comunes
  buttonPrimary: TONERS_COLORS.primary,
  buttonSecondary: TONERS_COLORS.secondary,
  linkColor: TONERS_COLORS.primary,
  activeColor: TONERS_COLORS.secondary,
  highlightColor: TONERS_COLORS.accent,
});

// Para componentes específicos que usen colores hardcodeados
export const replaceHardcodedColors = (componentStyles: any) => {
  // Buscar y reemplazar colores comunes
  const replacements = {
    '#007AFF': TONERS_COLORS.primary,
    '#34C759': TONERS_COLORS.primary, 
    '#FF9500': TONERS_COLORS.accent,
    '#FF3B30': TONERS_COLORS.secondary,
    'blue': TONERS_COLORS.primary,
    'green': TONERS_COLORS.primary,
    'orange': TONERS_COLORS.accent,
    'red': TONERS_COLORS.secondary,
  };
  
  let modifiedStyles = { ...componentStyles };
  
  // Aplicar reemplazos
  Object.keys(replacements).forEach(oldColor => {
    const newColor = replacements[oldColor as keyof typeof replacements];
    
    // Buscar en backgroundColor
    if (modifiedStyles.backgroundColor === oldColor) {
      modifiedStyles.backgroundColor = newColor;
    }
    
    // Buscar en color de texto
    if (modifiedStyles.color === oldColor) {
      modifiedStyles.color = newColor;
    }
    
    // Buscar en borderColor
    if (modifiedStyles.borderColor === oldColor) {
      modifiedStyles.borderColor = newColor;
    }
  });
  
  return modifiedStyles;
};