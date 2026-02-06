import { useValues } from '@src/context/valuesContext'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import React from 'react'
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'

interface LoadingComponentProps {
  message?: string
  size?: 'small' | 'large'
  color?: string
}

export function LoadingComponent({
  message = 'Cargando productos...',
  size = 'large',
  color,
}: LoadingComponentProps) {
  const { textColorStyle, bgFullStyle } = useValues()

  return (
    <View style={[styles.container, { backgroundColor: bgFullStyle }]}>
      <ActivityIndicator
        size={size}
        color={color || '#1196d4'} // Color cyan de Toners
      />
      <Text
        style={[
          commonStyles.subtitleText,
          styles.loadingText,
          { color: textColorStyle },
        ]}
      >
        {message}
      </Text>
    </View>
  )
}

// Componente específico para productos
export function ProductLoadingComponent() {
  return <LoadingComponent message="Cargando productos..." color="#1196d4" />
}

// Componente para categorías
export function CategoryLoadingComponent() {
  return <LoadingComponent message="Cargando categorías..." color="#1196d4" />
}

// Componente inline para listas
export function InlineLoadingComponent({
  message = 'Cargando...',
}: {
  message?: string
}) {
  const { textColorStyle } = useValues()

  return (
    <View
      style={[
        external.fd_row,
        external.ai_center,
        external.jc_center,
        external.pv_20,
      ]}
    >
      <ActivityIndicator size="small" color="#1196d4" />
      <Text
        style={[
          commonStyles.subtitleText,
          external.ml_10,
          { color: textColorStyle },
        ]}
      >
        {message}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    textAlign: 'center',
  },
})

// Export por defecto
export default LoadingComponent
