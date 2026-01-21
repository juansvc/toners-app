// src/components/categoryContainer/productContainer/index.tsx
import React from 'react'
import { View, Text } from 'react-native'
import { external } from '@src/style/external.css'
import { useValues } from '@src/context/valuesContext'
import { CategoryTreeContainer } from '../CategoryTreeContainer'
import { useNavigation } from '@react-navigation/native'
import { CategoryNode } from '@src/services/categories'

export function ProductContainer() {
  const { textColorStyle } = useValues()
  const navigation = useNavigation<any>()

  const handleCategorySelect = (category: CategoryNode) => {
    console.log('Category selected:', category.name)
    
    // Si es una categoría con subcategorías, navegar para explorarlas
    if (category.is_group === 1 && category.subs && category.subs.length > 0) {
      navigation.navigate('CategoryDetail', { 
        categoryName: category.name,
        parentCategory: category.name 
      })
    } else {
      // Si es categoría final, mostrar productos de esa categoría
      navigation.navigate('CategoryDetail', { 
        categoryFilter: category.name 
      })
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <CategoryTreeContainer 
        onCategorySelect={handleCategorySelect}
        showProductCount={true}
      />
    </View>
  )
}