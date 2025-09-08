// src/drawer/drawerContent/index.tsx
import {
  View,
  Text,
  SectionList,
  StatusBar,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  BackHandler,
  ActivityIndicator,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useValues } from '@App'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import {
  Category,
  HomeIcon,
  MyBegs,
  PageListIcon,
  ProfileTab,
} from '@src/utils/icon'
import { external } from '@src/style/external.css'
import { useNavigation } from '@react-navigation/native'
import { commonStyles } from '@src/style/commonStyle.css'
import appColors from '@src/themes/appColors'
import images from '@src/utils/images'
import { DrawerContentComponentProps } from '@react-navigation/drawer'
import { useQuery } from '@tanstack/react-query'
import { tfacturaCategoriesService, CategoryNode } from '@src/services/categories'
import { JSX, useEffect } from 'react'

export function DrawerContent(props: DrawerContentComponentProps) {
  const { isDark, t, linearColorStyle, textColorStyle, iconColorStyle } = useValues()
  // CAMBIO CRÍTICO: Usar props.navigation en lugar de useNavigation()
  const navigation = props.navigation
  
  const colors: [string, string] = isDark
    ? ['#1A1A2E', '#16213E']
    : linearColorStyle

  //FIXME: Obtener categorías principales de Tfactura - COMENTADO TEMPORALMENTE
  /* 
  const { data: categoryResponse, isLoading: categoriesLoading } = useQuery({
    queryKey: ['drawer-categories'],
    queryFn: () => tfacturaCategoriesService.getCategoryTree(),
    staleTime: 10 * 60 * 1000, // Cache por 10 minutos
  })

  const mainCategories = categoryResponse?.message || []
  */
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
    'Computación',
    'Conectividad & Redes',
    'Almacén'
  ]

  const mainCategories = staticCategories
  const categoriesLoading = false
  //FIXME: Obtener categorías principales de Tfactura - COMENTADO TEMPORALMENTE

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
      //FIXME: Categorías estáticas con iconos específicos
      'Computadoras': <Text style={{ color: iconColorStyle, fontSize: 16 }}>💻</Text>,
      'Celulares & Tablets': <Text style={{ color: iconColorStyle, fontSize: 16 }}>📱</Text>,
      'Impresoras & Consumibles': <Text style={{ color: iconColorStyle, fontSize: 16 }}>🖨️</Text>,
      'Headphones': <Text style={{ color: iconColorStyle, fontSize: 16 }}>🎧</Text>,
      'Smartwatches': <Text style={{ color: iconColorStyle, fontSize: 16 }}>⌚</Text>,
      'Videojuegos': <Text style={{ color: iconColorStyle, fontSize: 16 }}>🎮</Text>,
      'Televisores': <Text style={{ color: iconColorStyle, fontSize: 16 }}>📺</Text>,
      'Electrodomésticos': <Text style={{ color: iconColorStyle, fontSize: 16 }}>🏠</Text>,
      'Hogar Inteligente': <Text style={{ color: iconColorStyle, fontSize: 16 }}>🏡</Text>,
      'Almacenamiento': <Text style={{ color: iconColorStyle, fontSize: 16 }}>💾</Text>,
      'Energía & Protección': <Text style={{ color: iconColorStyle, fontSize: 16 }}>⚡</Text>,
      'Sistemas de Monitoreo': <Text style={{ color: iconColorStyle, fontSize: 16 }}>📹</Text>,
      'Puntos de Venta & Sistemas de Facturación': <Text style={{ color: iconColorStyle, fontSize: 16 }}>🛒</Text>,
      'Software & Utilitarios': <Text style={{ color: iconColorStyle, fontSize: 16 }}>💻</Text>,
      'Electrónica, Audio & Video': <Text style={{ color: iconColorStyle, fontSize: 16 }}>📺</Text>,
      'Computación': <Text style={{ color: iconColorStyle, fontSize: 16 }}>🖥️</Text>,
      'Conectividad & Redes': <Text style={{ color: iconColorStyle, fontSize: 16 }}>🌐</Text>,
      'Almacén': <Text style={{ color: iconColorStyle, fontSize: 16 }}>📦</Text>,
      //FIXME: Categorías estáticas con iconos específicos
    }

    return iconMap[categoryName] || <Category {...iconProps} />
  }

  // Datos del drawer reorganizados
  const DATA: { icon?: JSX.Element; title?: string; data: string[] | CategoryNode[] }[] = [
    {
      data: mainCategories, // Categorías dinámicas de Tfactura
    },
  ]

  const handleItemPress = (item: string | CategoryNode): void => {
    // SOLUCIÓN: Usar props.navigation.closeDrawer()
    try {
      props.navigation.closeDrawer()
    } catch (error) {
      console.error('Error closing drawer:', error)
    }

    if (typeof item === 'string') {
      // Navegaciones estáticas
      switch (item) {
        default:
          //FIXME: Es una categoría estática - navegar con filtro
          navigation.navigate('CategoryDetail', {
            categoryFilter: item,
            categoryName: item
          })
          break
      }
    } else {
      //FIXME: Lógica para CategoryNode (para cuando se reactive la API)
      const category = item as CategoryNode
      console.log('Drawer category selected:', category.name)
      
      if (category.is_group === 1 && category.subs && category.subs.length > 0) {
        // Categoría con subcategorías - ir a CategoryDetail para explorar
        navigation.navigate('CategoryDetail', {
          parentCategory: category.name,
          categoryName: category.name
        })
      } else {
        // Categoría final - filtrar productos directamente
        navigation.navigate('CategoryDetail', {
          categoryFilter: category.name
        })
      }
    }
  }

    // FIXME: Categoría estática
  // const renderCategoryItem = (category: CategoryNode) => {
  const renderCategoryItem = (category: CategoryNode | string) => {
    // const categoryName = typeof category === 'object' && category?.name ? category.name : 'Categoría'
    const categoryName = typeof category === 'string' 
    ? category 
    : (category?.name || 'Categoría')
    
    return (
      <TouchableOpacity
        key={`category-${categoryName}`}
        style={styles.item}
        activeOpacity={0.8}
        onPress={() => handleItemPress(category)}
      >
        <View style={styles.iconContainer}>
          {getCategoryIcon(categoryName)}
        </View>
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: textColorStyle }]}>
            {categoryName}
          </Text>
        </View>
      </TouchableOpacity>
    )
  }

  // FIXME: Renderizar sección de categorías estaticas
  // const renderCategoriesSection = (data: CategoryNode[]) => {
  const renderCategoriesSection = (data: (CategoryNode | string)[]) => {
    if (categoriesLoading) {
      return (
        <View style={[styles.item, external.ai_center]}>
          <ActivityIndicator size="small" color={iconColorStyle} />
          <Text style={[styles.loadingText, { color: textColorStyle }]}>
            Cargando categorías...
          </Text>
        </View>
      )
    }

    if (data.length === 0) {
      return (
        <View style={styles.item}>
          <Text style={[styles.title, { color: textColorStyle }]}>
            - No hay categorías disponibles
          </Text>
        </View>
      )
    }

    return data.map(category => renderCategoryItem(category))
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
            {/* Header de sección */}
            {/* {renderSectionHeader({ section })} */}
            
            {/* Items de sección */}
            <View style={styles.sectionContent}>
              {Array.isArray(section.data) && section.data.length > 0 ? (
                // FIXME: Categorías estáticas
                // typeof section.data[0] === 'object' ? 
                //   renderCategoriesSection(section.data as CategoryNode[]) :
                //   (section.data as string[]).map((item, itemIndex) => (
                //     <TouchableOpacity
                //       key={`${section.title}-${item}-${itemIndex}`}
                //       style={styles.item}
                //       activeOpacity={0.8}
                //       onPress={() => handleItemPress(item)}
                //     >
                //       {section.icon && (
                //         <View style={styles.iconContainer}>
                //           {section.icon}
                //         </View>
                //       )}
                //       <View style={styles.textContainer}>
                //         <Text style={[styles.title, { color: textColorStyle }]}>
                //           {t(item)}
                //         </Text>
                //       </View>
                //     </TouchableOpacity>
                //   ))
                renderCategoriesSection(section.data as (CategoryNode | string)[])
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
    width: windowWidth(140),
    resizeMode: 'contain',
  },
  sectionContent: {
    paddingHorizontal: windowWidth(10),
  },
  sectionHeaderContainer: {
    paddingHorizontal: windowWidth(20),
    paddingVertical: windowHeight(10),
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: windowHeight(10),
    paddingHorizontal: windowWidth(15),
    marginHorizontal: windowWidth(5),
    marginVertical: windowHeight(1),
    borderRadius: 8,
  },
  iconContainer: {
    width: windowWidth(30),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: windowWidth(15),
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  chevronContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginLeft: windowWidth(10),
    fontSize: 14,
  },
})