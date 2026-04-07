import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  Feather,
  MaterialCommunityIcons,
} from '@expo/vector-icons'
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native'
import { SolidLine } from '@src/commonComponents/solidLine'
import { RequireLoginView } from '@src/commonComponents/requireLoginView'
import { useValues } from '@src/context/valuesContext'
import { type LineItem, type Order, tfacturaApiService } from '@src/services/api'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import images from '@src/utils/images'
import { BackLeft } from '@src/utils/icon'
import { useQuery } from '@tanstack/react-query'
import React, { useState, useEffect, useRef } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
  Modal,
  ScrollView,
  Platform,
  Alert
} from 'react-native'
import * as Clipboard from 'expo-clipboard'

// Función para mapear estado a colores y textos
const getStatusInfo = (status: string) => {
  const s = status ? status.toLowerCase() : ''
  if (s === 'completed' || s === 'completado' || s === 'entregado') {
    return { bg: '#4ade80', text: '#ffffff', label: 'Entregado' } // Verde
  }
  if (s === 'processing' || s === 'procesando' || s === 'en espera' || s === 'pending') {
    return { bg: '#fbbf24', text: '#ffff', label: 'En espera' } // Amarillo
  }
  if (s === 'cancelled' || s === 'cancelado' || s === 'expirado' || s === 'failed') {
    return { bg: '#fecdd3', text: '#9f1239', label: 'Expirado' } // Rojo/Rosa
  }
  if (s === 'refunded' || s === 'reembolsado') {
    return { bg: '#e2e8f0', text: '#475569', label: 'Reembolsado' }
  }
  return { bg: '#e2e3e5', text: '#383d41', label: status || 'Desconocido' }
}

// Componente para una tarjeta en la lista
const OrderCardItem = ({
  order,
  onPress,
}: {
  order: Order
  onPress: () => void
}) => {
  const { isDark, textColorStyle } = useValues()
  const { bg, text, label } = getStatusInfo(order.status)

  const isPickup = (order.shipping?.type?.toLowerCase().includes('local') || order.tipo?.toLowerCase().includes('local'))
  const shippingTypeStr = isPickup ? 'Recogida en el local' : (order.shipping?.type || order.tipo || 'A domicilio')

  // Determinar pago seguro
  const paymentMethod = order.payment_method || order.payment_method_title || order.billing?.payment_method_title || 'Transferencia Bancaria'

  // Sumar todos los items
  const productsCount = order.line_items?.reduce((acc, curr) => acc + (curr.quantity || 1), 0) || 0

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={{
        backgroundColor: isDark ? '#2C2C2C' : '#FFFFFF',
        borderRadius: 8,
        marginHorizontal: windowWidth(20),
        marginBottom: windowHeight(15),
        padding: windowWidth(15),
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: isDark ? 0 : 1,
        borderColor: '#e5e7eb',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      }}
    >
      <View style={{ width: 40, alignItems: 'flex-start', justifyContent: 'center' }}>
        <MaterialCommunityIcons
          name={isPickup ? "store-outline" : "truck-outline"}
          size={32}
          color={isDark ? "#FFF" : "#2C2C2C"}
        />
      </View>

      <View style={{ flex: 1, marginLeft: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
          <Text style={[commonStyles.titleText19, { color: textColorStyle, fontSize: 15, fontWeight: 'bold' }]}>
            PEDIDO #{order.name}
          </Text>
          <View style={{ backgroundColor: bg, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginLeft: 8 }}>
            <Text style={{ color: text, fontSize: 10, fontWeight: '700' }}>{label}</Text>
          </View>
        </View>

        <Text style={{ fontSize: 13, color: isDark ? '#CCC' : '#666', marginBottom: 2 }}>
          <Text style={{ fontWeight: '600', color: isDark ? '#FFF' : '#333' }}>Generado el:</Text> {new Date(order.date_created).toLocaleDateString('es-EC')}
        </Text>
        <Text style={{ fontSize: 13, color: isDark ? '#CCC' : '#666', marginBottom: 2 }}>
          <Text style={{ fontWeight: '600', color: isDark ? '#FFF' : '#333' }}>Productos:</Text> {productsCount}
        </Text>
        <Text style={{ fontSize: 13, color: isDark ? '#CCC' : '#666', marginBottom: 2 }}>
          <Text style={{ fontWeight: '600', color: isDark ? '#FFF' : '#333' }}>Pago:</Text> {paymentMethod}
        </Text>
        <Text style={{ fontSize: 13, color: isDark ? '#CCC' : '#666' }}>
          <Text style={{ fontWeight: '600', color: isDark ? '#FFF' : '#333' }}>Envío:</Text> {shippingTypeStr}
        </Text>
      </View>

      <View style={{ alignItems: 'center', justifyContent: 'center', width: 60 }}>
        <View style={{
          backgroundColor: '#e0f2fe',
          width: 32,
          height: 32,
          borderRadius: 16,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 4
        }}>
          <Feather name="info" size={18} color="#0284c7" />
        </View>
        <Text style={{ fontSize: 11, fontWeight: '800', color: '#0284c7' }}>TOTAL</Text>
        <Text style={{ fontSize: 12, fontWeight: '800', color: '#0284c7', marginTop: 2 }}>
          ${(order.total || 0).toFixed(2)}
        </Text>
      </View>
    </TouchableOpacity>
  )
}

// Modal para confirmar eliminación del historial
const DeleteConfirmationModal = ({
  visible,
  orderName,
  onClose,
  onConfirm
}: {
  visible: boolean
  orderName: string
  onClose: () => void
  onConfirm: () => void
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 16, width: '85%', padding: 20 }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#ef4444', textAlign: 'center', marginBottom: 10 }}>
            ¿Está seguro que desea eliminar el pedido #{orderName} de su historial?
          </Text>
          <Text style={{ fontSize: 14, color: '#4b5563', textAlign: 'center', marginBottom: 20, fontWeight: '500' }}>
            Esta opción no se puede deshacer
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10 }}>
            <TouchableOpacity
              onPress={onClose}
              style={{ flex: 1, backgroundColor: '#4ade80', padding: 12, borderRadius: 8, marginRight: 10, alignItems: 'center' }}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 15 }}>NO</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              style={{ flex: 1, backgroundColor: '#f97316', padding: 12, borderRadius: 8, marginLeft: 10, alignItems: 'center' }}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 15 }}>SI</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  )
}

