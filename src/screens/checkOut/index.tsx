import { ActivityIndicator, Alert, Image, ScrollView, Text, TouchableOpacity, View, Linking, Platform, KeyboardAvoidingView } from 'react-native'
import React, { useState, useEffect } from 'react'
import { successfullyReset } from '@src/constant'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { commonStyles } from '@src/style/commonStyle.css'
import { fontSizes, windowWidth } from '@src/themes/appConstant'
import { Cross, SendMoney } from '@src/utils/icon'
import { styles } from './style.css'
import images from '@src/utils/images'
import { useValues } from '@App'
import { LinearGradient } from 'expo-linear-gradient'
import AsyncStorage from '@react-native-async-storage/async-storage'
import cartService, { CartSummary } from '@src/services/cartService'
import { orderService, CreateOrderRequest } from '@src/services/orderService'
import { CongratulationsModal } from '@src/components/CongratulationsModal'
import { TouchableWithoutFeedback, Keyboard } from 'react-native'
import {
  BottomContainer,
  CommonModal,
  HeaderContainer,
  NavigationButton,
  RadioButton,
  SolidLine,
  TextInputs,
} from '@src/commonComponents'
import { paymentezService } from '../../services/paymentez';
import { navigateToHome } from '@src/utils/navigationHelper'
import { tfacturaApiService } from '@src/services/api'

interface CheckoutScreenProps {
  navigation: {
    goBack: () => void
    navigate: (screen: string) => void
  }
}

