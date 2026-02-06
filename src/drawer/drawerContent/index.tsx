// src/drawer/drawerContent/index.tsx

import type { DrawerContentComponentProps } from '@react-navigation/drawer'
import { useNavigation } from '@react-navigation/native'
import { useValues } from '@src/context/valuesContext'
import { CategoryNode } from '@src/services/categories'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import {
  Category,
  HomeIcon,
  MyBegs,
  PageListIcon,
  ProfileTab,
} from '@src/utils/icon'
import images from '@src/utils/images'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { type JSX, useEffect } from 'react'
import {
  ActivityIndicator,
  BackHandler,
  Image,
  ScrollView,
  SectionList,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'

export function DrawerContent(props: DrawerContentComponentProps) {
  const { isDark, t, linearColorStyle, textColorStyle, iconColorStyle } =
    useValues()
  // CAMBIO CRÍTICO: Usar props.navigation en lugar de useNavigation()
  const navigation = props.navigation

  const colors: [string, string] = isDark
    ? ['#1A1A2E', '#16213E']
    : linearColorStyle

  // Categorías estáticas hardcodeadas
  const staticCategories = [
    'Computadoras',
    'Celulares & Tablets',
    'Impresoras & Consumibles',
    'Headphones',
    'Smartwatches',
    'Videojuegos',
    'Televisores',
    'Electrodomésticos',
    'Hogar Inteligente',
    'Almacenamiento',
    'Energía & Protección',
    'Sistemas de Monitoreo',
    'Puntos de Venta & Sistemas de Facturación',
    'Software & Utilitarios',
    'Electrónica, Audio & Video',
    'Accesorios de Computación',
    'Conectividad & Redes',
  ]

  const mainCategories = staticCategories

  useEffect(() => {
    const backAction = () => {
      if (navigation.canGoBack()) {
        navigation.goBack()
        return true
      }

      if (navigation.isDrawerOpen()) {
        navigation.closeDrawer()
        return true
      }
      return false
    }
  }, [navigation])

  // Iconos para categorías específicas
  const getCategoryIcon = (categoryName: string): JSX.Element => {
    const iconProps = { color: iconColorStyle, size: 20 }

    const iconMap: { [key: string]: JSX.Element } = {
      Computadoras: (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>💻</Text>
      ),
      'Celulares & Tablets': (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>📱</Text>
      ),
      'Impresoras & Consumibles': (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>🖨️</Text>
      ),
      Headphones: (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>🎧</Text>
      ),
      Smartwatches: (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>⌚</Text>
      ),
      Videojuegos: (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>🎮</Text>
      ),
      Televisores: (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>📺</Text>
      ),
      Electrodomésticos: (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>🏠</Text>
      ),
      'Hogar Inteligente': (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>🏡</Text>
      ),
      Almacenamiento: (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>💾</Text>
      ),
      'Energía & Protección': (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>⚡</Text>
      ),
      'Sistemas de Monitoreo': (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>📹</Text>
      ),
      'Puntos de Venta & Sistemas de Facturación': (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>🛒</Text>
      ),
      'Software & Utilitarios': (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>💻</Text>
      ),
      'Electrónica, Audio & Video': (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>📺</Text>
      ),
      'Accesorios de Computación': (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>🖥️</Text>
      ),
      'Conectividad & Redes': (
        <Text style={{ color: iconColorStyle, fontSize: 16 }}>🌐</Text>
      ),
    }

    return iconMap[categoryName] || <Category {...iconProps} />
  }

  // Datos del drawer
  const DATA: { icon?: JSX.Element; title?: string; data: string[] }[] = [
    {
      data: mainCategories,
    },
  ]

  const handleItemPress = (item: string): void => {
    // Cerrar el drawer
    try {
      props.navigation.closeDrawer()
    } catch (error) {
      console.error('Error closing drawer:', error)
    }

    // Navegación para categoría estática
    const categoryFilter =
      item === 'Accesorios de Computación' ? 'accesorios-de-computacion' : item
    navigation.navigate('CategoryDetail', {
      categoryFilter: categoryFilter,
      categoryName: item,
    })
  }

  const renderCategoriesSection = (data: string[]) => {
    return data.map((item, index) => (
      <TouchableOpacity
        key={`category-${item}-${index}`}
        style={styles.item}
        activeOpacity={0.8}
        onPress={() => handleItemPress(item)}
      >
        <View style={styles.iconContainer}>{getCategoryIcon(item)}</View>
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: textColorStyle }]}>{item}</Text>
        </View>
      </TouchableOpacity>
    ))
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Header con logo */}
      <LinearGradient
        start={{ x: 0.0, y: 0.0 }}
        end={{ x: 0.0, y: 1.0 }}
        colors={colors}
        style={styles.containerStyle}
      >
        <Image style={styles.logoPng} source={images.logo} />
      </LinearGradient>

      {/* Contenido del menú */}
      <LinearGradient
        start={{ x: 0.0, y: 0.0 }}
        end={{ x: 0.0, y: 1.0 }}
        colors={linearColorStyle}
        style={{ minHeight: '100%' }}
      >
        {DATA.map((section, sectionIndex) => (
          <View key={`section-${sectionIndex}`}>
            <View style={styles.sectionContent}>
              {section.data.length > 0 ? (
                renderCategoriesSection(section.data)
              ) : (
                <View style={styles.item}>
                  <Text style={[styles.title, { color: textColorStyle }]}>
                    - No hay datos disponibles
                  </Text>
                </View>
              )}
            </View>
          </View>
        ))}
      </LinearGradient>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  containerStyle: {
    height: windowHeight(60),
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoPng: {
    height: windowHeight(60),
    width: windowWidth(170),
    resizeMode: 'contain',
  },
  sectionContent: {
    paddingHorizontal: windowWidth(10),
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: windowHeight(8.5),
    paddingHorizontal: windowWidth(3),
    marginHorizontal: windowWidth(5),
    marginVertical: windowHeight(1),
    borderRadius: 8,
  },
  iconContainer: {
    width: windowWidth(30),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: windowWidth(6),
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14.2,
    fontWeight: '500',
  },
})