// Pantalla de Detalle de Pedido
const OrderDetailScreen = ({
  order,
  onBack,
  onDeleteRequest
}: {
  order: Order
  onBack: () => void
  onDeleteRequest: () => void
}) => {
  const { isDark, textColorStyle, bgFullStyle } = useValues()
  const { bg, text, label } = getStatusInfo(order.status)

  const isPickup = (order.shipping?.type?.toLowerCase().includes('local') || order.tipo?.toLowerCase().includes('local'))
  const shippingCost = order.shipping?.total || 0

  const productsCount = order.line_items?.length || 0
  const totalAmount = order.total || 0
  const subTotal = totalAmount - shippingCost

  const copyToClipboard = async (textToCopy: string) => {
    await Clipboard.setStringAsync(textToCopy)
    Alert.alert('Copiado', 'SKU copiado al portapapeles', [{ text: 'OK' }], { cancelable: true })
  }

  return (
    <View style={{ flex: 1, backgroundColor: bgFullStyle }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: Platform.OS === 'ios' ? 50 : 20 }}>
        <TouchableOpacity onPress={onBack} style={{ backgroundColor: '#e0f2fe', width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="arrow-left" size={20} color="#0284c7" />
        </TouchableOpacity>
        <Text style={[commonStyles.titleText19, { flex: 1, textAlign: 'center', color: textColorStyle, fontSize: 20, fontWeight: 'bold' }]}>
          PEDIDO #{order.name}
        </Text>
        {label === 'Expirado' ? (
          <TouchableOpacity onPress={onDeleteRequest} style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="trash-2" size={24} color="#ef4444" />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 36, height: 36 }} />
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* Info Box */}
        <View style={{ paddingHorizontal: 20, marginBottom: 15 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: textColorStyle }}>Estado del pedido:</Text>
            <View style={{ backgroundColor: bg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, marginLeft: 10 }}>
              <Text style={{ color: text, fontSize: 12, fontWeight: '700' }}>{label}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: textColorStyle }}>Generado el:</Text>
            <Text style={{ fontSize: 15, color: isDark ? '#CCC' : '#555', marginLeft: 10 }}>
              {new Date(order.date_created).toLocaleDateString('es-EC')}
            </Text>
          </View>
          {label === 'Expirado' && (
            <View style={{ flexDirection: 'row', marginTop: 5 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: '#ef4444' }}>Motivo:</Text>
              <Text style={{ fontSize: 14, color: '#ef4444', marginLeft: 8, flex: 1, lineHeight: 20 }}>
                {order.status_reason || 'No se adjuntó el pago en el plazo establecido para el pedido.'}
              </Text>
            </View>
          )}
        </View>

        <View style={{ height: 6, backgroundColor: isDark ? '#333' : '#e5e7eb', marginBottom: 15 }} />

        {/* Productos */}
        <View style={{ paddingHorizontal: 20 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: textColorStyle, marginBottom: 12 }}>
            {productsCount} Artículo(s):
          </Text>

          {order.line_items?.map((item, index) => (
            <View
              key={index}
              style={{
                flexDirection: 'row',
                backgroundColor: isDark ? '#2c2c2c' : '#ffffff',
                borderWidth: 1,
                borderColor: isDark ? '#444' : '#e5e7eb',
                borderRadius: 8,
                padding: 12,
                marginBottom: 10
              }}
            >
              <Image
                source={item.image?.src ? { uri: item.image.src } : images.placeholder}
                style={{ width: 60, height: 60, resizeMode: 'contain', backgroundColor: '#f9fafb', borderRadius: 4 }}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: textColorStyle, marginBottom: 4 }} numberOfLines={2}>
                  {item.name} <Text style={{ fontWeight: 'bold' }}>(x {item.quantity || 1})</Text>
                </Text>
                <TouchableOpacity onPress={() => item.product_id && copyToClipboard(String(item.product_id))} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: isDark ? '#ccc' : '#4b5563' }}>SKU: </Text>
                  <Text style={{ fontSize: 12, color: isDark ? '#aaa' : '#6b7280', marginRight: 4 }}>{item.product_id || 'N/A'}</Text>
                  <Feather name="copy" size={12} color={isDark ? '#aaa' : '#6b7280'} />
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: isDark ? '#ccc' : '#4b5563' }}>
                    P. Unidad: <Text style={{ fontWeight: '400' }}>${(item.price || 0).toFixed(2)}</Text>
                  </Text>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#0284c7' }}>
                    TOTAL: ${((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Totales Resumen */}
        <View style={{ paddingHorizontal: 20, marginVertical: 15, alignItems: 'flex-end' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: textColorStyle, width: 90, textAlign: 'right' }}>TOTAL:</Text>
            <Text style={{ fontSize: 15, fontWeight: '700', color: textColorStyle, width: 90, textAlign: 'right' }}>${subTotal.toFixed(2)}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', width: 140, justifyContent: 'flex-end' }}>
              <MaterialCommunityIcons name="truck-outline" size={20} color={isDark ? '#ccc' : '#4b5563'} style={{ marginRight: 6 }} />
              <Text style={{ fontSize: 14, fontWeight: '700', color: textColorStyle }}>{isPickup ? 'Recogida en el local:' : (shippingCost === 0 ? 'Envío Gratuito:' : 'Costo de Envío:')}</Text>
            </View>
            <Text style={{ fontSize: 14, fontWeight: '700', width: 90, textAlign: 'right', color: textColorStyle }}>${shippingCost.toFixed(2)}</Text>
          </View>
          <View style={{ width: 180, height: 1.5, backgroundColor: isDark ? '#555' : '#111', marginVertical: 6 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '800', textAlign: 'right', marginRight: 10, color: textColorStyle }}>TOTAL DEL PEDIDO:</Text>
            <Text style={{ fontSize: 16, fontWeight: '800', width: 90, textAlign: 'right', color: textColorStyle }}>${totalAmount.toFixed(2)}</Text>
          </View>
        </View>

        <View style={{ height: 6, backgroundColor: isDark ? '#333' : '#e5e7eb', marginVertical: 10 }} />

        {/* Facturación */}
        <View style={{ paddingHorizontal: 20 }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: textColorStyle, marginBottom: 15 }}>Facturación:</Text>
          {Object.entries({
            'Cliente': order.cliente || order.billing?.first_name ? `${order.billing?.first_name || ''} ${order.billing?.last_name || ''}` : '',
            'Identificación': order.billing?.tax_id || order.billing?.cedula || '',
            'Celular': order.billing?.phone || '',
            'Correo': order.billing?.email || '',
            'Ciudad': order.billing?.city || '',
            'Dirección': order.billing?.address_1 || '',
            'Referencia': order.billing?.reference || order.billing?.referencia || order.billing?.address_2 || '',
          }).map(([key, value]) => {
            if (!value) return null;
            return (
              <View key={key} style={{ flexDirection: 'row', marginBottom: 6 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: isDark ? '#ccc' : '#4b5563', width: 110 }}>{key}:</Text>
                <Text style={{ fontSize: 14, color: isDark ? '#aaa' : '#6b7280', flex: 1 }}>{value}</Text>
              </View>
            )
          })}
        </View>

        <View style={{ height: 6, backgroundColor: isDark ? '#333' : '#e5e7eb', marginVertical: 15 }} />

        {/* Método de Pago */}
        <View style={{ paddingHorizontal: 20 }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: textColorStyle, marginBottom: 10 }}>Método de pago:</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 15, color: isDark ? '#aaa' : '#4b5563' }}>
              {order.payment_method || order.payment_method_title || order.billing?.payment_method_title || 'Transferencia Bancaria'}
            </Text>
          </View>
          {!!order.payment_method_info && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
              <Text style={{ fontSize: 13, color: isDark ? '#888' : '#888' }}>
                {order.payment_method_info}
              </Text>
            </View>
          )}
        </View>

        {/* Envío */}
        {!isPickup && (
          <>
            <View style={{ height: 6, backgroundColor: isDark ? '#333' : '#e5e7eb', marginVertical: 15 }} />
            <View style={{ paddingHorizontal: 20 }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: textColorStyle, marginBottom: 15 }}>Envío:</Text>
              {Object.entries({
                'Cliente': order.shipping?.first_name ? `${order.shipping?.first_name || ''} ${order.shipping?.last_name || ''}` : '',
                'Identificación': order.shipping?.tax_id || '',
                'Celular': order.shipping?.phone || '',
                'Dirección': order.shipping?.address_1 || '',
                'Referencia': order.shipping?.referencia || order.shipping?.reference || '',
              }).map(([key, value]) => {
                if (!value) return null;
                return (
                  <View key={key} style={{ flexDirection: 'row', marginBottom: 6 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: isDark ? '#ccc' : '#4b5563', width: 110 }}>{key}:</Text>
                    <Text style={{ fontSize: 14, color: isDark ? '#aaa' : '#6b7280', flex: 1 }}>{value}</Text>
                  </View>
                )
              })}
            </View>
          </>
        )}

      </ScrollView>
    </View>
  )
}

