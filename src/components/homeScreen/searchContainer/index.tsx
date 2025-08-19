// src/components/homeScreen/searchContainer/index.tsx
import { TextInput, TouchableOpacity, View, Alert } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { external } from '@src/style/external.css'
import { commonStyles } from '@src/style/commonStyle.css'
import { Filter, Search } from '@src/utils/icon'
import styles from './style.css'
import appColors from '@src/themes/appColors'
import { LinearGradient } from 'expo-linear-gradient'
import { useValues } from '@App'
import { useNavigation } from '@react-navigation/native'

interface SearchContainerProps {
  show?: boolean
  onSearch?: (query: string) => void
  searchQuery?: string
  editable?: boolean
}

export function SearchContainer({ 
  show, 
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
    t,
  } = useValues()
  
  const navigation = useNavigation<any>()
  const [localQuery, setLocalQuery] = useState(searchQuery)
  const debounceRef = useRef<NodeJS.Timeout>()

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

  // Cleanup timeout on unmount
useEffect(() => {
  return () => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
  }
}, [])

  return (
    <TouchableOpacity 
      onPress={editable ? undefined : handleSearch}
      disabled={editable}
    >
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
          <View
            style={[styles.searchContainer, { flexDirection: viewRTLStyle }]}
          >
            <TouchableOpacity onPress={handleSearch}>
              <Search />
            </TouchableOpacity>
            
            <TextInput
              placeholder={t('transData.search')}
              placeholderTextColor={appColors.subtitle}
              style={[
                external.ph_5,
                commonStyles.subtitleText,
                { textAlign: textRTLStyle, color: textColorStyle },
                styles.aa,
              ]}
              value={localQuery}
              onChangeText={handleTextChange}
              onSubmitEditing={handleSearch}
              editable={editable}
              returnKeyType="search"
            />
          </View>
          
          <View style={styles.containerView}>
            {show && (
              <TouchableOpacity style={styles.filterStyle}>
                <View style={[external.mh_20]}>
                  <Filter />
                </View>
              </TouchableOpacity>
            )}
          </View>
        </LinearGradient>
      </LinearGradient>
    </TouchableOpacity>
  )
}