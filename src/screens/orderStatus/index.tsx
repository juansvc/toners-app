import { useNavigation } from '@react-navigation/native'
import {
  HeaderContainer,
  NavigationButton,
  SolidLine,
} from '@src/commonComponents'
import { OrderStepIndicator } from '@src/components'
import { useValues } from '@src/context/valuesContext'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { windowHeight } from '@src/themes/appConstant'
import images from '@src/utils/images'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { ScrollView, Text, View } from 'react-native'
import styles from './style.css'

export function OrderStatus({ route }: { route: any }) {
  const {
    bgFullStyle,
    textColorStyle,
    linearColorStyle,
    isDark,
    viewRTLStyle,
    t,
    textRTLStyle,
    currSymbol,
  } = useValues()
  const navigation = useNavigation()

  // Obtener datos del pedido desde los parámetros de navegación
  const {
    orderId,
    orderStatus = 'pending',
    cartItems = [],
  } = route?.params || {}

  console.log('📦 OrderStatus datos:', {
    orderId,
    orderStatus,
    cartItemsCount: cartItems.length,
    firstItem: cartItems[0],
  })

  const colors: [string, string, ...string[]] = isDark
    ? ['#3D3F45', '#45474B', '#2A2C32']
    : [appColors.screenBg, appColors.screenBg]

  return (
    <View
      style={[
        commonStyles.commonContainer,
        external.ph_20,
        { backgroundColor: bgFullStyle },
      ]}
    >
      <HeaderContainer
        value={t('transData.orderStatus')}
        hideBackArrow={true}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: windowHeight(100) }}
      >
        {/* TODO: Fecha quemada hasta que API devuelva fecha real */}
        {/* <View style={[external.as_center, external.mt_20]}>
          <Text style={styles.expectedDataStyle}>
            Fecha estimada de entrega
          </Text>
          <Text style={[styles.expectedData, { color: textColorStyle }]}>
            Miércoles 10 Diciembre
          </Text>
        </View> */}

        <LinearGradient
          start={{ x: 0.0, y: 0.0 }}
          end={{ x: 0.0, y: 1.0 }}
          colors={colors}
          style={[
            styles.whiteContainer,
            { shadowColor: appColors.shadowColor, borderRadius: 6 },
          ]}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={linearColorStyle}
            style={[
              styles.menuItemContent,
              { shadowColor: appColors.shadowColor },
            ]}
          >
            <View
              style={[styles.trackOrderView, { flexDirection: viewRTLStyle }]}
            >
              <Text
                style={[
                  commonStyles.subtitleText,
                  { color: textColorStyle },
                  { textAlign: textRTLStyle },
                ]}
              >
                {`Order ID : #${orderId || 'N/A'}`}
              </Text>
            </View>
            <SolidLine />

            {/* LISTA DE PRODUCTOS DEL PEDIDO */}
            {cartItems && cartItems.length > 0
              ? cartItems.map((item: any, index: number) => {
                  const productPrice =
                    item.product?.precios?.precio_venta ||
                    parseFloat(item.product?.standard_rate) ||
                    0
                  const quantity = parseInt(item.quantity) || 1
                  const total = productPrice * quantity

                  console.log('💰 Item precio:', {
                    sku: item.product?.item_code,
                    standard_rate: item.product?.standard_rate,
                    productPrice,
                    quantity,
                    total,
                  })

                  return (
                    <View key={`${item.product?.item_code}-${index}`}>
                      <View
                        style={[
                          external.fd_row,
                          external.ai_center,
                          { flexDirection: viewRTLStyle },
                        ]}
                      >
                        <View
                          style={[
                            styles.imgView,
                            { backgroundColor: isDark ? '#1A1C22' : '#F3F5FB' },
                          ]}
                        >
                          <Image
                            style={styles.img}
                            source={(() => {
                              const imageUrl =
                                item.product?.imagenes?.[0] ||
                                item.product?.image

                              if (imageUrl) {
                                if (imageUrl.startsWith('http')) {
                                  return { uri: imageUrl }
                                }
                                return {
                                  uri: `https://tonersst.tfactura.ec${imageUrl}`,
                                }
                              }

                              return images.placeholder
                            })()}
                            contentFit="contain"
                            transition={300}
                            placeholder={images.placeholder}
                            placeholderContentFit="contain"
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              commonStyles.titleText19,
                              { color: textColorStyle },
                              { textAlign: textRTLStyle },
                            ]}
                            numberOfLines={2}
                          >
                            {item.product?.item_name || 'Producto'}
                          </Text>
                          <Text
                            style={[
                              commonStyles.subtitleText,
                              { textAlign: textRTLStyle },
                            ]}
                          >
                            {`Cant: ${quantity}`}
                          </Text>
                          <Text
                            style={[
                              styles.text,
                              { color: textColorStyle },
                              { textAlign: textRTLStyle },
                            ]}
                          >
                            ${total.toFixed(2)}
                          </Text>
                        </View>
                      </View>
                      {index < cartItems.length - 1 && <SolidLine />}
                    </View>
                  )
                })
              : null}

            <OrderStepIndicator currentStatus={orderStatus} />
          </LinearGradient>
        </LinearGradient>

        <View style={[external.mt_25]}>
          <NavigationButton
            backgroundColor={appColors.primary}
            title={'Volver al Inicio'}
            color={appColors.screenBg}
            onPress={() => (navigation as any).navigate('Drawer')}
          />
        </View>
      </ScrollView>
    </View>
  )
}
