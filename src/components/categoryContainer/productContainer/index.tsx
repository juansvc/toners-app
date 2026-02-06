// src/components/categoryContainer/productContainer/index.tsx

import { useNavigation } from '@react-navigation/native'
import { useValues } from '@src/context/valuesContext'
import type { CategoryNode } from '@src/services/categories'
import { external } from '@src/style/external.css'
import React from 'react'
import { Text, View } from 'react-native'
import { CategoryTreeContainer } from '../CategoryTreeContainer'

export function ProductContainer() {
  const { textColorStyle } = useValues()
  const navigation = useNavigation<any>()

  const handleCategorySelect = (category: CategoryNode) => {
    console.log('Category selected:', category.name)

    // Si es una categoría con subcategorías, navegar para explorarlas
    if (category.is_group === 1 && category.subs && category.subs.length > 0) {
      navigation.navigate('CategoryDetail', {
        categoryName: category.name,
        parentCategory: category.name,
      })
    } else {
      // Si es categoría final, mostrar productos de esa categoría
      navigation.navigate('CategoryDetail', {
        categoryFilter: category.name,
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
