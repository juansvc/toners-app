// src/components/categoryContainer/CategoryTreeContainer/index.tsx

import { useNavigation } from '@react-navigation/native'
import { useValues } from '@src/context/valuesContext'
import {
  type CategoryNode,
  tfacturaCategoriesService,
} from '@src/services/categories'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import { useQuery } from '@tanstack/react-query'
import React, { useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from 'react-native'
import { CategoryAccordion } from './CategoryAccordion'

interface CategoryTreeContainerProps {
  onCategorySelect?: (category: CategoryNode) => void
  showProductCount?: boolean
}

export function CategoryTreeContainer({
  onCategorySelect,
}: CategoryTreeContainerProps) {
  const { isDark, iconColorStyle, textColorStyle } = useValues()
  const navigation = useNavigation<any>()

  // Use the same query logic as we had in the drawer
  const {
    data: categoryResponse,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['category-tree-container'],
    queryFn: () => tfacturaCategoriesService.getCategoryTree(),
    // Cache for 10 min
    staleTime: 10 * 60 * 1000,
  })

  const mainCategories: CategoryNode[] =
    categoryResponse?.message && Array.isArray(categoryResponse.message)
      ? tfacturaCategoriesService.processRawCategories(categoryResponse.message)
      : []

  const handleItemPress = (item: CategoryNode): void => {
    // If external handler provided (e.g. for selection mode)
    if (onCategorySelect) {
      onCategorySelect(item)
      return
    }

    // Default navigation behavior
    console.log('Navigate to category from tree:', item.name)
    // Navigate with filter
    navigation.navigate('CategoryDetail', {
      categoryFilter: item.name,
      categoryName: item.name,
      parentCategory: item.parent,
    })
  }

  if (error) {
    return (
      <View style={{ padding: 20, alignItems: 'center' }}>
        <Text style={{ color: 'red' }}>Error loading categories</Text>
      </View>
    )
  }

  if (isLoading) {
    return (
      <View style={{ padding: 40, alignItems: 'center' }}>
        <ActivityIndicator size="small" color={iconColorStyle} />
        <Text style={{ marginTop: 10, color: textColorStyle }}>
          Cargando categorías...
        </Text>
      </View>
    )
  }

  return (
    <ScrollView
      style={localStyles.container}
      contentContainerStyle={localStyles.scrollContainer}
      showsVerticalScrollIndicator={false}
    >
      {mainCategories.length > 0 ? (
        mainCategories.map((category, index) => (
          <CategoryAccordion
            key={`tree-cat-${index}-${category.name}`}
            category={category}
            onPress={handleItemPress}
          />
        ))
      ) : (
        <View style={localStyles.emptyContainer}>
          <Text style={{ color: textColorStyle }}>
            No hay categorías disponibles
          </Text>
        </View>
      )}
    </ScrollView>
  )
}

// Keep SubcategoryList for legacy/specific usage if needed by other components
export function SubcategoryList({
  parentCategory,
  onSubcategorySelect,
}: {
  parentCategory: string
  onSubcategorySelect?: (subcategory: CategoryNode) => void
}) {
  const { textColorStyle } = useValues()
  const navigation = useNavigation<any>()

  const { data: categoryResponse } = useQuery({
    queryKey: ['subcategories-list', parentCategory],
    // Generally using tree cache should be fine if key matches
    queryFn: () => tfacturaCategoriesService.getCategoryTree(parentCategory),
  })

  const parentCategoryData = categoryResponse?.message?.find(
    (cat: CategoryNode) => cat.name === parentCategory,
  )

  const subcategories = parentCategoryData?.subs || []

  const handleSubcategoryPress = (subcategory: CategoryNode) => {
    if (onSubcategorySelect) {
      onSubcategorySelect(subcategory)
    } else {
      navigation.navigate('CategoryDetail', {
        categoryFilter: subcategory.name,
      })
    }
  }

  if (subcategories.length === 0) return null

  return (
    <View style={{ marginVertical: 10 }}>
      <Text
        style={[
          commonStyles.titleText19,
          { color: textColorStyle, marginBottom: 10 },
        ]}
      >
        Subcategorías de {parentCategory}:
      </Text>
      <FlatList
        data={subcategories}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => `sub-${item.name}-${index}`}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={{
              backgroundColor: '#E3F2FD',
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 16,
              marginRight: 8,
            }}
            onPress={() => handleSubcategoryPress(item)}
          >
            <Text style={{ color: '#1976D2', fontSize: 12 }}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  )
}

const localStyles = StyleSheet.create({
  container: {
    flex: 1, // Ensure it takes full height
  },
  scrollContainer: {
    paddingVertical: 10,
    paddingBottom: 20, // Add bottom padding for better scrolling experience
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
})
