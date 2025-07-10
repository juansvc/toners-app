// src/screens/loaderScreen/index.tsx
import { ImageBackground } from 'react-native'
import { Image } from 'expo-image'
import React, { useEffect } from 'react'
import images from '@utils/images'
import styles from './style.css'
import { useValues } from '@App'
import { ImageSourcePropType } from 'react-native'

interface LoaderScreenProps {
  navigation?: {
    replace: (screen: string) => void
  }
}

export function LoaderScreen({ navigation }: LoaderScreenProps) {
  useEffect(() => {
    if (navigation) {
      const timer: NodeJS.Timeout = setTimeout(() => {
        // Cambiar a 'Drawer' que es el nombre correcto en el Stack
        navigation.replace('Drawer')
      }, 200)
      return () => clearTimeout(timer)
    }
  }, [navigation])

  // Manejo seguro del contexto
  let isDark = false
  try {
    const values = useValues()
    isDark = values.isDark
  } catch (error) {
    // Si el contexto no está disponible, usar valor por defecto
    console.log('Context not available, using default values')
  }

  const imageBg: ImageSourcePropType = isDark
    ? images.loaderBgDark
    : images.loaderBg
  const loader: ImageSourcePropType = isDark ? images.loading : images.loaderGIF

  return (
    <ImageBackground style={styles.container} source={imageBg}>
      <Image
        style={isDark ? styles.imgStyleDark : styles.imgStyle}
        source={loader}
        contentFit="contain"
        transition={200}
      />
    </ImageBackground>
  )
}