export function OrdersScreen() {
  const { textColorStyle, bgFullStyle, isAuthenticated } = useValues()
  const navigation = useNavigation()
  const route = useRoute<any>()
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const [deletedOrders, setDeletedOrders] = useState<string[]>([])
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const {
    data: orders,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['user-orders'],
    queryFn: () => tfacturaApiService.getOrders(),
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  })

  useFocusEffect(
    React.useCallback(() => {
      refetch()
      loadDeletedOrders()
    }, [refetch]),
  )

  const loadDeletedOrders = async () => {
    try {
      const stored = await AsyncStorage.getItem('@deleted_orders')
      if (stored) {
        setDeletedOrders(JSON.parse(stored))
      }
    } catch (e) {
      console.log('Error loading deleted orders', e)
    }
  }

  const handleDeleteOrder = async () => {
    if (!selectedOrder) return
    try {
      const updated = [...deletedOrders, selectedOrder.name.toString()]
      await AsyncStorage.setItem('@deleted_orders', JSON.stringify(updated))
      setDeletedOrders(updated)
      setShowDeleteModal(false)
      setSelectedOrder(null)
    } catch (e) {
      console.log('Error deleting order', e)
    }
  }

  // Ordenar pedidos por fecha descendente y filtrar los eliminados
  const activeOrders = orders
    ? [...orders].filter(o => !deletedOrders.includes(o.name.toString()))
    : []

  const sortedOrders = activeOrders.sort(
    (a, b) =>
      new Date(b.date_created).getTime() -
      new Date(a.date_created).getTime(),
  )

  const hasAutoOpenedRef = useRef(false)

  useEffect(() => {
    if (route.params?.openOrderId && sortedOrders.length > 0 && !hasAutoOpenedRef.current) {
      const targetId = String(route.params.openOrderId)
      const targetOrder = sortedOrders.find(
        o => String(o.name) === targetId,
      )
      if (targetOrder && !selectedOrder) {
        hasAutoOpenedRef.current = true
        setSelectedOrder(targetOrder)
      }
    }
  }, [route.params?.openOrderId, sortedOrders, selectedOrder])

  if (selectedOrder) {
    return (
      <>
        <OrderDetailScreen
          order={selectedOrder}
          onBack={() => setSelectedOrder(null)}
          onDeleteRequest={() => setShowDeleteModal(true)}
        />
        <DeleteConfirmationModal
          visible={showDeleteModal}
          orderName={selectedOrder.name}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDeleteOrder}
        />
      </>
    )
  }

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={[external.fx_1, external.ai_center, external.js_center]}>
          <ActivityIndicator size="large" color={appColors.primary} />
          <Text
            style={[
              commonStyles.subtitleText,
              { marginTop: 10, color: textColorStyle },
            ]}
          >
            Cargando tus pedidos...
          </Text>
        </View>
      )
    }

    if (error) {
      return (
        <View style={[external.fx_1, external.ai_center, external.js_center]}>
          <Text
            style={[
              commonStyles.titleText19,
              { color: appColors.error, marginBottom: 8 },
            ]}
          >
            Oops, algo salió mal.
          </Text>
          <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
            No pudimos cargar tus pedidos.
          </Text>
        </View>
      )
    }

    if (!sortedOrders || sortedOrders.length === 0) {
      return (
        <View style={[external.fx_1, external.ai_center, external.js_center]}>
          <Image
            source={images.beg} // Usando imagen de bolsa vacía o similar
            style={{
              width: windowWidth(150),
              height: windowHeight(150),
              resizeMode: 'contain',
              marginBottom: 20,
              opacity: 0.5,
            }}
          />
          <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
            Aún no has realizado ningún pedido.
          </Text>
        </View>
      )
    }

    return (
      <FlatList
        data={sortedOrders}
        renderItem={({ item }) => <OrderCardItem order={item} onPress={() => setSelectedOrder(item)} />}
        keyExtractor={item => item.name.toString()}
        contentContainerStyle={{ paddingVertical: windowHeight(20) }}
        showsVerticalScrollIndicator={false}
      />
    )
  }

  return (
    <View
      style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
    >
      <View
        style={{
          paddingHorizontal: windowWidth(20),
          paddingTop: Platform.OS === 'ios' ? 50 : windowHeight(10),
          paddingBottom: windowHeight(10),
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ padding: 5 }}
        >
          <BackLeft />
        </TouchableOpacity>
        <Text
          style={[
            commonStyles.titleText19,
            { color: textColorStyle, marginLeft: 15, fontSize: 20, fontWeight: '600' },
          ]}
        >
          MIS PEDIDOS
        </Text>
      </View>
      {!isAuthenticated ? (
        <RequireLoginView title="Mis Pedidos" message="Inicia sesión para ver el historial de tus pedidos." />
      ) : (
        renderContent()
      )}
    </View>
  )
}
