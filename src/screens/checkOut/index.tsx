import AsyncStorage from '@react-native-async-storage/async-storage'
import { CommonActions } from '@react-navigation/native'
import {
  BottomContainer,
  HeaderContainer,
  RadioButton,
  SolidLine,
} from '@src/commonComponents'
import { CongratulationsModal } from '@src/components/CongratulationsModal'
import { PaymentezCheckoutModal } from '@src/components/PaymentezCheckoutModal'
import { RequireLoginView } from '@src/commonComponents/requireLoginView'
import { useValues } from '@src/context/valuesContext'
import { tfacturaApiService } from '@src/services/api'
import { useCart } from '@src/services/cartService'
import {
  type CreateOrderRequest,
  orderService,
} from '@src/services/orderService'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { fontSizes } from '@src/themes/appConstant'
import { SendMoney } from '@src/utils/icon'
import images from '@src/utils/images'
import { usePostHog } from 'posthog-react-native'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { paymentezService } from '../../services/paymentez'
import { styles } from './style.css'

interface CheckoutScreenProps {
  navigation: {
    goBack: () => void
    navigate: (screen: string) => void
  }
}

export function CheckoutScreen({ navigation }: CheckoutScreenProps) {
  const {
    summary: cartSummary,
    items: cartItems,
    refreshCartStock,
    validateCartStock,
    clearCart,
  } = useCart()
  const [loading, setLoading] = useState(false)
  const [showCongratulations, setShowCongratulations] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'transfer'>(
    'card',
  )
  const [deliveryMethod, setDeliveryMethod] = useState<'shipping' | 'pickup'>(
    'shipping',
  )
  const [showBankDetails, setShowBankDetails] = useState(false)
  const [currentTotal, setCurrentTotal] = useState('0.00')
  const [createdOrderData, setCreatedOrderData] = useState<any>(null)
  const [selectedAddress, setSelectedAddress] = useState<any>(null)
  const [userData, setUserData] = useState<any>(null)
  const [loadingUserData, setLoadingUserData] = useState(true)
  const [finalOrderTotal, setFinalOrderTotal] = useState('0.00')

  // Paymentez new flow state
  const [isPaymentezModalVisible, setPaymentezModalVisible] = useState(false)
  const [paymentezReference, setPaymentezReference] = useState('')

  const isUserInfoComplete =
    typeof userData !== 'undefined'
      ? (() => {
          if (!userData) return false
          // Check required fields: Name, Email, Phone/Mobile, Address (Street), ID
          const hasName = userData.name && userData.name.trim().length > 0
          const hasEmail = userData.email && userData.email.trim().length > 0
          const hasPhone =
            (userData.phone && userData.phone.trim().length >= 10) ||
            (userData.mobile && userData.mobile.trim().length >= 10)
          const hasStreet = userData.street && userData.street.trim().length > 0
          // Identification is usually important for billing
          const hasId = userData.tax_id && userData.tax_id.trim().length >= 10

          return !!(hasName && hasEmail && hasPhone && hasStreet && hasId)
        })()
      : false

  const { bgFullStyle, textColorStyle, isDark, t, viewRTLStyle, textRTLStyle, isAuthenticated } =
    useValues()

  const posthog = usePostHog()

  useEffect(() => {
    loadUserData()
    handleRefreshStock()
    posthog.capture('checkout_started', {
      total_items: cartSummary?.totalItems,
      subtotal: cartSummary?.subtotal,
    })
  }, [
    cartSummary?.subtotal,
    cartSummary?.totalItems,
    handleRefreshStock,
    loadUserData,
    posthog,
  ])

  useEffect(() => {
    loadSelectedAddress()
  }, [loadSelectedAddress])

  useEffect(() => {
    const unsubscribe = (navigation as any).addListener('focus', () => {
      loadSelectedAddress()
      loadUserData()
    })
    return unsubscribe
  }, [navigation, loadSelectedAddress, loadUserData])

  useEffect(() => {
    setCurrentTotal(calculateTotal())
  }, [calculateTotal]) // Recalculate when cart or delivery method changes

  const loadUserData = async () => {
    try {
      setLoadingUserData(true)
      // Intentar obtener datos frescos de la API para la validación
      const apiUser = await tfacturaApiService.getMe()
      if (apiUser) {
        setUserData(apiUser)
        // Sincronizar almacenamiento local
        await AsyncStorage.setItem('userData', JSON.stringify(apiUser))
      }
    } catch (e) {
      console.log('Error cargando usuario de API, usando caché local', e)
      try {
        const jsonValue = await AsyncStorage.getItem('userData')
        if (jsonValue != null) {
          setUserData(JSON.parse(jsonValue))
        }
      } catch (storageError) {
        console.error('Error loading user data from storage', storageError)
      }
    } finally {
      setLoadingUserData(false)
    }
  }

  const loadSelectedAddress = async () => {
    try {
      const addressJson = await AsyncStorage.getItem('@toners_selected_address')
      const allAddressesJson = await AsyncStorage.getItem('@toners_addresses')
      let allAddresses: any[] = []

      if (allAddressesJson) {
        allAddresses = JSON.parse(allAddressesJson)
      }

      if (addressJson) {
        const selectedAddress = JSON.parse(addressJson)

        if (selectedAddress.id === 'billing_address') {
          const useBillingAsShipping =
            (await AsyncStorage.getItem('useBillingAsShipping')) === 'true'
          if (useBillingAsShipping) {
            setSelectedAddress(selectedAddress)
            return
          } else {
            await AsyncStorage.removeItem('@toners_selected_address')
          }
        } else {
          // Verify if the address still exists in the saved list
          const exists = allAddresses.find(
            (a: any) => a.id === selectedAddress.id,
          )

          if (exists) {
            setSelectedAddress(exists)
            return // Keep the manually selected address
          } else {
            await AsyncStorage.removeItem('@toners_selected_address')
          }
        }
      }

      // Fallback 1: Use billing info if enabled
      const useBillingAsShipping =
        (await AsyncStorage.getItem('useBillingAsShipping')) === 'true'
      if (useBillingAsShipping) {
        let uData = userData
        if (!uData) {
          const jsonValue = await AsyncStorage.getItem('userData')
          if (jsonValue) uData = JSON.parse(jsonValue)
        }
        if (uData) {
          const billingAddr = {
            id: 'billing_address',
            title: 'Mi Información de Facturación',
            address: uData.street || '',
            city: uData.ciudad || 'Loja', // Default city or extracted
            phoneNumber: uData.mobile || uData.phone || '',
            email: uData.email || '',
            zipCode: uData.codigo_postal || '110101',
            reference: uData.referencia || '',
          }
          setSelectedAddress(billingAddr)
          await AsyncStorage.setItem(
            '@toners_selected_address',
            JSON.stringify(billingAddr),
          )
          return
        }
      }

      // Fallback 2: If no valid selection, look for Default
      if (allAddresses.length > 0) {
        const defaultAddr = allAddresses.find((a: any) => a.isDefault)
        if (defaultAddr) {
          setSelectedAddress(defaultAddr)
          // Auto-select key for consistency
          await AsyncStorage.setItem(
            '@toners_selected_address',
            JSON.stringify(defaultAddr),
          )
        } else {
          setSelectedAddress(null)
        }
      } else {
        setSelectedAddress(null)
      }
    } catch (error) {
      console.log('Error loading address', error)
    }
  }

  const handleRefreshStock = async () => {
    try {
      setLoading(true)
      // Refrescar stock de productos en el carrito
      await refreshCartStock(async sku => {
        const response = await tfacturaApiService.getProduct(sku)
        return response.message
      })
    } catch (error) {
      console.error('Error cargando carrito:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateTotal = () => {
    if (!cartSummary) return '0.00'

    const subtotal = cartSummary.subtotal
    const discount = cartSummary.discount || 0

    // Si es recogida en local, no hay envío
    let shipping = 0
    if (deliveryMethod === 'shipping') {
      shipping = subtotal >= 300 ? 0 : 3
    }

    const total = subtotal - discount + shipping
    return total.toFixed(2)
  }

  const createOrderWithTransfer = async () => {
    try {
      setLoading(true)

      const firstName = userData?.name
        ? userData.name.split(' ')[0]
        : userData?.cliente
          ? userData.cliente.split(' ')[0]
          : userData?.first_name || ''
      const lastName = userData?.name
        ? userData.name.split(' ').slice(1).join(' ')
        : userData?.cliente
          ? userData.cliente.split(' ').slice(1).join(' ')
          : userData?.last_name || ''

      // Billing Data (User Data Priority)
      const billingPhone =
        userData?.mobile ||
        userData?.phone ||
        selectedAddress?.phoneNumber ||
        ''
      const billingEmail = userData?.email || selectedAddress?.email || ''
      const billingAddressLine =
        userData?.street || selectedAddress?.address || ''
      const billingCity = userData?.ciudad || 'Loja' // Default or from user if available
      const billingZip = userData?.codigo_postal || '110101'
      const billingReference = userData?.referencia || ''

      const billingAddress = {
        first_name: firstName,
        last_name: lastName,
        address_1: billingAddressLine,
        city: billingCity,
        state: 'LOJA',
        postcode: billingZip,
        email: billingEmail,
        phone: billingPhone,
        referencia: billingReference,
      }

      // Shipping Data (Selected Address Priority)
      const shippingPhone =
        selectedAddress?.phoneNumber ||
        userData?.mobile ||
        userData?.phone ||
        ''
      const shippingEmail = selectedAddress?.email || userData?.email || ''
      const shippingAddressLine =
        selectedAddress?.address || userData?.street || ''
      const shippingCity = selectedAddress?.city || userData?.ciudad || 'Loja'
      const shippingZip =
        selectedAddress?.zipCode || userData?.codigo_postal || '110101'
      const shippingReference =
        selectedAddress?.reference || userData?.referencia || ''

      const shippingAddressObj =
        deliveryMethod === 'pickup'
          ? {
              first_name: firstName,
              last_name: lastName,
              address_1: 'Tienda Toners',
              city: 'Loja',
              state: 'LOJA',
              postcode: '110101',
              email: shippingEmail,
              phone: shippingPhone,
              referencia: '',
              type: 'RETIRO EN LOCAL',
              total: 0,
            }
          : {
              first_name: firstName,
              last_name: lastName,
              address_1: shippingAddressLine,
              city: shippingCity,
              state: 'LOJA',
              postcode: shippingZip,
              email: shippingEmail,
              phone: shippingPhone,
              referencia: shippingReference,
              type: 'ENVIO A DOMICILIO',
              total: (cartSummary?.subtotal || 0) >= 300 ? 0 : 3,
            }

      const orderData: CreateOrderRequest = {
        payment_method: 'TRANSFERENCIA',
        billing: billingAddress,
        shipping: shippingAddressObj,
        line_items:
          cartSummary?.items.map(item => {
            const price = item.product.precios.precio_venta || 0
            return {
              product_id: item.product.name,
              quantity: item.quantity,
              price: price,
              total: price * item.quantity,
            }
          }) || [],
      }

      const orderResult = await orderService.createOrder(orderData)

      if (orderResult.success) {
        posthog.capture('order_completed', {
          order_id: (orderResult.message as any)?.id || orderResult.order_id,
          payment_method: 'transfer',
          delivery_method: deliveryMethod,
          total: calculateTotal(),
          total_items: cartSummary?.totalItems,
        })
        setCreatedOrderData({
          order_id: (orderResult.message as any)?.id || orderResult.order_id,
          status: (orderResult.message as any)?.status || 'pending',
        })
        setFinalOrderTotal(calculateTotal())
        await clearCart()
        setShowCongratulations(true)
      } else {
        Alert.alert('Error', `Error creando pedido: ${orderResult.error}`)
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error procesando pedido')
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async () => {
    try {
      setLoading(true)

      // Refrescar stock actualizado
      await refreshCartStock(async sku => {
        const response = await tfacturaApiService.getProduct(sku)
        return response.message
      })

      // Validar que todos los productos tienen stock
      const validation = await validateCartStock()

      if (!validation.valid) {
        Alert.alert(
          '⚠️ Stock Insuficiente',
          'Algunos productos ya no tienen stock disponible o la cantidad en tu carrito excede el stock:\n\n' +
            validation.errors.join('\n\n'),
          [{ text: 'OK', style: 'default' }],
        )
        setLoading(false)
        return
      }

      // Validación de transferencia
      if (paymentMethod === 'transfer') {
        Alert.alert(
          '💡 Instrucciones',
          'Realiza la transferencia a cualquiera de nuestras cuentas y envía el comprobante por WhatsApp o email. Tu pedido será procesado una vez confirmemos el pago.',
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Confirmar Pedido',
              onPress: async () => {
                await createOrderWithTransfer()
              },
            },
          ],
        )
        // No set loading false, because createOrderWithTransfer or the navigation/logic handles it
        // Or if user cancels, it's just 'cancel'.
        // Wait, if user clicks 'Cancelar', default style 'cancel' closes alert.
        setLoading(false) // Just in case user doesn't proceed.
        return
      }

      // Validar que hay items en el carrito
      if (!cartSummary || cartSummary.totalItems === 0) {
        Alert.alert('Error', 'Tu carrito está vacío')
        setLoading(false)
        return
      }

      // --- LOGICA NUEVA CON CHECKOUT MODAL ---
      // Preparar datos del usuario
      const firstName = userData?.cliente
        ? userData.cliente.split(' ')[0]
        : 'Cliente'
      const lastName = userData?.cliente
        ? userData.cliente.split(' ').slice(1).join(' ')
        : 'Toners'

      const user = {
        id: userData?.id
          ? String(userData.id)
          : `toners_guest_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        email: userData?.email || 'user@toners.ec',
        first_name: firstName,
        last_name: lastName,
        phone: userData?.mobile || selectedAddress?.phoneNumber,
      }

      const paymentOrder = {
        amount: parseFloat(calculateTotal()),
        description: `Compra Toners Store - ${cartSummary?.totalItems} items`,
        dev_reference: `TONERS_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      }

      try {
        const reference = await paymentezService.initReference(
          user,
          paymentOrder,
        )
        setPaymentezReference(reference)
        setPaymentezModalVisible(true)
        posthog.capture('payment_initiated', {
          payment_method: 'card',
          amount: paymentOrder.amount,
          total_items: cartSummary?.totalItems,
        })
      } catch (error: any) {
        Alert.alert('Error', `No se pudo iniciar el pago: ${error.message}`)
      }

      setLoading(false)
    } catch (_error) {
      setLoading(false)
      Alert.alert('Error', 'Error procesando pago. Intenta nuevamente.')
    }
  }

  const handlePaymentezSuccess = async (transaction: any) => {
    console.log('✅ Pago exitoso (Checkout Response):', transaction)
    setLoading(true)

    const user = {
      id: userData?.name || `toners_user_${Date.now()}`,
      email: userData?.email || 'user@toners.ec',
    }

    try {
      const firstName = userData?.name
        ? userData.name.split(' ')[0]
        : userData?.cliente
          ? userData.cliente.split(' ')[0]
          : userData?.first_name || ''
      const lastName = userData?.name
        ? userData.name.split(' ').slice(1).join(' ')
        : userData?.cliente
          ? userData.cliente.split(' ').slice(1).join(' ')
          : userData?.last_name || ''

      // Billing Data (User Data Logic)
      const billingPhone =
        userData?.mobile ||
        userData?.phone ||
        selectedAddress?.phoneNumber ||
        ''
      const billingEmail =
        userData?.email || selectedAddress?.email || user.email || ''
      const billingAddressLine =
        userData?.street || selectedAddress?.address || ''
      const billingCity = userData?.ciudad || 'Loja'
      const billingZip = userData?.codigo_postal || '110101'
      const billingReference = userData?.referencia || ''

      const billingAddress = {
        first_name: firstName,
        last_name: lastName,
        address_1: billingAddressLine,
        city: billingCity,
        state: 'LOJA',
        postcode: billingZip,
        email: billingEmail,
        phone: billingPhone,
        referencia: billingReference,
      }

      // Shipping Data (Selected Priority)
      const shippingPhone =
        selectedAddress?.phoneNumber ||
        userData?.mobile ||
        userData?.phone ||
        ''
      const shippingEmail =
        selectedAddress?.email || userData?.email || user.email || ''
      const shippingAddressLine =
        selectedAddress?.address || userData?.street || ''
      const shippingCity = selectedAddress?.city || userData?.ciudad || 'Loja'
      const shippingZip =
        selectedAddress?.zipCode || userData?.codigo_postal || '110101'
      const shippingReference =
        selectedAddress?.reference || userData?.referencia || ''

      const shippingAddressObj =
        deliveryMethod === 'pickup'
          ? {
              first_name: firstName,
              last_name: lastName,
              address_1: 'Tienda Toners',
              city: 'Loja',
              state: 'LOJA',
              postcode: '110101',
              email: shippingEmail,
              phone: shippingPhone,
              referencia: '',
              type: 'RETIRO EN LOCAL',
              total: 0,
            }
          : {
              first_name: firstName,
              last_name: lastName,
              address_1: shippingAddressLine,
              city: shippingCity,
              state: 'LOJA',
              postcode: shippingZip,
              email: shippingEmail,
              phone: shippingPhone,
              referencia: shippingReference,
              type: 'ENVIO A DOMICILIO',
              total: (cartSummary?.subtotal || 0) >= 300 ? 0 : 3,
            }

      // Crear pedido en la API después del pago exitoso
      const orderData: CreateOrderRequest = {
        payment_method: 'TARJETA',
        billing: billingAddress,
        shipping: shippingAddressObj,
        line_items:
          cartSummary?.items.map(item => {
            const price = item.product.precios.precio_venta || 0
            return {
              product_id: item.product.name,
              quantity: item.quantity,
              price: price,
              total: price * item.quantity,
            }
          }) || [],
        pago_nuvei: transaction,
      }

      const orderResult = await orderService.createOrder(orderData)

      if (orderResult.success) {
        console.log('✅ Pedido creado exitosamente')
        posthog.capture('order_completed', {
          order_id: orderResult.order_id,
          payment_method: 'card',
          delivery_method: deliveryMethod,
          total: calculateTotal(),
          total_items: cartSummary?.totalItems,
        })
        setCreatedOrderData(orderResult)
        setFinalOrderTotal(calculateTotal())
        await clearCart()
        setShowCongratulations(true)
      } else {
        Alert.alert(
          'Error',
          `Pago exitoso pero error creando pedido: ${orderResult.error}`,
        )
      }
    } catch (error: any) {
      Alert.alert(
        'Error',
        `Error procesando pedido tras pago exitoso: ${error.message}`,
      )
    } finally {
      setLoading(false)
    }
  }

  const handlePaymentezError = (error: any) => {
    console.log('🔴 Pago con error:', error)
    posthog.capture('payment_failed', {
      payment_method: 'card',
      error_description: error.description || error.message,
      total: currentTotal,
    })
    Alert.alert(
      'Error en Pago',
      error.description || error.message || 'La transacción no fue exitosa.',
    )
  }

  const handleViewOrder = () => {
    setShowCongratulations(false)
    ;(navigation as any).dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Drawer' }],
      }),
    )

    setTimeout(() => {
      // Ir explícitamente al Tab ProfileScreen dentro de la ruta Home (Drawer)
      ;(navigation as any).navigate('Home', { screen: 'ProfileScreen' })

      setTimeout(() => {
        ;(navigation as any).navigate('OrdersScreen', {
          openOrderId: createdOrderData?.order_id || createdOrderData?.name,
        })
      }, 100)
    }, 100)
  }

  const handleContinueShopping = () => {
    setShowCongratulations(false)
    ;(navigation as any).dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Drawer' }],
      }),
    )
    setTimeout(() => {
      ;(navigation as any).navigate('Home', { screen: 'HomeScreen' })
    }, 100)
  }

  if (!isAuthenticated) {
    return (
      <View style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}>
        <HeaderContainer value={t('transData.checkout')} />
        <RequireLoginView title="Completa tu compra" message="Inicia sesión para poder procesar tu pago y envíos." />
      </View>
    )
  }

  return (
    <View
      style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
    >
      <ScrollView
        style={[external.mh_20, { flex: 1 }]}
        contentContainerStyle={{
          paddingBottom: deliveryMethod === 'pickup' ? 100 : 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        <HeaderContainer value={t('transData.checkout')} />

        {!loadingUserData && !isUserInfoComplete && (
          <TouchableOpacity
            onPress={() => (navigation as any).navigate('UserInfoScreen')}
            style={[
              external.mh_20,
              external.mt_10,
              external.mb_15,
              {
                backgroundColor: '#FFEBEE',
                borderRadius: 8,
                padding: 12,
                flexDirection: 'row',
                alignItems: 'center',
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  commonStyles.subtitleText,
                  { color: '#D32F2F', fontWeight: 'bold' },
                ]}
              >
                ⚠️ Información Incompleta
              </Text>
              <Text style={{ color: '#D32F2F', marginTop: 4 }}>
                Completa la información de usuario en la sección de usuario
                antes de continuar.
              </Text>
            </View>
            <Text
              style={{
                fontSize: 24,
                color: '#D32F2F',
                fontWeight: 'bold',
                marginLeft: 10,
              }}
            >
              ›
            </Text>
          </TouchableOpacity>
        )}
        {/* Método de Entrega */}
        <View
          style={[
            styles.viewContainer,
            {
              borderRadius: 6,
              backgroundColor: isDark ? '#2B2D33' : '#FFFFFF',
            },
          ]}
        >
          <View style={[styles.menuItemContent]}>
            <Text
              style={[
                external.mh_15,
                external.mt_10,
                {
                  color: textColorStyle,
                  fontSize: fontSizes.FONT21,
                  fontWeight: 'bold',
                  marginLeft: 0,
                },
              ]}
            >
              Método de Entrega
            </Text>
            <SolidLine />

            {/* Envío a domicilio */}
            <View
              style={[
                external.fd_row,
                external.p_10,
                external.ai_center,
                { flexDirection: viewRTLStyle },
              ]}
            >
              <View
                style={[
                  styles.imgGround,
                  {
                    backgroundColor: '#FF9800',
                    justifyContent: 'center',
                    alignItems: 'center',
                  },
                ]}
              >
                <Text
                  style={{ color: '#FFF', fontSize: 20, fontWeight: 'bold' }}
                >
                  🚚
                </Text>
              </View>
              <View style={[external.ph_10, external.fg_9]}>
                <Text
                  style={[
                    commonStyles.subtitleText,
                    { color: textColorStyle, fontWeight: 'bold' },
                  ]}
                >
                  Envío a Domicilio
                </Text>
                <Text style={[commonStyles.subtitleText]}>
                  {(cartSummary?.subtotal || 0) >= 300
                    ? 'Envío Gratis'
                    : '+ $3.00'}
                </Text>
              </View>
              <RadioButton
                onPress={() => setDeliveryMethod('shipping')}
                checked={deliveryMethod === 'shipping'}
              />
            </View>

            {/* Detalles de Envío a Domicilio */}
            {deliveryMethod === 'shipping' && (
              <View
                style={[
                  external.mh_20,
                  external.mb_15,
                  {
                    backgroundColor: isDark ? '#2B2D33' : '#F5F5F5',
                    padding: 15,
                    borderRadius: 8,
                    borderLeftWidth: 4,
                    borderLeftColor: '#FF9800',
                  },
                ]}
              >
                {selectedAddress ? (
                  <>
                    <Text
                      style={[
                        commonStyles.subtitleText,
                        {
                          color: isDark ? textColorStyle : '#333',
                          fontWeight: 'bold',
                          marginBottom: 5,
                        },
                      ]}
                    >
                      📍 Enviando a: {selectedAddress.title}
                    </Text>
                    <Text
                      style={[
                        commonStyles.subtitleText,
                        {
                          color: isDark ? textColorStyle : '#555',
                          marginBottom: 5,
                        },
                      ]}
                    >
                      {selectedAddress.address}
                    </Text>
                    <Text
                      style={[
                        commonStyles.subtitleText,
                        {
                          color: isDark ? textColorStyle : '#555',
                          marginBottom: 10,
                        },
                      ]}
                    >
                      Tel: {selectedAddress.phoneNumber}
                    </Text>

                    <TouchableOpacity
                      onPress={() =>
                        (navigation as any).navigate('ChangeAddressScreen', {
                          isSelectionMode: true,
                        })
                      }
                      style={{
                        backgroundColor: '#FF9800',
                        paddingVertical: 8,
                        paddingHorizontal: 12,
                        borderRadius: 6,
                        alignSelf: 'flex-start',
                      }}
                    >
                      <Text style={{ color: 'white', fontWeight: 'bold' }}>
                        Cambiar Dirección
                      </Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <Text
                      style={[
                        commonStyles.subtitleText,
                        {
                          color: isDark ? textColorStyle : '#333',
                          marginBottom: 10,
                        },
                      ]}
                    >
                      No has seleccionado una dirección de envío.
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        (navigation as any).navigate('ChangeAddressScreen', {
                          isSelectionMode: true,
                        })
                      }
                      style={{
                        backgroundColor: '#FF9800',
                        paddingVertical: 8,
                        paddingHorizontal: 12,
                        borderRadius: 6,
                        alignSelf: 'flex-start',
                      }}
                    >
                      <Text style={{ color: 'white', fontWeight: 'bold' }}>
                        Seleccionar Dirección
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            )}

            {/* Recoger en tienda */}
            <View
              style={[
                external.fd_row,
                external.p_10,
                external.ai_center,
                { flexDirection: viewRTLStyle },
              ]}
            >
              <View
                style={[
                  styles.imgGround,
                  {
                    backgroundColor: '#9C27B0',
                    justifyContent: 'center',
                    alignItems: 'center',
                  },
                ]}
              >
                <Text
                  style={{ color: '#FFF', fontSize: 20, fontWeight: 'bold' }}
                >
                  🏪
                </Text>
              </View>
              <View style={[external.ph_10, external.fg_9]}>
                <Text
                  style={[
                    commonStyles.subtitleText,
                    { color: textColorStyle, fontWeight: 'bold' },
                  ]}
                >
                  Recoger en Tienda
                </Text>
                <Text style={[commonStyles.subtitleText]}>
                  Sin costo de envío
                </Text>
              </View>
              <RadioButton
                onPress={() => setDeliveryMethod('pickup')}
                checked={deliveryMethod === 'pickup'}
              />
            </View>

            {/* Detalles de Recoger en Tienda */}
            {deliveryMethod === 'pickup' && (
              <View
                style={[
                  external.mh_20,
                  external.mb_15,
                  {
                    backgroundColor: '#F5F5F5',
                    padding: 15,
                    borderRadius: 8,
                    borderLeftWidth: 4,
                    borderLeftColor: appColors.primary,
                  },
                ]}
              >
                <Text
                  style={[
                    commonStyles.subtitleText,
                    { color: '#333', fontWeight: 'bold', marginBottom: 5 },
                  ]}
                >
                  📍 Dirección de la Tienda:
                </Text>
                <Text
                  style={[
                    commonStyles.subtitleText,
                    { color: '#555', marginBottom: 10 },
                  ]}
                >
                  Sucre y Azuay esquina, Loja, Ecuador
                </Text>

                <TouchableOpacity
                  onPress={() => {
                    Linking.openURL('https://maps.app.goo.gl/DMiUmN7LZjkSZkqN9')
                  }}
                  style={{
                    backgroundColor: '#4285F4',
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    borderRadius: 6,
                    alignSelf: 'flex-start',
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      color: 'white',
                      fontWeight: 'bold',
                      marginRight: 5,
                    }}
                  >
                    🗺️
                  </Text>
                  <Text style={{ color: 'white', fontWeight: 'bold' }}>
                    Ver Ubicación en Maps
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Método de Pago */}
        <View
          style={[
            styles.viewContainer,
            {
              borderRadius: 6,
              backgroundColor: isDark ? '#2B2D33' : '#FFFFFF',
            },
          ]}
        >
          <View style={[styles.menuItemContent]}>
            <Text
              style={[
                external.mh_15,
                {
                  color: textColorStyle,
                  fontSize: fontSizes.FONT21,
                  fontWeight: 'bold',
                  marginLeft: 0,
                },
              ]}
            >
              Método de Pago
            </Text>
            <SolidLine />

            {/* Tarjeta */}
            <View
              style={[
                external.fd_row,
                external.p_10,
                external.ai_center,
                { flexDirection: viewRTLStyle },
              ]}
            >
              <View
                style={[
                  styles.imgGround,
                  {
                    backgroundColor: '#4CAF50',
                    justifyContent: 'center',
                    alignItems: 'center',
                  },
                ]}
              >
                <Text
                  style={{ color: '#FFF', fontSize: 20, fontWeight: 'bold' }}
                >
                  💳
                </Text>
              </View>
              <View style={[external.ph_10, external.fg_9]}>
                <Text
                  style={[
                    commonStyles.subtitleText,
                    { color: textColorStyle, fontWeight: 'bold' },
                  ]}
                >
                  Pago con Tarjeta
                </Text>
                <Text style={[commonStyles.subtitleText]}>
                  Tarjetas de crédito/débito
                </Text>
              </View>
              <RadioButton
                onPress={() => {
                  setPaymentMethod('card')
                  setShowBankDetails(false)
                }}
                checked={paymentMethod === 'card'}
              />
            </View>

            {/* Transferencia */}
            <View
              style={[
                external.fd_row,
                external.p_10,
                external.ai_center,
                { flexDirection: viewRTLStyle },
              ]}
            >
              <View
                style={[
                  styles.imgGround,
                  {
                    backgroundColor: '#2196F3',
                    justifyContent: 'center',
                    alignItems: 'center',
                  },
                ]}
              >
                <Text
                  style={{ color: '#FFF', fontSize: 20, fontWeight: 'bold' }}
                >
                  🏦
                </Text>
              </View>
              <View style={[external.ph_10, external.fg_9]}>
                <Text
                  style={[
                    commonStyles.subtitleText,
                    { color: textColorStyle, fontWeight: 'bold' },
                  ]}
                >
                  Transferencia Bancaria
                </Text>
                <Text style={[commonStyles.subtitleText]}>
                  Deposita y envía comprobante
                </Text>
              </View>
              <RadioButton
                onPress={() => {
                  setPaymentMethod('transfer')
                  setShowBankDetails(true)
                }}
                checked={paymentMethod === 'transfer'}
              />
            </View>
          </View>
        </View>

        {/* Datos Bancarios - mostrar solo si selecciona transferencia */}
        {showBankDetails && (
          <View
            style={[
              styles.viewContainer,
              {
                borderRadius: 6,
                backgroundColor: isDark ? '#2B2D33' : '#FFFFFF',
              },
            ]}
          >
            <View style={[styles.menuItemContent, external.p_15]}>
              <Text
                style={[
                  commonStyles.titleText19,
                  { color: textColorStyle, fontWeight: 'bold' },
                ]}
              >
                📋 Nuestros Datos Bancarios
              </Text>
              <SolidLine />

              {/* Datos de la Empresa */}
              <View style={[external.mt_10, external.ph_10]}>
                <Text
                  style={[
                    commonStyles.subtitleText,
                    {
                      color: textColorStyle,
                      fontWeight: 'bold',
                      marginBottom: 4,
                    },
                  ]}
                >
                  EMPRESA TECNOLOGICA TONERS CIA. LTDA.
                </Text>
                <Text
                  style={[commonStyles.subtitleText, { color: textColorStyle }]}
                >
                  RUC: 1191725847001
                </Text>
                <Text
                  style={[commonStyles.subtitleText, { color: textColorStyle }]}
                >
                  E-mail: servicioalcliente@toners.ec
                </Text>
              </View>

              {/* Banco de Loja */}
              <View
                style={[external.mt_10, external.fd_row, external.ai_center]}
              >
                <Image
                  source={images.bancoDeLoja}
                  style={[styles.imgGround]}
                  resizeMode="contain"
                />
                <View style={[external.ph_10, external.fg_1]}>
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      { color: appColors.primary, fontWeight: 'bold' },
                    ]}
                  >
                    Banco de Loja
                  </Text>
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      { color: textColorStyle },
                    ]}
                  >
                    Cuenta Corriente:{' '}
                    <Text style={{ fontWeight: 'bold' }}>2901390003</Text>
                  </Text>
                </View>
              </View>

              {/* Banco Pichincha */}
              <View
                style={[external.mt_10, external.fd_row, external.ai_center]}
              >
                <Image
                  source={images.bancoPichincha}
                  style={[styles.imgGround]}
                  resizeMode="contain"
                />
                <View style={[external.ph_10, external.fg_1]}>
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      { color: appColors.primary, fontWeight: 'bold' },
                    ]}
                  >
                    Banco Pichincha
                  </Text>
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      { color: textColorStyle },
                    ]}
                  >
                    Cuenta Corriente:{' '}
                    <Text style={{ fontWeight: 'bold' }}>3409402404</Text>
                  </Text>
                </View>
              </View>

              {/* Banco Internacional */}
              <View
                style={[external.mt_10, external.fd_row, external.ai_center]}
              >
                <Image
                  source={images.bancoInternacional}
                  style={[styles.imgGround]}
                  resizeMode="contain"
                />
                <View style={[external.ph_10, external.fg_1]}>
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      { color: appColors.primary, fontWeight: 'bold' },
                    ]}
                  >
                    Banco Internacional
                  </Text>
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      { color: textColorStyle },
                    ]}
                  >
                    Cuenta Corriente:{' '}
                    <Text style={{ fontWeight: 'bold' }}>0021006416</Text>
                  </Text>
                </View>
              </View>

              {/* Banco de Guayaquil */}
              <View
                style={[external.mt_10, external.fd_row, external.ai_center]}
              >
                <Image
                  source={images.bancoGuayaquil}
                  style={[styles.imgGround]}
                  resizeMode="contain"
                />
                <View style={[external.ph_10, external.fg_1]}>
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      { color: appColors.primary, fontWeight: 'bold' },
                    ]}
                  >
                    Banco de Guayaquil
                  </Text>
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      { color: textColorStyle },
                    ]}
                  >
                    Cuenta Corriente:{' '}
                    <Text style={{ fontWeight: 'bold' }}>8500605924</Text>
                  </Text>
                </View>
              </View>

              {/* CoopMego */}
              <View
                style={[external.mt_10, external.fd_row, external.ai_center]}
              >
                <Image
                  source={images.coopMego}
                  style={[styles.imgGround]}
                  resizeMode="contain"
                />
                <View style={[external.ph_10, external.fg_1]}>
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      { color: appColors.primary, fontWeight: 'bold' },
                    ]}
                  >
                    CoopMego
                  </Text>
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      { color: textColorStyle },
                    ]}
                  >
                    Cuenta Ahorros:{' '}
                    <Text style={{ fontWeight: 'bold' }}>401-01-092935</Text>
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => Linking.openURL('https://wa.me/+593981057766')}
                style={[
                  external.mt_10,
                  external.fd_row,
                  external.ai_center,
                  { justifyContent: 'center' },
                  {
                    backgroundColor: '#25D366',
                    paddingVertical: 10,
                    borderRadius: 8,
                  },
                ]}
              >
                <Image
                  source={require('@src/assets/images/auth/whatsapp.png')}
                  style={{
                    width: 24,
                    height: 24,
                    marginRight: 8,
                    tintColor: 'white',
                  }}
                  resizeMode="contain"
                />
                <Text
                  style={[
                    commonStyles.subtitleText,
                    { color: 'white', fontWeight: 'bold' },
                  ]}
                >
                  Enviar comprobante por WhatsApp
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  Linking.openURL('mailto:servicioalcliente@toners.ec')
                }
                style={[
                  external.mt_5,
                  external.mb_10,
                  external.fd_row,
                  external.ai_center,
                  { justifyContent: 'center' },
                  {
                    backgroundColor: '#2196F3',
                    paddingVertical: 10,
                    borderRadius: 8,
                  },
                ]}
              >
                <Text style={{ fontSize: 20, marginRight: 8 }}>✉️</Text>
                <Text
                  style={[
                    commonStyles.subtitleText,
                    { color: 'white', fontWeight: 'bold' },
                  ]}
                >
                  Enviar comprobante por Email
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {paymentMethod === 'card' && (
          <View
            style={[
              styles.viewContainer,
              {
                borderRadius: 6,
                backgroundColor: isDark ? '#2B2D33' : '#FFFFFF',
              },
            ]}
          >
            <View style={[styles.menuItemContent]}>
              <View style={[external.p_15, external.ai_center]}>
                <Text
                  style={[
                    commonStyles.subtitleText,
                    { color: textColorStyle, textAlign: 'center' },
                  ]}
                >
                  Serás redirigido a la pasarela segura de Paymentez para
                  completar tu pago.
                </Text>

                <View
                  style={[
                    external.fd_row,
                    external.mt_10,
                    { justifyContent: 'space-evenly', width: '100%' },
                  ]}
                >
                  <Image
                    source={images.visa}
                    style={{ width: 40, height: 25, resizeMode: 'contain' }}
                  />
                  <Image
                    source={images.masterCard}
                    style={{ width: 40, height: 25, resizeMode: 'contain' }}
                  />
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: bgFullStyle,
        }}
      >
        <BottomContainer
          leftValue={
            <View style={{ marginLeft: 20 }}>
              <Text
                style={[commonStyles.titleText19, { color: textColorStyle }]}
              >
                Total: ${currentTotal}
              </Text>
              <Text
                style={[commonStyles.subtitleText, { color: textColorStyle }]}
              >
                {cartSummary?.totalItems || 0} items
              </Text>
            </View>
          }
          value={
            <TouchableOpacity
              onPress={handlePayment}
              style={[
                external.fd_row,
                external.ai_center,
                external.pt_4,
                (deliveryMethod === 'shipping' && !selectedAddress) ||
                !isUserInfoComplete
                  ? { opacity: 0.5 }
                  : {},
              ]}
              disabled={
                loading ||
                (deliveryMethod === 'shipping' && !selectedAddress) ||
                !isUserInfoComplete
              }
            >
              {loading ? (
                <>
                  <ActivityIndicator
                    size="small"
                    color={appColors.screenBg}
                    style={{ marginRight: 8 }}
                  />
                  <Text style={styles.payNowText}>Procesando...</Text>
                </>
              ) : (
                <>
                  <SendMoney />
                  <Text style={styles.payNowText}>Pagar ahora</Text>
                </>
              )}
            </TouchableOpacity>
          }
        />
      </View>

      <CongratulationsModal
        isVisible={showCongratulations}
        onViewOrder={handleViewOrder}
        onContinueShopping={handleContinueShopping}
        orderTotal={parseFloat(finalOrderTotal)}
        paymentMethod={paymentMethod}
      />
      <PaymentezCheckoutModal
        visible={isPaymentezModalVisible}
        onClose={() => setPaymentezModalVisible(false)}
        reference={paymentezReference}
        userEmail={userData?.email || 'user@toners.ec'}
        onSuccess={handlePaymentezSuccess}
        onError={handlePaymentezError}
      />
    </View>
  )
}
