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
  const navigation = useNavigation<any>()
  
  const colors: [string, string] = isDark
    ? ['#1A1A2E', '#16213E']
    : linearColorStyle
    // : ['#5385FC', '#355FE9']

  // Obtener categorías principales de Tfactura
  const { data: categoryResponse, isLoading: categoriesLoading } = useQuery({
    queryKey: ['drawer-categories'],
    queryFn: () => tfacturaCategoriesService.getCategoryTree(),
    staleTime: 10 * 60 * 1000, // Cache por 10 minutos
  })

  const mainCategories = categoryResponse?.message || []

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
      'Zona Gaming': <Text style={{ color: iconColorStyle, fontSize: 16 }}>🎮</Text>,
      'Software & Utilitarios': <Text style={{ color: iconColorStyle, fontSize: 16 }}>💻</Text>,
      'Sistemas de Monitoreo': <Text style={{ color: iconColorStyle, fontSize: 16 }}>📹</Text>,
      'Puntos de Venta & Sistemas de Facturación': <Text style={{ color: iconColorStyle, fontSize: 16 }}>🛒</Text>,
      'Impresoras & Consumibles': <Text style={{ color: iconColorStyle, fontSize: 16 }}>🖨️</Text>,
      'Energía & Protección': <Text style={{ color: iconColorStyle, fontSize: 16 }}>⚡</Text>,
      'Electrónica, Audio & Video': <Text style={{ color: iconColorStyle, fontSize: 16 }}>📺</Text>,
      'Electrodomésticos': <Text style={{ color: iconColorStyle, fontSize: 16 }}>🏠</Text>,
      'Conectividad & Redes': <Text style={{ color: iconColorStyle, fontSize: 16 }}>🌐</Text>,
      'Computadoras': <Text style={{ color: iconColorStyle, fontSize: 16 }}>💻</Text>,
      'Celulares & Tablets': <Text style={{ color: iconColorStyle, fontSize: 16 }}>📱</Text>,
      'Almacenamiento': <Text style={{ color: iconColorStyle, fontSize: 16 }}>💾</Text>,
      'Accesorios de Computación': <Text style={{ color: iconColorStyle, fontSize: 16 }}>⌨️</Text>,
    }

    return iconMap[categoryName] || <Category {...iconProps} />
  }

  // Datos del drawer reorganizados
  const DATA: { icon?: JSX.Element; title?: string; data: string[] | CategoryNode[] }[] = [
    // {
    //   icon: <HomeIcon color={iconColorStyle} />,
    //   title: 'Inicio',
    //   data: ['home'],
    // },
    {
      // icon: <Category color={iconColorStyle} />,
      // title: 'Categorías',
      data: mainCategories, // Categorías dinámicas de Tfactura
    },
    // {
    //   icon: <MyBegs color={iconColorStyle} />,
    //   title: 'Mi Carrito',
    //   data: ['cart'],
    // },
    // {
    //   icon: <ProfileTab color={iconColorStyle} />,
    //   title: 'Mi Perfil',
    //   data: ['profile'],
    // },
  ]

  const handleItemPress = (item: string | CategoryNode): void => {
    // Cerrar drawer antes de navegar
    navigation.closeDrawer()

    if (typeof item === 'string') {
      // Navegaciones estáticas
      switch (item) {
        case 'home':
          navigation.navigate('Drawer', { screen: 'Home' })
          break
        case 'cart':
          navigation.navigate('Drawer', { screen: 'AddToCartTwo' })
          break
        case 'profile':
          navigation.navigate('ProfileScreen')
          break
        default:
          break
      }
    } else {
      // Navegación de categorías dinámicas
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

  const renderCategoryItem = (category: CategoryNode) => (
    <TouchableOpacity
      key={`category-${category.name}`}
      onPress={() => handleItemPress(category)}
      style={styles.categoryItem}
    >
      <View style={[external.fd_row, external.ai_center]}>
        {getCategoryIcon(category.name)}
        <Text style={[styles.categoryTitle, { color: textColorStyle }]}>
          {category.name}
        </Text>
        {category.is_group === 1 && category.subs && (
          <Text style={[styles.subcategoryCount, { color: iconColorStyle }]}>
            ({category.subs.length})
          </Text>
        )}
      </View>
    </TouchableOpacity>
  )

  const renderItem = ({ item }: { item: string | CategoryNode }) => {
    if (typeof item === 'string') {
      // Items estáticos
      let displayText = ''
      switch (item) {
        case 'home':
          displayText = 'Inicio'
          break
        case 'cart':
          displayText = 'Mi Carrito'
          break
        case 'profile':
          displayText = 'Mi Perfil'
          break
        default:
          displayText = item
      }

      return (
        <TouchableOpacity
          onPress={() => handleItemPress(item)}
          style={styles.item}
        >
          <Text style={[styles.title, { color: textColorStyle }]}>
            - {displayText}
          </Text>
        </TouchableOpacity>
      )
    } else {
      // Items de categorías
      return renderCategoryItem(item as CategoryNode)
    }
  }

  const renderSectionHeader = ({ section: { title, icon } }: any) => (
    <View
      style={[
        external.fd_row,
        external.ai_center,
        external.mh_20,
        external.mt_20,
      ]}
    >
      {icon}
      <Text style={[styles.header, { color: textColorStyle }]}>
        {title}
      </Text>
    </View>
  )

  const renderCategoriesSection = (data: CategoryNode[]) => {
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
        {/* <View style={styles.logoTextContainer}>
          <Text style={styles.logoText}>Toners Store</Text>
          <Text style={styles.logoSubtext}>Tu tienda tecnológica</Text>
        </View> */}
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
            {renderSectionHeader({ section })}
            
            {/* Items de sección */}
            <View style={styles.sectionContent}>
              {section.title === 'Categorías' ? (
                renderCategoriesSection(section.data as CategoryNode[])
              ) : (
                (section.data as string[]).map((item, itemIndex) => (
                  <View key={`item-${itemIndex}`}>
                    {renderItem({ item })}
                  </View>
                ))
              )}
            </View>
          </View>
        ))}

        {/* Footer del drawer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: textColorStyle }]}>
            Toners Store App v0.1.14
          </Text>
          <Text style={[styles.footerSubtext, { color: textColorStyle }]}>
            Tecnología y más
          </Text>
        </View>
      </LinearGradient>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: StatusBar.currentHeight,
    marginHorizontal: 16,
  },
  containerStyle: {
    height: windowHeight(90),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  logoPng: {
    height: 180,
    width: 180,
    marginBottom: -40,
    resizeMode: 'contain',
  },
  logoTextContainer: {
    marginLeft: 15,
    flex: 1,
  },
  logoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  logoSubtext: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  sectionContent: {
    marginBottom: 10,
  },
  item: {
    marginVertical: 4,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  categoryItem: {
    marginVertical: 2,
    paddingHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 8,
    marginHorizontal: 10,
  },
  header: {
    ...commonStyles.titleText19,
    paddingHorizontal: 5,
    fontWeight: 'bold',
  },
  title: {
    ...commonStyles.subtitleText,
    paddingHorizontal: 20,
  },
  categoryTitle: {
    ...commonStyles.subtitleText,
    paddingHorizontal: 10,
    fontSize: 14,
    flex: 1,
  },
  subcategoryCount: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  loadingText: {
    ...commonStyles.subtitleText,
    marginTop: 5,
    fontSize: 12,
  },
  footer: {
    marginTop: 30,
    marginBottom: 20,
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  footerSubtext: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 2,
  },
})