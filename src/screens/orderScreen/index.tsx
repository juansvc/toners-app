import { Feather } from '@expo/vector-icons'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import { SolidLine } from '@src/commonComponents/solidLine'
import { useValues } from '@src/context/valuesContext'
import {
  type LineItem,
  type Order,
  tfacturaApiService,
} from '@src/services/api'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import { BackLeft } from '@src/utils/icon'
import images from '@src/utils/images'
import { useQuery } from '@tanstack/react-query'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'

// Componente para cada pedido individual (colapsable)
const OrderCollapsibleItem = ({ order }: { order: Order }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const { isDark, textColorStyle, linearColorStyle } = useValues()

  const getStatusStyle = (status: string) => {
    const s = status.toLowerCase()
    if (s === 'completed' || s === 'completado') {
      return { bg: '#D4F6D4', text: '#155724' }
    } else if (s === 'processing' || s === 'procesando') {
      return { bg: '#FFF3CD', text: '#856404' }
    } else if (s === 'cancelled' || s === 'cancelado') {
      return { bg: '#F8D7DA', text: '#721C24' }
    }
    return { bg: '#E2E3E5', text: '#383D41' }
  }

  const getStatusText = (status: string) => {
    const s = status.toLowerCase()
    if (s === 'completed') return 'Completado'
    if (s === 'processing') return 'Procesando'
    if (s === 'cancelled') return 'Cancelado'
    return status
  }

  const { bg, text } = getStatusStyle(order.status)

  return (
    <LinearGradient
      colors={linearColorStyle}
      style={{
        marginBottom: windowHeight(12),
        borderRadius: windowHeight(8),
        marginHorizontal: windowWidth(20),
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        padding: 1,
      }}
    >
      <View
        style={{
          backgroundColor: isDark ? '#2C2C2C' : 'white',
          borderRadius: windowHeight(7),
          overflow: 'hidden',
          flex: 1,
        }}
      >
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setIsExpanded(!isExpanded)}
          style={{
            padding: windowHeight(12),
          }}
        >
          {/* Header Row 1: ID & Status */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: windowHeight(8),
            }}
          >
            <Text
              style={[
                commonStyles.titleText19,
                { color: textColorStyle, fontSize: 16, fontWeight: 'bold' },
              ]}
            >
              Pedido #{order.name}
            </Text>
            <View
              style={{
                backgroundColor: bg,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 4,
              }}
            >
              <Text style={{ color: text, fontSize: 12, fontWeight: 'bold' }}>
                {getStatusText(order.status)}
              </Text>
            </View>
          </View>

          {/* Header Row 2: Date & Total */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text
              style={[
                commonStyles.subtitleText,
                {
                  fontSize: 13,
                  color: isDark ? '#CCCCCC' : appColors.textSecondary,
                },
              ]}
            >
              {new Date(order.date_created).toLocaleDateString('es-EC', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text
                style={[
                  commonStyles.titleText19,
                  {
                    color: appColors.primary,
                    fontWeight: 'bold',
                    fontSize: 16,
                  },
                ]}
              >
                ${(order.total || 0).toFixed(2)}
              </Text>
              <Feather
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={isDark ? '#CCCCCC' : appColors.textSecondary}
                style={{ marginLeft: 8 }}
              />
            </View>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View>
            <View style={{ padding: windowHeight(12), paddingTop: 0 }}>
              {/* Información de envío */}
              {(order.shipping?.type || order.tipo) && (
                <>
                  <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: windowWidth(5) }}>
                    <Text
                      style={[
                        commonStyles.titleText19,
                        { color: textColorStyle, fontSize: 14, fontWeight: 'bold' },
                      ]}
                    >
                      Costo de envío:
                    </Text>
                    {(order.shipping?.type === 'RETIRO EN LOCAL' || order.tipo === 'RETIRO EN LOCAL') ? (
                      <Text
                        style={[
                          commonStyles.subtitleText,
                          { color: isDark ? '#CCCCCC' : appColors.textSecondary, fontSize: 14 },
                        ]}
                      >
                        Gratis
                      </Text>
                    ) : (
                      <Text
                        style={[
                          commonStyles.subtitleText,
                          { color: isDark ? '#CCCCCC' : appColors.textSecondary, fontSize: 14 },
                        ]}
                      >
                        {order.shipping?.total && order.shipping.total > 0
                          ? `$${Number(order.shipping.total).toFixed(2)}`
                          : 'Gratis'}
                      </Text>
                    )}
                  </View>
                  <SolidLine />
                  <View />
                </>
              )}
              {/* Fin Información de envío */}
              {order.line_items.map((item: LineItem, index: number) => (
                <View
                  key={item.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: index === 0 ? 0 : windowHeight(12),
                  }}
                >
                  <Image
                    source={
                      item.image?.src
                        ? { uri: item.image.src }
                        : images.placeholder
                    }
                    style={{
                      width: windowHeight(50),
                      height: windowHeight(50),
                      borderRadius: 6,
                      backgroundColor: '#f0f0f0',
                    }}
                    resizeMode="cover"
                  />
                  <View style={{ flex: 1, marginLeft: windowWidth(10) }}>
                    <Text
                      numberOfLines={2}
                      style={[
                        commonStyles.titleText19,
                        {
                          color: textColorStyle,
                          fontSize: 14,
                          marginBottom: 2,
                        },
                      ]}
                    >
                      {item.name}
                    </Text>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Text
                        style={[
                          commonStyles.subtitleText,
                          { fontSize: 12, color: isDark ? '#AAAAAA' : '#888' },
                        ]}
                      >
                        Cant: {item.quantity} x ${(item.price || 0).toFixed(2)}
                      </Text>
                      <Text
                        style={[
                          commonStyles.titleText19,
                          {
                            fontSize: 14,
                            color: appColors.primary,
                            fontWeight: '600',
                          },
                        ]}
                      >
                        ${((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </LinearGradient>
  )
}

export function OrdersScreen() {
  const { textColorStyle, bgFullStyle } = useValues()
  const navigation = useNavigation()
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
    staleTime: 2 * 60 * 1000,
  })

  // Ordenar pedidos por fecha descendente
  const sortedOrders = orders
    ? [...orders].sort(
      (a, b) =>
        new Date(b.date_created).getTime() -
        new Date(a.date_created).getTime(),
    )
    : []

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
        renderItem={({ item }) => <OrderCollapsibleItem order={item} />}
        keyExtractor={item => item.name}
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
          paddingTop: windowHeight(10),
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
            { color: textColorStyle, marginLeft: 15, fontSize: 20 },
          ]}
        >
          Mis Pedidos
        </Text>
      </View>
      {renderContent()}
    </View>
  )
}
