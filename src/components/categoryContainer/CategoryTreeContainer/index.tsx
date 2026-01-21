// src/components/categoryContainer/CategoryTreeContainer/index.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  Image
} from 'react-native';
import { categoryImages } from '@src/assets/images/categorias';
import { external } from '@src/style/external.css';
import { commonStyles } from '@src/style/commonStyle.css';
import { useValues } from '@src/context/valuesContext';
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

// Extend CategoryNode locally to support display properties
interface DisplayCategoryNode extends CategoryNode {
  displayName?: string;
  displayImage?: any;
  isPlaceholder?: boolean;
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

  // Define the strict order of 24 categories
  const TARGET_CATEGORIES = [
    'Laptops',
    'Celulares',
    'Smartwatches',
    'Tablets',
    'Headphones',
    'Impresoras',
    'All in One',
    'Desktop & Servidores',
    'Televisores',
    'Monitores',
    'Proyectores',
    'Cámaras de seguridad',
    'Tabletas Gráficas',
    'Auriculares & Manos Libres',
    'Teclados',
    'Mouse',
    'Parlantes / Bocinas',
    'Discos Duros Externos',
    'Pen Drive',
    'Routers',
    'Extensores',
    'Mochilas & Estuches',
    'Sistemas de Enfriamiento',
    'Energía & Protección'
  ];

  // Helper to flatten the category tree
  const flattenCategories = (nodes: CategoryNode[]): CategoryNode[] => {
    let flatList: CategoryNode[] = [];
    nodes.forEach(node => {
      flatList.push(node);
      if (node.subs && node.subs.length > 0) {
        flatList = flatList.concat(flattenCategories(node.subs));
      }
    });
    return flatList;
  };

  const allCategories = flattenCategories(categoryResponse?.message || []);

  const getCategoryConfig = (category: CategoryNode): { image: any, name?: string } => {
    const configMap: { [key: string]: { image: any, name?: string } } = {
      // 1. Laptops
      'Laptops': { image: categoryImages.img1 },
      'Computadoras': { image: categoryImages.img1, name: 'Laptops' },

      // 2. Celulares
      'Celulares': { image: categoryImages.img2 },
      'Celulares & Tablets': { image: categoryImages.img2, name: 'Celulares' },

      // 3. Smartwatch
      'Smartwatch': { image: categoryImages.img3 },

      // 4. Tablets
      'Tablets': { image: categoryImages.img4 },

      // 5. Headphones
      'Headphones': { image: categoryImages.img5 },

      // 6. Impresoras
      'Impresoras': { image: categoryImages.img6 },
      'Impresoras & Consumibles': { image: categoryImages.img6, name: 'Impresoras' },

      // 7. All in One
      'All in One': { image: categoryImages.img7 },

      // 8. Desktop & Servidores
      'Desktop & Servidores': { image: categoryImages.img8 },

      // 9. Televisores
      'Televisores': { image: categoryImages.img9 },
      'Electrónica, Audio & Video': { image: categoryImages.img9, name: 'Televisores' },

      // 10. Monitores
      'Monitores': { image: categoryImages.img10 },

      // 11. Proyectores
      'Proyectores': { image: categoryImages.img11 },

      // 12. Cámaras de seguridad
      'Cámaras de seguridad': { image: categoryImages.img12 },
      'Sistemas de Monitoreo': { image: categoryImages.img12, name: 'Cámaras de seguridad' },

      // 13. Tabletas Gráficas
      'Tabletas Gráficas': { image: categoryImages.img13 },

      // 14. Auriculares & Manos Libres
      'Auriculares & Manos Libres': { image: categoryImages.img14 },

      // 15. Teclados
      'Teclados': { image: categoryImages.img15 },
      'Accesorios de Computación': { image: categoryImages.img15, name: 'Teclados' },

      // 16. Mouse
      'Mouse': { image: categoryImages.img16 },

      // 17. Parlantes / Bocinas
      'Parlantes / Bocinas': { image: categoryImages.img17 },
      'Audio': { image: categoryImages.img17, name: 'Parlantes / Bocinas' },

      // 18. Discos Duros Externos
      'Discos Duros Externos': { image: categoryImages.img18 },
      'Almacenamiento': { image: categoryImages.img18, name: 'Discos Duros Externos' },

      // 19. Pen Drive
      'Pen Drive': { image: categoryImages.img19 },

      // 20. Routers
      'Routers': { image: categoryImages.img20 },
      'Conectividad & Redes': { image: categoryImages.img20, name: 'Routers' },

      // 21. Extensores
      'Extensores': { image: categoryImages.img21 },

      // 22. Mochilas & Estuches
      'Mochilas & Estuches': { image: categoryImages.img22 },

      // 23. Sistemas de Enfriamiento
      'Sistemas de Enfriamiento': { image: categoryImages.img23 },

      // 24. Energía & Protección
      'Energía & Protección': { image: categoryImages.img24 },

      // Other mappings for existing categories to closest match
      'Zona Gaming': { image: categoryImages.img15, name: 'Zona Gaming' },
      'Puntos de Venta & Sistemas de Facturación': { image: categoryImages.img6, name: 'Puntos de Venta' },
      'Software & Utilitarios': { image: categoryImages.img1, name: 'Software' },

      // Default
      default: { image: categoryImages.img1 }
    };

    return configMap[category.name] || configMap.default;
  };

