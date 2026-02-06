import { useFocusEffect, useNavigation } from '@react-navigation/native'
import { SolidLine } from '@src/commonComponents/solidLine'
import { useValues } from '@src/context/valuesContext'
import {
  type LineItem,
  type Order,
  tfacturaApiService,
} from '@src/services/api' // Importa el servicio y las interfaces
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { BackLeft } from '@src/utils/icon'
import { useQuery } from '@tanstack/react-query'
import React, { useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'

// Componente para cada pedido individual (colapsable)
const OrderCollapsibleItem = ({ order }: { order: Order }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const { t } = useValues()

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'completado':
        return styles.statusCompleted
      case 'processing':
      case 'procesando':
        return styles.statusProcessing
      case 'cancelled':
      case 'cancelado':
        return styles.statusCancelled
      default:
        return styles.statusPending
    }
  }

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'Completado'
      case 'processing':
        return 'Procesando'
      case 'cancelled':
        return 'Cancelado'
      default:
        return status
    }
  }

  return (
    <View style={styles.orderCard}>
      <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)}>
        <View style={styles.orderSummary}>
          <View style={styles.orderHeader}>
            <Text style={styles.orderId}>Pedido #{order.name}</Text>
            <Text style={[styles.statusText, getStatusStyle(order.status)]}>
              {getStatusText(order.status)}
            </Text>
          </View>
          <View style={styles.orderDetails}>
            <Text style={styles.orderDate}>
              {new Date(order.date_created).toLocaleDateString('es-EC', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </Text>
            <Text style={styles.orderTotal}>
              Total: ${order.total.toFixed(2)}
            </Text>
          </View>
          <Text style={styles.expandIcon}>{isExpanded ? '▲' : '▼'}</Text>
        </View>
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.expandedContent}>
          <SolidLine />
          {order.line_items.map((item: LineItem) => (
            <View key={item.id} style={styles.productItem}>
              <Image
                source={
                  item.image?.src
                    ? { uri: item.image.src }
                    : require('@src/assets/images/placeholder.png')
                }
                style={styles.productImage}
              />
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.productDetails}>SKU: {item.sku}</Text>
                <Text style={styles.productDetails}>
                  Cantidad: {item.quantity}
                </Text>
              </View>
              <View style={styles.productPricing}>
                <Text style={styles.productPrice}>
                  ${item.price.toFixed(2)}
                </Text>
                <Text style={styles.productSubtotal}>
                  Total: ${(item.price * item.quantity).toFixed(2)}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}

export function OrdersScreen() {
  const { textColorStyle } = useValues()
  const [refetchKey, setRefetchKey] = useState(0)

  // useFocusEffect para recargar los datos cada vez que la pantalla se enfoca
  useFocusEffect(
    React.useCallback(() => {
      setRefetchKey(prev => prev + 1)
    }, []),
  )

  const {
    data: orders,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['user-orders', refetchKey],
    queryFn: () => tfacturaApiService.getOrders(),
    staleTime: 2 * 60 * 1000, // 2 minutos
  })

  const renderOrder = ({ item }: { item: Order }) => (
    <OrderCollapsibleItem order={item} />
  )
  const navigation = useNavigation()

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={appColors.primary} />
          <Text style={commonStyles.subtitleText}>Cargando tus pedidos...</Text>
        </View>
      )
    }

    if (error) {
      return (
        <View style={styles.centered}>
          <Text style={styles.errorText}>Error al cargar los pedidos.</Text>
          {/* <Text style={styles.errorSubtext}>{(error as Error).message}</Text> */}
        </View>
      )
    }

    if (!orders || orders.length === 0) {
      return (
        <View style={styles.centered}>
          <Text style={commonStyles.subtitleText}>No tienes pedidos aún.</Text>
        </View>
      )
    }

    return (
      <FlatList
        data={orders}
        renderItem={renderOrder}
        keyExtractor={item => item.name}
        contentContainerStyle={styles.listContainer}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        showsVerticalScrollIndicator={false}
      />
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: appColors.screenBg }]}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{ marginLeft: 16, marginTop: 32, marginBottom: 10, zIndex: 1 }}
      >
        <BackLeft />
      </TouchableOpacity>
      {renderContent()}
    </View>
  )
}

// Estilos para la pantalla
const orderStyles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 16,
  },
  listContainer: {
    padding: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: appColors.red,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  errorSubtext: {
    fontSize: 14,
    color: appColors.gray,
    textAlign: 'center',
    marginTop: 5,
  },
  orderCard: {
    backgroundColor: appColors.white,
    borderRadius: 8,
    overflow: 'hidden',
    // Sombra sutil
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderSummary: {
    padding: 16,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: appColors.primaryText,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  statusCompleted: {
    color: appColors.white,
    backgroundColor: appColors.success,
  },
  statusProcessing: {
    color: appColors.white,
    backgroundColor: appColors.warning,
  },
  statusCancelled: { color: appColors.white, backgroundColor: appColors.red },
  statusPending: { color: appColors.white, backgroundColor: appColors.info },
  orderDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderDate: {
    fontSize: 14,
    color: appColors.gray,
  },
  orderTotal: {
    fontSize: 16,
    color: appColors.primaryColor,
  },
  expandIcon: {
    position: 'absolute',
    right: 16,
    top: 16,
    fontSize: 18,
    color: appColors.gray,
  },
  expandedContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  productItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: appColors.bgLight,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 14,
    fontWeight: '400',
    color: appColors.primaryText,
    marginBottom: 4,
  },
  productDetails: {
    fontSize: 12,
    color: appColors.gray,
  },
  productPricing: {
    alignItems: 'flex-end',
  },
  productPrice: {
    fontSize: 14,
    color: appColors.primaryText,
  },
  productSubtotal: {
    fontSize: 12,
    fontWeight: 'bold',
    color: appColors.primary,
  },
})

// Exporta los estilos para que puedan ser usados
export const styles = orderStyles