export function CheckoutScreen({ navigation }: CheckoutScreenProps) {
  const [isModalVisible, setModalVisible] = useState<boolean>(false)
  const [selectedItem, setSelectedItem] = useState<number | null>(null)
  const [addItem, setAddItem] = useState<boolean>(false)
  const [savedCards, setSavedCards] = useState<any[]>([])
  const [cartSummary, setCartSummary] = useState<CartSummary | null>(null)
  const [loading, setLoading] = useState(false)
  const [showCongratulations, setShowCongratulations] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'transfer'>('card')
  const [deliveryMethod, setDeliveryMethod] = useState<'shipping' | 'pickup'>('shipping')
  const [showBankDetails, setShowBankDetails] = useState(false)
  const [currentTotal, setCurrentTotal] = useState('0.00')
  const [createdOrderData, setCreatedOrderData] = useState<any>(null)
  const [selectedAddress, setSelectedAddress] = useState<any>(null)
  const [userData, setUserData] = useState<any>(null)

  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem('userData')
      if (jsonValue != null) {
        setUserData(JSON.parse(jsonValue))
      }
    } catch (e) {
      console.error('Error loading user data', e)
    }
  }

  // Import useIsFocused dynamically or assume it's available if I add the import
  // But I can't add import easily here without context. 
  // I'll add the useEffect logic assuming imports are handled or I'll add them in a separate step.

  useEffect(() => {
    loadSelectedAddress()
  }, [])

  // Re-load address when screen comes into focus (requires useIsFocused or navigation listener)
  useEffect(() => {
    const unsubscribe = (navigation as any).addListener('focus', () => {
      loadSelectedAddress()
    })
    return unsubscribe
  }, [navigation])

  const loadSelectedAddress = async () => {
    try {
      const addressJson = await AsyncStorage.getItem('@toners_selected_address')
      const allAddressesJson = await AsyncStorage.getItem('@toners_addresses')

      if (addressJson) {
        const selectedAddress = JSON.parse(addressJson)

        // Verify if the address still exists in the saved list
        if (allAddressesJson) {
          const allAddresses = JSON.parse(allAddressesJson);
          const exists = allAddresses.find((a: any) => a.id === selectedAddress.id);

          if (exists) {
            // Update with latest data from the list (in case it was edited)
            setSelectedAddress(exists)
          } else {
            // Address no longer exists, clear it
            await AsyncStorage.removeItem('@toners_selected_address');
            setSelectedAddress(null);
          }
        } else {
          // No addresses saved at all
          await AsyncStorage.removeItem('@toners_selected_address');
          setSelectedAddress(null);
        }
      } else {
        setSelectedAddress(null)
      }
    } catch (error) {
      console.log('Error loading address', error)
    }
  }

  const paymentDatas = (index: number): void => {
    if (index < savedCards.length) {
      setSelectedItem(index === selectedItem ? null : index)
    }
  }

  const closeModal = (): void => {
    setModalVisible(false)
  }

  const closeSecondModel = (): void => {
    setAddItem(false)
  }

  useEffect(() => {
    setCurrentTotal(calculateTotal())
  }, [deliveryMethod, cartSummary])



  useEffect(() => {
    loadSavedCards()
    loadCartData()
  }, [])

  const loadSavedCards = async () => {
    try {
      const cardsData = await AsyncStorage.getItem('@toners_saved_cards')
      if (cardsData) {
        setSavedCards(JSON.parse(cardsData))
      }
    } catch (error) {
      console.error('Error cargando tarjetas:', error)
    }
  }

  const loadCartData = async () => {
    try {
      setLoading(true)
      await cartService.initializeCart()

      // Refrescar stock de productos en el carrito
      await cartService.refreshCartStock(async (sku) => {
        const response = await tfacturaApiService.getProduct(sku)
        return response.message
      })

      const summary = cartService.getCartSummary()
      setCartSummary(summary)
    } catch (error) {
      console.error('Error cargando carrito:', error)
    } finally {
      setLoading(false)
    }
  }

  // Función simple para MM/AA
  const handleExpiryChange = (text: string) => {
    let formatted = text.replace(/\D/g, '') // Solo números
    if (formatted.length >= 2) {
      formatted = formatted.slice(0, 2) + '/' + formatted.slice(2, 4)
    }
    return formatted
  }

  // Función simple para número de tarjeta
  const handleCardNumberChange = (text: string) => {
    let formatted = text.replace(/\D/g, '') // Solo números
    formatted = formatted.replace(/(\d{4})(?=\d)/g, '$1 ') // Espacio cada 4
    return formatted.slice(0, 19) // Máximo 19 caracteres
  }

  const addNewCard = async () => {
    try {
      setLoading(true)

      const user = {
        id: `toners_user_${Date.now()}`,
        email: 'user@tonersstore.com'
      }

      const result = await paymentezService.addCard(user, newCard)

      if (result.card?.token) {
        const newSavedCard = {
          token: result.card.token,
          type: result.card.type || 'CARD',
          number: result.card.number || newCard.number.slice(-4),
          holder_name: newCard.holder_name
        }

        const updatedCards = [...savedCards, newSavedCard]
        setSavedCards(updatedCards)
        await AsyncStorage.setItem('@toners_saved_cards', JSON.stringify(updatedCards))

        closeSecondModel()
        Alert.alert('✅ Éxito', 'Tarjeta agregada correctamente')
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo agregar la tarjeta')
    } finally {
      setLoading(false)
    }
  }

  const [newCard, setNewCard] = useState({
    number: '',
    holder_name: '',
    expiry_month: 12,
    expiry_year: 2026,
    cvc: '',
    expiry_display: ''
  })

  const {
    bgFullStyle,
    textColorStyle,
    linearColorStyle,
    isDark,
    t,
    viewRTLStyle,
    textRTLStyle,
  } = useValues()

  const colors: [string, string, ...string[]] = isDark
    ? ['#3D3F45', '#45474B', '#2A2C32']
    : [appColors.screenBg, appColors.screenBg]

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

      const orderData: CreateOrderRequest = {
        payment_method: "TRANSFERENCIA",
        billing: {
          first_name: userData?.cliente ? userData.cliente.split(' ')[0] : "Invitado",
          last_name: userData?.cliente ? userData.cliente.split(' ').slice(1).join(' ') : "",
          address_1: selectedAddress?.address || "Sucre y Azuay esquina",
          city: selectedAddress?.city || "Loja",
          state: "LOJA",
          postcode: selectedAddress?.zipCode || "94103",
          email: selectedAddress?.email || userData?.email || "usuario@gmail.com",
          phone: selectedAddress?.phoneNumber || userData?.mobile || "555-5555"
        },
        shipping: deliveryMethod === 'pickup' ? {
          first_name: "RETIRO",
          last_name: "EN LOCAL",
          address_1: "Tienda Toners",
          city: "Loja",
          state: "LOJA",
          postcode: "94103",
          email: userData?.email || "usuario@gmail.com",
          phone: userData?.mobile || "555-5555"
        } : {
          first_name: userData?.cliente ? userData.cliente.split(' ')[0] : "Invitado",
          last_name: userData?.cliente ? userData.cliente.split(' ').slice(1).join(' ') : "",
          address_1: selectedAddress?.address || "Sucre y Azuay esquina",
          city: selectedAddress?.city || "Loja",
          state: "LOJA",
          postcode: selectedAddress?.zipCode || "94103",
          email: selectedAddress?.email || userData?.email || "usuario@gmail.com",
          phone: selectedAddress?.phoneNumber || userData?.mobile || "555-5555"
        },
        line_items: cartSummary?.items.map(item => ({
          product_id: item.product.name, // Usar el SKU del producto
          quantity: item.quantity
        })) || []
      }

      const orderResult = await orderService.createOrder(orderData)

      if (orderResult.success) {
        setCreatedOrderData({
          order_id: (orderResult.message as any)?.id || orderResult.order_id,
          status: (orderResult.message as any)?.status || 'pending'
        })
        await cartService.clearCart()
        setShowCongratulations(true)
      } else {
        Alert.alert('Error', 'Error creando pedido: ' + orderResult.error)
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error procesando pedido')
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async () => {
    // Validar stock antes de procesar el pago
    try {
      setLoading(true)

      // Refrescar stock actualizado
      await cartService.refreshCartStock(async (sku) => {
        const response = await tfacturaApiService.getProduct(sku)
        return response.message
      })

      // Validar que todos los productos tienen stock
      const validation = await cartService.validateCartStock()

      if (!validation.valid) {
        Alert.alert(
          '⚠️ Stock Insuficiente',
          'Algunos productos ya no tienen stock disponible o la cantidad en tu carrito excede el stock:\n\n' +
          validation.errors.join('\n\n'),
          [
            { text: 'OK', style: 'default' }
          ]
        )

        // Recargar el carrito actualizado
        const summary = cartService.getCartSummary()
        setCartSummary(summary)
        return
      }

      setLoading(false)
    } catch (error) {
      setLoading(false)
      Alert.alert('Error', 'Error validando stock. Intenta nuevamente.')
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
            }
          }
        ]
      )
      return
    }

    // Validar que hay tarjetas guardadas
    if (savedCards.length === 0) {
      Alert.alert('Error', 'Agrega una tarjeta para continuar')
      return
    }

    // Validar que hay una tarjeta seleccionada
    if (selectedItem === null || !savedCards[selectedItem]) {
      Alert.alert('Error', 'Selecciona una tarjeta para continuar')
      return
    }

    // Validar que hay items en el carrito
    if (!cartSummary || cartSummary.totalItems === 0) {
      Alert.alert('Error', 'Tu carrito está vacío')
      return
    }

    try {
      setLoading(true)

      const user = {
        id: userData?.name || `toners_user_${Date.now()}`,
        email: userData?.email || 'user@toners.ec'
      }

      const paymentOrder = {
        amount: parseFloat(calculateTotal()),
        description: `Compra Toners Store - ${cartSummary?.totalItems} items`,
        dev_reference: `TONERS_${Date.now()}`,
      }

      let paymentResult
      if (selectedItem !== null && savedCards[selectedItem]) {
        // Pago con tarjeta guardada
        paymentResult = await paymentezService.payWithToken(
          user,
          paymentOrder,
          savedCards[selectedItem].token
        )
      } else {
        Alert.alert('Error', 'Método de pago no válido')
        return
      }

      // Verificar si el pago fue exitoso
      if (paymentResult.transaction?.status === 'success') {
        console.log('✅ Pago exitoso, creando pedido...')

        // Crear pedido en la API después del pago exitoso
        const orderData: CreateOrderRequest = {
          payment_method: "TARJETA",
          billing: {
            first_name: userData?.cliente ? userData.cliente.split(' ')[0] : "Invitado",
            last_name: userData?.cliente ? userData.cliente.split(' ').slice(1).join(' ') : "",
            address_1: selectedAddress?.address || "969 Market",
            city: selectedAddress?.city || "Loja",
            state: "LOJA",
            postcode: selectedAddress?.zipCode || "94103",
            email: selectedAddress?.email || userData?.email || user.email,
            phone: selectedAddress?.phoneNumber || userData?.mobile || "555-5555"
          },
          shipping: deliveryMethod === 'pickup' ? {
            first_name: "RETIRO",
            last_name: "EN LOCAL",
            address_1: "Tienda Toners",
            city: "Loja",
            state: "LOJA",
            postcode: "94103",
            email: userData?.email || "usuario@gmail.com",
            phone: userData?.mobile || "555-5555"
          } : {
            first_name: userData?.cliente ? userData.cliente.split(' ')[0] : "Invitado",
            last_name: userData?.cliente ? userData.cliente.split(' ').slice(1).join(' ') : "",
            address_1: selectedAddress?.address || "969 Market",
            city: selectedAddress?.city || "Loja",
            state: "LOJA",
            postcode: selectedAddress?.zipCode || "94103",
            email: selectedAddress?.email || userData?.email || user.email,
            phone: selectedAddress?.phoneNumber || userData?.mobile || "555-5555"
          },
          line_items: cartSummary?.items.map(item => ({
            product_id: item.product.name, // Usar el SKU del producto
            quantity: item.quantity
          })) || []
        }

        const orderResult = await orderService.createOrder(orderData)

        if (orderResult.success) {
          console.log('✅ Pedido creado exitosamente')
          setCreatedOrderData(orderResult)
          // Limpiar carrito
          await cartService.clearCart()
          // Mostrar modal de congratulations
          setShowCongratulations(true)
        } else {
          Alert.alert('Error', 'Pago exitoso pero error creando pedido: ' + orderResult.error)
        }
      } else {
        Alert.alert('Error', 'Pago fallido: ' + (paymentResult.transaction?.message || 'Error desconocido'))
      }
    } catch (error: any) {
      console.error('🔴 Error en proceso de pago:', error)
      Alert.alert('Error', error.message || 'Error procesando pago')
    } finally {
      setLoading(false)
    }
  }

  // funciones para el modal
  const handleViewOrder = () => {
    setShowCongratulations(false)
    // Crear una copia del carrito ANTES de navegar
    const itemsSnapshot = JSON.parse(JSON.stringify(cartSummary?.items || []))
    console.log('📸 Snapshot del carrito:', itemsSnapshot);

    (navigation as any).navigate('OrderStatus', {
      orderData: createdOrderData,
      orderId: createdOrderData?.order_id,
      orderStatus: createdOrderData?.status || 'pending',
      paymentMethod: paymentMethod,
      cartItems: itemsSnapshot,
      totalAmount: cartSummary?.subtotal || 0
    })
  }

  const handleContinueShopping = () => {
    setShowCongratulations(false)
    navigateToHome(navigation)
  }

  return (
    <View
      style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
    >
      <ScrollView
        style={[external.mh_20, { flex: 1 }]}
        contentContainerStyle={{ paddingBottom: deliveryMethod === 'pickup' ? 100 : 120 }}
        showsVerticalScrollIndicator={false}
      >
        <HeaderContainer
          value={t('transData.checkout')}
          onPress={() => navigation.goBack()}
        />
        {/* Método de Entrega */}
        <LinearGradient
          start={{ x: 0.0, y: 0.0 }}
          end={{ x: 0.0, y: 1.0 }}
          colors={colors}
          style={[
            styles.viewContainer,
            { borderRadius: 6 },
          ]}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={linearColorStyle}
            style={[styles.menuItemContent]}
          >
            <Text
              style={[
                external.mh_15,
                external.mt_10,
                { color: textColorStyle, fontSize: fontSizes.FONT21, fontWeight: 'bold', marginLeft: 0 },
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
              <View style={[styles.imgGround, { backgroundColor: '#FF9800', justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: '#FFF', fontSize: 20, fontWeight: 'bold' }}>🚚</Text>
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
                  {cartSummary && cartSummary.shipping === 0 ? 'Gratis' : `$${cartSummary?.shipping?.toFixed(2) || '3.00'}`}
                </Text>
              </View>
              <RadioButton
                onPress={() => setDeliveryMethod('shipping')}
                checked={deliveryMethod === 'shipping'}
              />
            </View>

            {/* Detalles de Envío a Domicilio */}
            {
              deliveryMethod === 'shipping' && (
                <View style={[external.mh_20, external.mb_15, {
                  backgroundColor: '#F5F5F5',
                  padding: 15,
                  borderRadius: 8,
                  borderLeftWidth: 4,
                  borderLeftColor: '#FF9800'
                }]}>
                  {selectedAddress ? (
                    <>
                      <Text style={[commonStyles.subtitleText, { color: '#333', fontWeight: 'bold', marginBottom: 5 }]}>
                        📍 Enviando a: {selectedAddress.title}
                      </Text>
                      <Text style={[commonStyles.subtitleText, { color: '#555', marginBottom: 5 }]}>
                        {selectedAddress.address}
                      </Text>
                      <Text style={[commonStyles.subtitleText, { color: '#555', marginBottom: 10 }]}>
                        Tel: {selectedAddress.phoneNumber}
                      </Text>

                      <TouchableOpacity
                        onPress={() => (navigation as any).navigate('ChangeAddressScreen', { isSelectionMode: true })}
                        style={{
                          backgroundColor: '#FF9800',
                          paddingVertical: 8,
                          paddingHorizontal: 12,
                          borderRadius: 6,
                          alignSelf: 'flex-start',
                        }}
                      >
                        <Text style={{ color: 'white', fontWeight: 'bold' }}>Cambiar Dirección</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <>
                      <Text style={[commonStyles.subtitleText, { color: '#333', marginBottom: 10 }]}>
                        No has seleccionado una dirección de envío.
                      </Text>
                      <TouchableOpacity
                        onPress={() => (navigation as any).navigate('ChangeAddressScreen', { isSelectionMode: true })}
                        style={{
                          backgroundColor: '#FF9800',
                          paddingVertical: 8,
                          paddingHorizontal: 12,
                          borderRadius: 6,
                          alignSelf: 'flex-start',
                        }}
                      >
                        <Text style={{ color: 'white', fontWeight: 'bold' }}>Seleccionar Dirección</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              )
            }

            {/* Recoger en tienda */}
            <View
              style={[
                external.fd_row,
                external.p_10,
                external.ai_center,
                { flexDirection: viewRTLStyle },
              ]}
            >
              <View style={[styles.imgGround, { backgroundColor: '#9C27B0', justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: '#FFF', fontSize: 20, fontWeight: 'bold' }}>🏪</Text>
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
            {
              deliveryMethod === 'pickup' && (
                <View style={[external.mh_20, external.mb_15, {
                  backgroundColor: '#F5F5F5',
                  padding: 15,
                  borderRadius: 8,
                  borderLeftWidth: 4,
                  borderLeftColor: appColors.primary
                }]}>
                  <Text style={[commonStyles.subtitleText, { color: '#333', fontWeight: 'bold', marginBottom: 5 }]}>
                    📍 Dirección de la Tienda:
                  </Text>
                  <Text style={[commonStyles.subtitleText, { color: '#555', marginBottom: 10 }]}>
                    Sucre y Azuay esquina, Loja, Ecuador
                  </Text>

                  <TouchableOpacity
                    onPress={() => {
                      // Abrir Google Maps
                      Linking.openURL('https://maps.app.goo.gl/DMiUmN7LZjkSZkqN9')
                    }}
                    style={{
                      backgroundColor: '#4285F4',
                      paddingVertical: 8,
                      paddingHorizontal: 12,
                      borderRadius: 6,
                      alignSelf: 'flex-start',
                      flexDirection: 'row',
                      alignItems: 'center'
                    }}
                  >
                    <Text style={{ color: 'white', fontWeight: 'bold', marginRight: 5 }}>🗺️</Text>
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>Ver Ubicación en Maps</Text>
                  </TouchableOpacity>
                </View>
              )
            }
          </LinearGradient>
        </LinearGradient>

        {/* Método de Pago */}
        <LinearGradient
          start={{ x: 0.0, y: 0.0 }}
          end={{ x: 0.0, y: 1.0 }}
          colors={colors}
          style={[
            styles.viewContainer,
            { borderRadius: 6 },
          ]}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={linearColorStyle}
            style={[styles.menuItemContent]}
          >
            <Text
              style={[
                external.mh_15,
                { color: textColorStyle, fontSize: fontSizes.FONT21, fontWeight: 'bold', marginLeft: 0 },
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
              <View style={[styles.imgGround, { backgroundColor: '#4CAF50', justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: '#FFF', fontSize: 20, fontWeight: 'bold' }}>💳</Text>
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
              <View style={[styles.imgGround, { backgroundColor: '#2196F3', justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: '#FFF', fontSize: 20, fontWeight: 'bold' }}>🏦</Text>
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
          </LinearGradient>
        </LinearGradient >

        {/* Datos Bancarios - mostrar solo si selecciona transferencia */}
        {
          showBankDetails && (
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={colors}
              style={[
                styles.viewContainer,
                { borderRadius: 6 },
              ]}
            >
              <LinearGradient
                start={{ x: 0.0, y: 0.0 }}
                end={{ x: 0.0, y: 1.0 }}
                colors={linearColorStyle}
                style={[styles.menuItemContent, external.p_15]}
              >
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
                  <Text style={[commonStyles.subtitleText, { color: textColorStyle, fontWeight: 'bold', marginBottom: 4 }]}>
                    EMPRESA TECNOLOGICA TONERS CIA. LTDA.
                  </Text>
                  <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                    RUC: 1191725847001
                  </Text>
                  <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                    E-mail: servicioalcliente@toners.ec
                  </Text>
                </View>

                {/* Banco de Loja */}
                <View style={[external.mt_10, external.fd_row, external.ai_center]}>
                  <Image source={images.bancoDeLoja} style={[styles.imgGround]} resizeMode="contain" />
                  <View style={[external.ph_10, external.fg_1]}>
                    <Text style={[commonStyles.subtitleText, { color: appColors.primary, fontWeight: 'bold' }]}>
                      Banco de Loja
                    </Text>
                    <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                      Cuenta Corriente: <Text style={{ fontWeight: 'bold' }}>2901390003</Text>
                    </Text>
                  </View>
                </View>

                {/* Banco Pichincha */}
                <View style={[external.mt_10, external.fd_row, external.ai_center]}>
                  <Image source={images.bancoPichincha} style={[styles.imgGround]} resizeMode="contain" />
                  <View style={[external.ph_10, external.fg_1]}>
                    <Text style={[commonStyles.subtitleText, { color: appColors.primary, fontWeight: 'bold' }]}>
                      Banco Pichincha
                    </Text>
                    <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                      Cuenta Corriente: <Text style={{ fontWeight: 'bold' }}>3409402404</Text>
                    </Text>
                  </View>
                </View>

                {/* Banco Internacional */}
                <View style={[external.mt_10, external.fd_row, external.ai_center]}>
                  <Image source={images.bancoInternacional} style={[styles.imgGround]} resizeMode="contain" />
                  <View style={[external.ph_10, external.fg_1]}>
                    <Text style={[commonStyles.subtitleText, { color: appColors.primary, fontWeight: 'bold' }]}>
                      Banco Internacional
                    </Text>
                    <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                      Cuenta Corriente: <Text style={{ fontWeight: 'bold' }}>0021006416</Text>
                    </Text>
                  </View>
                </View>

                {/* Banco de Guayaquil */}
                <View style={[external.mt_10, external.fd_row, external.ai_center]}>
                  <Image source={images.bancoGuayaquil} style={[styles.imgGround]} resizeMode="contain" />
                  <View style={[external.ph_10, external.fg_1]}>
                    <Text style={[commonStyles.subtitleText, { color: appColors.primary, fontWeight: 'bold' }]}>
                      Banco de Guayaquil
                    </Text>
                    <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                      Cuenta Corriente: <Text style={{ fontWeight: 'bold' }}>8500605924</Text>
                    </Text>
                  </View>
                </View>

                {/* CoopMego */}
                <View style={[external.mt_10, external.fd_row, external.ai_center]}>
                  <Image source={images.coopMego} style={[styles.imgGround]} resizeMode="contain" />
                  <View style={[external.ph_10, external.fg_1]}>
                    <Text style={[commonStyles.subtitleText, { color: appColors.primary, fontWeight: 'bold' }]}>
                      CoopMego
                    </Text>
                    <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                      Cuenta Ahorros: <Text style={{ fontWeight: 'bold' }}>401-01-092935</Text>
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
                    }
                  ]}
                >
                  <Image
                    source={require('@src/assets/images/auth/whatsapp.png')}
                    style={{ width: 24, height: 24, marginRight: 8, tintColor: 'white' }}
                    resizeMode="contain"
                  />
                  <Text style={[commonStyles.subtitleText, { color: 'white', fontWeight: 'bold' }]}>
                    Enviar comprobante por WhatsApp
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => Linking.openURL('mailto:servicioalcliente@toners.ec')}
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
                    }
                  ]}
                >
                  <Text style={{ fontSize: 20, marginRight: 8 }}>✉️</Text>
                  <Text style={[commonStyles.subtitleText, { color: 'white', fontWeight: 'bold' }]}>
                    Enviar comprobante por Email
                  </Text>
                </TouchableOpacity>


              </LinearGradient>
            </LinearGradient>
          )
        }

        {
          paymentMethod === 'card' && (
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={colors}
              style={[
                styles.viewContainer,
                { borderRadius: 6 },
              ]}
            >
              <LinearGradient
                start={{ x: 0.0, y: 0.0 }}
                end={{ x: 0.0, y: 1.0 }}
                colors={linearColorStyle}
                style={[
                  styles.menuItemContent,
                ]}
              >
                <View
                  style={[
                    external.fd_row,
                    external.js_space,
                    { flexDirection: viewRTLStyle },
                  ]}
                >
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      external.mh_15,
                      external.mt_10,
                      { color: textColorStyle, fontSize: fontSizes.FONT19 },
                    ]}
                  >
                    {t('transData.creditCard')}
                  </Text>
                  <TouchableOpacity onPress={() => setAddItem(true)}>
                    <Text style={styles.addnewCard}>
                      {t('transData.addNewCard')}
                    </Text>
                  </TouchableOpacity>
                </View>
                <SolidLine />
                {savedCards.length > 0 ? (
                  savedCards.map((card, index) => (
                    <View key={index}>
                      <View
                        style={[
                          external.fd_row,
                          external.p_10,
                          external.ai_center,
                          { flexDirection: viewRTLStyle },
                        ]}
                      >
                        <Image
                          style={styles.imgGround}
                          source={card.type?.toLowerCase().includes('visa') ? images.visa :
                            card.type?.toLowerCase().includes('master') ? images.masterCard :
                              images.visa} // Default visa
                        />
                        <View style={[external.ph_10, external.fg_9]}>
                          <Text
                            style={[
                              commonStyles.subtitleText,
                              { color: textColorStyle },
                              { textAlign: textRTLStyle },
                            ]}
                          >
                            {card.type?.toUpperCase() || 'TARJETA'} •••• {card.number || '****'}
                          </Text>
                          <Text
                            style={[
                              commonStyles.subtitleText,
                              { textAlign: textRTLStyle },
                            ]}
                          >
                            {card.holder_name || 'Titular'}
                          </Text>
                        </View>
                        <RadioButton
                          onPress={() => {
                            paymentDatas(index)
                          }}
                          checked={index === selectedItem}
                        />
                      </View>
                    </View>
                  ))
                ) : (
                  // Mostrar mensaje cuando no hay tarjetas
                  <View style={[{ padding: 20 }, external.ai_center]}>
                    <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                      No tienes tarjetas guardadas
                    </Text>
                    <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                      Agrega una nueva tarjeta para continuar
                    </Text>
                  </View>
                )}
              </LinearGradient>
            </LinearGradient>
          )
        }




      </ScrollView >

      <View style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: bgFullStyle,
      }}>
        {deliveryMethod === 'shipping' && cartSummary && cartSummary.subtotal < 300 && cartSummary.subtotal > 0 && (
          <View style={[external.mh_20, external.p_15, {
            backgroundColor: '#FFF3CD',
            borderRadius: 8,
            borderLeftWidth: 4,
            borderLeftColor: '#F0AD4E'
          }]}>
            <Text style={[commonStyles.subtitleText, { color: '#856404' }]}>
              💡 Agrega ${(300 - cartSummary.subtotal).toFixed(2)} más para obtener envío gratis
            </Text>
          </View>
        )}

        {deliveryMethod === 'shipping' && cartSummary && cartSummary.subtotal >= 300 && (
          <View style={[external.mh_20, external.p_15, {
            backgroundColor: '#D4F6D4',
            borderRadius: 8,
            borderLeftWidth: 4,
            borderLeftColor: appColors.primary
          }]}>
            <Text style={[commonStyles.subtitleText, { color: '#155724' }]}>
              🎉 ¡Felicidades! Tienes envío gratis
            </Text>
          </View>
        )}
        <BottomContainer
          leftValue={
            <View style={{ marginLeft: 20 }}>
              <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
                Total: ${currentTotal}
              </Text>
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                {cartSummary?.totalItems || 0} items
              </Text>
            </View>
          }
          value={
            <TouchableOpacity
              onPress={handlePayment}
              style={[external.fd_row, external.ai_center, external.pt_4]}
              disabled={loading}
            >
              {loading ? (
                <>
                  <ActivityIndicator size="small" color={appColors.screenBg} style={{ marginRight: 8 }} />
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

      <CommonModal
        isVisible={addItem}
        closeModal={closeSecondModel}
        value={
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ width: '100%' }}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : -200}
          >
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
              <View style={{
                backgroundColor: 'white',
                padding: 20,
                borderRadius: 10,
              }}>
                <View style={[external.fd_row, external.ai_center, external.js_space]}>
                  <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
                    Agregar Nueva Tarjeta
                  </Text>
                  <TouchableOpacity onPress={closeSecondModel}>
                    <Cross />
                  </TouchableOpacity>
                </View>
                <SolidLine />

                <TextInputs
                  title="Número de Tarjeta"
                  placeHolder="4111 1111 1111 1111"
                  keyboardType="numeric"
                  maxLength={19}
                  value={newCard.number}
                  onChangeText={(text) => {
                    const formatted = handleCardNumberChange(text)
                    setNewCard({ ...newCard, number: formatted })
                  }}
                />
                <TextInputs
                  title="Nombre del Titular"
                  placeHolder="Tu Nombre"
                  onChangeText={(text) => setNewCard({ ...newCard, holder_name: text })}
                />

                <View style={[external.fd_row, external.ai_center]}>
                  <View style={{ width: '45%', marginHorizontal: 10 }}>
                    <TextInputs
                      title="CVV"
                      placeHolder="123"
                      keyboardType="numeric"
                      maxLength={4}
                      value={newCard.cvc}
                      onChangeText={(text) => setNewCard({ ...newCard, cvc: text.replace(/\D/g, '') })}
                    />
                  </View>
                  <View style={{ width: '45%', marginHorizontal: 10 }}>
                    <TextInputs
                      title="MM/AA"
                      placeHolder="12/26"
                      keyboardType="numeric"
                      maxLength={5}
                      value={newCard.expiry_display}
                      onChangeText={(text) => {
                        const formatted = handleExpiryChange(text)
                        const [month, year] = formatted.split('/')
                        setNewCard({
                          ...newCard,
                          expiry_display: formatted,
                          expiry_month: parseInt(month) || 12,
                          expiry_year: parseInt(`20${year}`) || 2026
                        })
                      }}
                    />
                  </View>
                </View>

                <View style={[external.js_space, external.mt_16]}>
                  <NavigationButton
                    backgroundColor={appColors.screenBg}
                    title="Cancelar"
                    onPress={closeSecondModel}
                    gray={true}
                  />
                  <SolidLine />
                  <NavigationButton
                    backgroundColor={appColors.primary}
                    title="Agregar"
                    color={appColors.screenBg}
                    onPress={addNewCard}
                  />
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        }
      />
      <CongratulationsModal
        isVisible={showCongratulations}
        onViewOrder={handleViewOrder}
        onContinueShopping={handleContinueShopping}
        orderTotal={parseFloat(calculateTotal())}
        paymentMethod={paymentMethod}
      />
    </View >
  )
}


