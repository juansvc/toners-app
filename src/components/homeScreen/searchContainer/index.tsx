// src/components/homeScreen/searchContainer/index.tsx
import { TextInput, TouchableOpacity, View, Alert, ScrollView, Text } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { external } from '@src/style/external.css'
import { commonStyles } from '@src/style/commonStyle.css'
import { Filter, Search } from '@src/utils/icon'
import styles from './style.css'
import appColors from '@src/themes/appColors'
import { LinearGradient } from 'expo-linear-gradient'
import { useValues } from '@App'
import { useNavigation } from '@react-navigation/native'
import { useQuery } from '@tanstack/react-query'
import { tfacturaApiService } from '@src/services/api'

interface SearchContainerProps {
  show?: boolean
  onSearch?: (query: string) => void
  searchQuery?: string
  editable?: boolean
}

export function SearchContainer({ 
  show = true, 
  onSearch, 
  searchQuery = '', 
  editable = true 
}: SearchContainerProps) {
  const {
    linearColorStyle,
    linearColorStyleTwo,
    textRTLStyle,
    viewRTLStyle,
    textColorStyle,
    bgFullStyle,
    iconColorStyle,
    t,
  } = useValues()
  
  const navigation = useNavigation<any>()
  const [localQuery, setLocalQuery] = useState(searchQuery)
  const debounceRef = useRef<NodeJS.Timeout>()
  const textInputRef = useRef<TextInput>(null)
  
  // Estados para el dropdown de marcas
  const [showBrandDropdown, setShowBrandDropdown] = useState(false)
  const [selectedBrand, setSelectedBrand] = useState('')

  // Query para obtener productos (igual que ProductSwiper) y extraer marcas
  const { data: productsResponse } = useQuery({
    queryKey: ['all-products-for-brands'],
    queryFn: () => {
      // USAR LOS MISMOS FILTROS QUE USA EL ProductSwiper
      const filters = { 
        lpl: 100,  // Máximo permitido
        lps: 0,
        oby: "modified" as const,
        obyd: "desc" as const
      };
      
      return tfacturaApiService.getProducts(filters)
    },
    staleTime: 30 * 60 * 1000, // Cache por 30 minutos
  })

  // Extraer marcas únicas de los productos obtenidos
  const brands = React.useMemo(() => {
    if (!productsResponse?.message?.data) return []
    
    const allProducts = productsResponse.message.data
    console.log('🏷️ Extracting brands from products:', allProducts.length)
    
    // Crear Set para marcas únicas
    const uniqueBrands = new Set<string>()
    
    allProducts.forEach(product => {
      if (product.marca && product.marca.trim()) {
        uniqueBrands.add(product.marca.trim())
      }
    })
    
    // Convertir a array y ordenar
    const brandsArray = Array.from(uniqueBrands).sort()
    console.log('🏷️ Found unique brands:', brandsArray)
    
    return brandsArray
  }, [productsResponse])

  const handleSearch = () => {
    try {
      if (editable) {
        // Si es editable, ejecutar búsqueda
        if (onSearch) {
          onSearch(localQuery)
        } else {
          // Navegar a CategoryDetail con parámetros de búsqueda
          navigation.navigate('CategoryDetail', {
            searchQuery: localQuery,
            searchMode: true
          })
        }
      } else {
        // Si no es editable, solo navegar
        navigation.navigate('CategoryDetail')
      }
    } catch (error) {
      console.error('Search navigation error:', error)
      Alert.alert('Error', 'Failed to perform search')
    }
  }

  const handleTextChange = (text: string) => {
    setLocalQuery(text)
    
    // Debounce search - solo buscar después de 800ms sin escribir
    if (onSearch && editable) {
      clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        if (text.trim().length >= 2) {
          onSearch(text)
        }
      }, 800)
    }
  }

  // Manejar selección de marca
  const handleBrandSelect = (brand: string) => {
    setSelectedBrand(brand)
    setShowBrandDropdown(false)
    
    if (brand === '') {
      // Todas las marcas - limpiar búsqueda
      setLocalQuery('')
      if (onSearch) onSearch('')
    } else {
      // Buscar por marca específica
      const searchQuery = `marca:${brand}`
      setLocalQuery(searchQuery)
      if (onSearch) {
        onSearch(searchQuery)
      } else {
        // Navegar con filtro de marca
        navigation.navigate('CategoryDetail', {
          searchQuery: searchQuery,
          searchMode: true
        })
      }
    }
  }

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [])

  return (
    <View style={{ position: 'relative' }}>
      <LinearGradient
        start={{ x: 0.0, y: 0.0 }}
        end={{ x: 0.0, y: 1.0 }}
        colors={["#fff", "#fff"]}
        style={[styles.container, { flexDirection: viewRTLStyle }]}
      >
        <LinearGradient
          start={{ x: 0.0, y: 0.0 }}
          end={{ x: 0.0, y: 1.0 }}
          colors={["#fff", "#fff"]}
          style={[styles.menuItemContent, { flexDirection: viewRTLStyle }]}
        >
          {/* Contenedor del input que ocupa todo el espacio disponible */}
          <TouchableOpacity 
            style={[styles.searchContainer, { 
              flexDirection: viewRTLStyle,
              flex: 1, // Ocupa todo el espacio disponible
              paddingRight: 1, // Deja espacio para el filtro
            }]}
            onPress={() => {
              // Enfocar el input cuando se hace click en cualquier parte del área
              if (textInputRef.current) {
                textInputRef.current.focus();
              }
            }}
            activeOpacity={1} // Sin efecto visual al presionar
          >
            <View style={{ marginRight: 8 }}>
              <Search color={iconColorStyle} />
            </View>
            
            <TextInput
              ref={textInputRef}
              placeholder={t('transData.search')}
              placeholderTextColor={appColors.subtitle}
              style={[
                commonStyles.subtitleText,
                { 
                  textAlign: textRTLStyle, 
                  color: textColorStyle,
                  flex: 1, // Ocupa todo el espacio disponible
                  paddingVertical: 0, // Elimina padding vertical extra
                }
              ]}
              value={localQuery}
              onChangeText={handleTextChange}
              onSubmitEditing={handleSearch}
              editable={editable}
              returnKeyType="search"
              multiline={false}
              numberOfLines={1}
            />
          </TouchableOpacity>
          
          {/* Separador visual */}
          <View style={[styles.filterStyle, { 
            backgroundColor: appColors.subtitle + '30',
            width: 1,
            marginHorizontal: 8,
          }]} />
          
          {/* Icono de filtro con posición fija */}
          {show && (
            <TouchableOpacity 
              style={{
                padding: 8,
                justifyContent: 'center',
                alignItems: 'center',
                minWidth: 40, // Ancho mínimo para el área clickeable
              }}
              onPress={() => setShowBrandDropdown(!showBrandDropdown)}
            >
              <Filter color={iconColorStyle} />
            </TouchableOpacity>
          )}
        </LinearGradient>
      </LinearGradient>
  
      {/* Dropdown de marcas */}
      {showBrandDropdown && (
        <View style={{
          position: 'absolute',
          top: 75,
          right: 10,
          backgroundColor: 'white',
          borderRadius: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 3.84,
          elevation: 5,
          zIndex: 1000,
          maxHeight: 300,
          width: 180,
          borderWidth: 1,
          borderColor: '#E0E0E0',
        }}>
          <ScrollView>
            <TouchableOpacity
              style={{ 
                padding: 12, 
                borderBottomWidth: 1, 
                borderBottomColor: '#eee',
                backgroundColor: selectedBrand === '' ? '#E3F2FD' : 'transparent'
              }}
              onPress={() => handleBrandSelect('')}
            >
              <Text style={{ color: textColorStyle, fontSize: 13 }}>Todas las marcas</Text>
            </TouchableOpacity>
            {brands.map((brand, index) => (
              <TouchableOpacity
                key={index}
                style={{ 
                  padding: 12, 
                  borderBottomWidth: index < brands.length - 1 ? 1 : 0,
                  borderBottomColor: '#eee',
                  backgroundColor: selectedBrand === brand ? '#E3F2FD' : 'transparent'
                }}
                onPress={() => handleBrandSelect(brand)}
              >
                <Text style={{ color: textColorStyle, fontSize: 13 }}>{brand}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          {/* Mostrar total de marcas encontradas */}
          {brands.length > 0 && (
            <View style={{
              padding: 8,
              borderTopWidth: 1,
              borderTopColor: '#eee',
              backgroundColor: textColorStyle + '10'
            }}>
              <Text style={{ 
                color: textColorStyle + '80', 
                fontSize: 11, 
                textAlign: 'center' 
              }}>
                {brands.length} marcas disponibles
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  )
}