  // Map target categories to API data or create placeholders
  const categories = TARGET_CATEGORIES.map((targetName, index) => {
    const config = getCategoryConfig({ name: targetName } as CategoryNode);

    // Find matching category in API data
    // Match by exact name OR by the mapped name in config
    const apiCategory = allCategories.find(c =>
      c.name === targetName ||
      (config.name && c.name === config.name) ||
      // Special case mappings from configMap reverse lookup could go here if needed
      // For now relying on the configMap to bridge the gap
      false
    );

    if (apiCategory) {
      return {
        ...apiCategory,
        // Override name/image for display purposes if needed, but keep ID for nav
        displayName: targetName,
        displayImage: config.image
      };
    } else {
      // Placeholder if not found in API
      return {
        name: targetName,
        displayName: targetName,
        displayImage: config.image,
        id: `placeholder-${index}`,
        is_group: 0, // Treat as leaf for search
        isPlaceholder: true
      };
    }
  });



  const handleCategoryPress = (category: any) => {
    if (onCategorySelect) {
      onCategorySelect(category);
    } else {
      // If it's a placeholder or we want to force search for these specific categories
      if (category.isPlaceholder) {
        navigation.navigate('CategoryDetail', {
          searchQuery: category.name,
          searchMode: true
        });
        return;
      }

      // Normal navigation
      if (category.is_group === 1 && category.subs && category.subs.length > 0) {
        navigation.navigate('CategoryDetail', {
          categoryName: category.name,
          parentCategory: category.name
        });
      } else {
        navigation.navigate('CategoryDetail', {
          categoryFilter: category.name
        });
      }
    }
  };

  const renderCategoryItem = ({ item, index }: { item: DisplayCategoryNode; index: number }) => {

    return (
      <View style={{
        width: windowWidth(117), // Slightly wider to reduce gap
      }}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => handleCategoryPress(item)}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={[bgFullStyle, bgFullStyle]}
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

              <View>
                <Text
                  style={[styles.categoryName]}
                  numberOfLines={1}
                >
                  {item.displayName || item.name}
                </Text>
              </View>
              <View style={styles.iconContainer}>
                <Image
                  source={item.displayImage || getCategoryConfig(item).image}
                  style={styles.categoryImage}
                />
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


      <FlatList
        data={categories}
        renderItem={renderCategoryItem}
        keyExtractor={(item, index) => `category-${item.name}-${index}`}
        numColumns={4}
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