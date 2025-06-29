// src/components/categoryContainer/CategoryTreeContainer/index.tsx
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  FlatList, 
  ActivityIndicator,
  Alert 
} from 'react-native';
import { external } from '@src/style/external.css';
import { commonStyles } from '@src/style/commonStyle.css';
import { useValues } from '@App';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { 
  tfacturaCategoriesService, 
  CategoryNode 
} from '@src/services/categories';
import { windowWidth } from '@src/themes/appConstant';
import styles from './styles';


interface CategoryTreeContainerProps {
  onCategorySelect?: (category: CategoryNode) => void;
  showProductCount?: boolean;
  parentCategory?: string;
}

export function CategoryTreeContainer({ 
  onCategorySelect,
  showProductCount = true,
  parentCategory 
}: CategoryTreeContainerProps) {
  const { bgFullStyle, textColorStyle, linearColorStyle, linearColorStyleTwo, isDark } = useValues();
  const navigation = useNavigation<any>();

  const { data: categoryResponse, isLoading, error } = useQuery({
    queryKey: ['categories', parentCategory],
    queryFn: () => tfacturaCategoriesService.getCategoryTree(parentCategory),
    retry: 3,
    retryDelay: 1000,
  });

  const categories = categoryResponse?.message || [];

  const getCategoryIcon = (category: CategoryNode): string => {
    const iconMap: { [key: string]: string } = {
      // Principales
      'Zona Gaming': '🎮',
      'Software & Utilitarios': '💻',
      'Sistemas de Monitoreo': '📹',
      'Puntos de Venta & Sistemas de Facturación': '🛒',
      'Impresoras & Consumibles': '🖨️',
      'Energía & Protección': '⚡',
      'Electrónica, Audio & Video': '📺',
      'Electrodomésticos': '🏠',
      'Conectividad & Redes': '🌐',
      'Computadoras': '💻',
      'Celulares & Tablets': '📱',
      'Almacenamiento': '💾',
      'Accesorios de Computación': '⌨️',
      
      // Gaming
      'Teclados Gaming': '⌨️',
      'Mouse Gaming': '🖱️',
      'Headset Gaming': '🎧',
      'Monitores Gaming': '🖥️',
      'Tarjeta Video Gaming': '🎮',
      
      // Audio
      'Audio': '🔊',
      'Parlantes / Bocinas': '🔊',
      'Headphones': '🎧',
      'Barras de Sonido': '📯',
      
      // Video
      'Video': '📹',
      'Cámaras': '📷',
      'Monitores': '🖥️',
      'Proyectores': '📽️',
      'Drones': '🚁',
      
      // Computadoras
      'Laptops': '💻',
      'Desktop & Servidores': '🖥️',
      'All in One': '🖥️',
      'Mini PC': '🖨️',
      
      // Default
      default: category.is_group === 1 ? '📁' : '📄'
    };

    return iconMap[category.name] || iconMap.default;
  };

  const handleCategoryPress = (category: CategoryNode) => {
    if (onCategorySelect) {
      onCategorySelect(category);
    } else {
      // Si es una categoría con subcategorías, navegar para explorar
      if (category.is_group === 1 && category.subs && category.subs.length > 0) {
        navigation.navigate('CategoryDetail', { 
          categoryName: category.name,
          parentCategory: category.name 
        });
      } else {
        // Si es categoría final, mostrar productos
        navigation.navigate('CategoryDetail', { 
          categoryFilter: category.name 
        });
      }
    }
  };

  const renderCategoryItem = ({ item, index }: { item: CategoryNode; index: number }) => {
    const isGroupCategory = item.is_group === 1;
    const hasSubcategories = item.subs && item.subs.length > 0;
    
    return (
      <View style={{ 
        width: windowWidth(190), 
        marginHorizontal: windowWidth(6),
        marginBottom: 15 
      }}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => handleCategoryPress(item)}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={['#fff', '#fff']}
            style={[
              styles.categoryContainer,
              { backgroundColor: bgFullStyle }
            ]}
          >
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={['#fff', '#fff']}
              style={styles.categoryContent}
            >
              {/* Icono de categoría */}
              <View style={[
                styles.iconContainer, 
                { backgroundColor: isDark ? '#1A1C22' : '#F5F5F5' }
              ]}>
                <Text style={styles.categoryIcon}>
                  {getCategoryIcon(item)}
                </Text>
                {/* {isGroupCategory && (
                  <View style={styles.groupBadge}>
                    <Text style={styles.groupBadgeText}>📁</Text>
                  </View>
                )} */}
              </View>
              
              {/* Nombre de categoría */}
              <View style={styles.categoryInfo}>
                <Text 
                  style={[styles.categoryName, { color: textColorStyle }]}
                  numberOfLines={2}
                >
                  {item.name}
                </Text>
                
                {/* Información adicional */}
                {hasSubcategories && (
                  <Text style={[styles.subcategoryCount, { color: textColorStyle }]}>
                    {item.subs!.length} subcategorías
                  </Text>
                )}
                
                {showProductCount && item.product_count && (
                  <Text style={[styles.productCount, { color: textColorStyle }]}>
                    {item.product_count} productos
                  </Text>
                )}
                
                {/* Indicador de grupo */}
                {isGroupCategory && (
                  <View style={styles.groupIndicator}>
                    <Text style={[styles.groupIndicatorText, { color: textColorStyle }]}>
                      Ver subcategorías →
                    </Text>
                  </View>
                )}
              </View>
            </LinearGradient>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  };

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      {isLoading ? (
        <>
          <ActivityIndicator size="large" color={textColorStyle} />
          <Text style={[styles.emptyText, { color: textColorStyle }]}>
            Cargando categorías...
          </Text>
        </>
      ) : (
        <Text style={[styles.emptyText, { color: textColorStyle }]}>
          No hay categorías disponibles
        </Text>
      )}
    </View>
  );

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={[styles.errorText, { color: '#FF6B6B' }]}>
          Error al cargar categorías
        </Text>
        <TouchableOpacity
          onPress={() => window.location.reload()}
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {parentCategory && (
        <Text style={[styles.headerText, { color: textColorStyle }]}>
          📁 {parentCategory}
        </Text>
      )}
      
      <FlatList
        data={categories}
        renderItem={renderCategoryItem}
        keyExtractor={(item, index) => `category-${item.name}-${index}`}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyComponent}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={{ justifyContent: 'space-around', alignItems: 'center' }}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={40}
      />
    </View>
  );
}

// Componente para mostrar subcategorías en línea
export function SubcategoryList({ 
  parentCategory, 
  onSubcategorySelect 
}: { 
  parentCategory: string;
  onSubcategorySelect?: (subcategory: CategoryNode) => void;
}) {
  const { textColorStyle } = useValues();
  const navigation = useNavigation<any>();

  const { data: categoryResponse } = useQuery({
    queryKey: ['subcategories', parentCategory],
    queryFn: () => tfacturaCategoriesService.getCategoryTree(parentCategory),
  });

  const parentCategoryData = categoryResponse?.message?.find(
    (cat: CategoryNode) => cat.name === parentCategory
  );
  
  const subcategories = parentCategoryData?.subs || [];

  const handleSubcategoryPress = (subcategory: CategoryNode) => {
    if (onSubcategorySelect) {
      onSubcategorySelect(subcategory);
    } else {
      navigation.navigate('CategoryDetail', { 
        categoryFilter: subcategory.name 
      });
    }
  };

  if (subcategories.length === 0) return null;

  return (
    <View style={{ marginVertical: 10 }}>
      <Text style={[commonStyles.titleText19, { color: textColorStyle, marginBottom: 10 }]}>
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
            <Text style={{ color: '#1976D2', fontSize: 12 }}>
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}