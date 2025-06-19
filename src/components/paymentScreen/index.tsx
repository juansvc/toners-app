import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native'
import { useValues } from '@App'
import { usePaymentez, CardData, PaymentData, PaymentResponse } from '@src/services/paymentez'
import { FullHeader } from '@src/commonComponents'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import { styles } from './style.css'

interface PaymentScreenProps {
  navigation: {
    navigate: (screen: string, params?: any) => void
    goBack: () => void
  }
  route: {
    params: {
      orderAmount: number
      orderDescription: string
      orderReference: string
      userEmail: string
      userId: string
    }
  }
}

export function PaymentScreen({ navigation, route }: PaymentScreenProps) {
  const { bgFullStyle, textColorStyle, iconColorStyle } = useValues()
  const { processCardPayment, detectCardType, formatCardNumber } = usePaymentez()
  
  const [isLoading, setIsLoading] = useState(false)
  const [cardData, setCardData] = useState<CardData>({
    number: '',
    holder_name: '',
    expiry_month: 0,
    expiry_year: 0,
    cvc: '',
  })

  const [errors, setErrors] = useState<{[key: string]: string}>({})
  const [cardType, setCardType] = useState<string>('unknown')

  const { orderAmount, orderDescription, orderReference, userEmail, userId } = route.params

  useEffect(() => {
    if (cardData.number) {
      const type = detectCardType(cardData.number)
      setCardType(type)
    }
  }, [cardData.number, detectCardType])

  const validateForm = (): boolean => {
    const newErrors: {[key: string]: string} = {}

    // Validar número de tarjeta
    if (!cardData.number || cardData.number.replace(/\s/g, '').length < 13) {
      newErrors.number = 'Número de tarjeta inválido'
    }

    // Validar nombre del titular
    if (!cardData.holder_name || cardData.holder_name.trim().length < 2) {
      newErrors.holder_name = 'Nombre del titular requerido'
    }

    // Validar mes de expiración
    if (!cardData.expiry_month || cardData.expiry_month < 1 || cardData.expiry_month > 12) {
      newErrors.expiry_month = 'Mes inválido'
    }

    // Validar año de expiración
    const currentYear = new Date().getFullYear()
    if (!cardData.expiry_year || cardData.expiry_year < currentYear) {
      newErrors.expiry_year = 'Año inválido'
    }

    // Validar CVC
    if (!cardData.cvc || cardData.cvc.length < 3) {
      newErrors.cvc = 'CVC inválido'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handlePayment = async () => {
    if (!validateForm()) {
      Alert.alert('Error', 'Por favor corrige los errores en el formulario')
      return
    }

    setIsLoading(true)

    try {
      const paymentData: PaymentData = {
        user_id: userId,
        user_email: userEmail,
        order_description: orderDescription,
        order_amount: orderAmount,
        order_reference: orderReference,
        order_vat: orderAmount * 0.12, // 12% IVA Ecuador
      }

      const response: PaymentResponse = await processCardPayment(cardData, paymentData)

      if (response.transaction.status === 'success') {
        Alert.alert(
          'Pago Exitoso',
          'Tu pago ha sido procesado correctamente',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('OrderStatus', {
                transactionId: response.transaction.id,
                status: 'success',
                amount: orderAmount
              })
            }
          ]
        )
      } else {
        Alert.alert(
          'Pago Fallido',
          'No se pudo procesar tu pago. Por favor intenta nuevamente.',
          [{ text: 'OK' }]
        )
      }
    } catch (error) {
      console.error('Payment error:', error)
      Alert.alert(
        'Error de Pago',
        error instanceof Error ? error.message : 'Error desconocido',
        [{ text: 'OK' }]
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleCardNumberChange = (text: string) => {
    const formatted = formatCardNumber(text)
    setCardData(prev => ({ ...prev, number: formatted }))
    if (errors.number) {
      setErrors(prev => ({ ...prev, number: '' }))
    }
  }

  const handleExpiryChange = (text: string, field: 'month' | 'year') => {
    const numericValue = parseInt(text, 10)
    if (!isNaN(numericValue)) {
      setCardData(prev => ({ 
        ...prev, 
        [field === 'month' ? 'expiry_month' : 'expiry_year']: numericValue 
      }))
      if (errors[`expiry_${field}`]) {
        setErrors(prev => ({ ...prev, [`expiry_${field}`]: '' }))
      }
    }
  }

  return (
    <KeyboardAvoidingView
      style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <FullHeader
        onpress={() => navigation.goBack()}
        text="Pago"
        containerStyle={[external.mh_20, external.mb_15]}
      />

      <ScrollView
        contentContainerStyle={[external.ph_20, external.pb_40]}
        showsVerticalScrollIndicator={false}
      >
        {/* Order Summary */}
        <View style={[styles.summaryContainer, { backgroundColor: bgFullStyle }]}>
          <Text style={[styles.summaryTitle, { color: textColorStyle }]}>
            Resumen del Pedido
          </Text>
          <Text style={[styles.summaryDescription, { color: textColorStyle }]}>
            {orderDescription}
          </Text>
          <Text style={[styles.summaryAmount, { color: iconColorStyle }]}>
            ${orderAmount.toFixed(2)}
          </Text>
          <Text style={[styles.summaryVat, { color: textColorStyle }]}>
            IVA (12%): ${(orderAmount * 0.12).toFixed(2)}
          </Text>
          <View style={styles.divider} />
          <Text style={[styles.summaryTotal, { color: textColorStyle }]}>
            Total: ${(orderAmount * 1.12).toFixed(2)}
          </Text>
        </View>

        {/* Card Form */}
        <View style={[styles.formContainer, { backgroundColor: bgFullStyle }]}>
          <Text style={[styles.formTitle, { color: textColorStyle }]}>
            Información de la Tarjeta
          </Text>

          {/* Card Number */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: textColorStyle }]}>
              Número de Tarjeta
            </Text>
            <TextInput
              style={[
                styles.input,
                { 
                  borderColor: errors.number ? '#FF6B6B' : '#E0E0E0',
                  color: textColorStyle 
                }
              ]}
              placeholder="1234 5678 9012 3456"
              placeholderTextColor="#999"
              value={cardData.number}
              onChangeText={handleCardNumberChange}
              keyboardType="numeric"
              maxLength={19}
            />
            {cardType !== 'unknown' && (
              <Text style={[styles.cardType, { color: iconColorStyle }]}>
                {cardType.toUpperCase()}
              </Text>
            )}
            {errors.number && (
              <Text style={styles.errorText}>{errors.number}</Text>
            )}
          </View>

          {/* Cardholder Name */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: textColorStyle }]}>
              Nombre del Titular
            </Text>
            <TextInput
              style={[
                styles.input,
                { 
                  borderColor: errors.holder_name ? '#FF6B6B' : '#E0E0E0',
                  color: textColorStyle 
                }
              ]}
              placeholder="Juan Pérez"
              placeholderTextColor="#999"
              value={cardData.holder_name}
              onChangeText={(text) => {
                setCardData(prev => ({ ...prev, holder_name: text.toUpperCase() }))
                if (errors.holder_name) {
                  setErrors(prev => ({ ...prev, holder_name: '' }))
                }
              }}
              autoCapitalize="characters"
            />
            {errors.holder_name && (
              <Text style={styles.errorText}>{errors.holder_name}</Text>
            )}
          </View>

          {/* Expiry and CVC */}
          <View style={styles.rowContainer}>
            <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}>
              <Text style={[styles.inputLabel, { color: textColorStyle }]}>
                Mes
              </Text>
              <TextInput
                style={[
                  styles.input,
                  { 
                    borderColor: errors.expiry_month ? '#FF6B6B' : '#E0E0E0',
                    color: textColorStyle 
                  }
                ]}
                placeholder="MM"
                placeholderTextColor="#999"
                value={cardData.expiry_month ? cardData.expiry_month.toString() : ''}
                onChangeText={(text) => handleExpiryChange(text, 'month')}
                keyboardType="numeric"
                maxLength={2}
              />
              {errors.expiry_month && (
                <Text style={styles.errorText}>{errors.expiry_month}</Text>
              )}
            </View>

            <View style={[styles.inputContainer, { flex: 1, marginHorizontal: 5 }]}>
              <Text style={[styles.inputLabel, { color: textColorStyle }]}>
                Año
              </Text>
              <TextInput
                style={[
                  styles.input,
                  { 
                    borderColor: errors.expiry_year ? '#FF6B6B' : '#E0E0E0',
                    color: textColorStyle 
                  }
                ]}
                placeholder="YYYY"
                placeholderTextColor="#999"
                value={cardData.expiry_year ? cardData.expiry_year.toString() : ''}
                onChangeText={(text) => handleExpiryChange(text, 'year')}
                keyboardType="numeric"
                maxLength={4}
              />
              {errors.expiry_year && (
                <Text style={styles.errorText}>{errors.expiry_year}</Text>
              )}
            </View>

            <View style={[styles.inputContainer, { flex: 1, marginLeft: 10 }]}>
              <Text style={[styles.inputLabel, { color: textColorStyle }]}>
                CVC
              </Text>
              <TextInput
                style={[
                  styles.input,
                  { 
                    borderColor: errors.cvc ? '#FF6B6B' : '#E0E0E0',
                    color: textColorStyle 
                  }
                ]}
                placeholder="123"
                placeholderTextColor="#999"
                value={cardData.cvc}
                onChangeText={(text) => {
                  setCardData(prev => ({ ...prev, cvc: text }))
                  if (errors.cvc) {
                    setErrors(prev => ({ ...prev, cvc: '' }))
                  }
                }}
                keyboardType="numeric"
                maxLength={4}
                secureTextEntry
              />
              {errors.cvc && (
                <Text style={styles.errorText}>{errors.cvc}</Text>
              )}
            </View>
          </View>
        </View>

        {/* Payment Button */}
        <TouchableOpacity
          style={[
            styles.paymentButton,
            { 
              backgroundColor: isLoading ? '#CCC' : iconColorStyle,
              opacity: isLoading ? 0.6 : 1
            }
          ]}
          onPress={handlePayment}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text style={styles.paymentButtonText}>
              Pagar ${(orderAmount * 1.12).toFixed(2)}
            </Text>
          )}
        </TouchableOpacity>

        {/* Security Info */}
        <View style={styles.securityContainer}>
          <Text style={[styles.securityText, { color: textColorStyle }]}>
            🔒 Tu información está protegida con encriptación SSL
          </Text>
          <Text style={[styles.securitySubtext, { color: textColorStyle }]}>
            Procesado por Paymentez - PCI DSS Nivel 1
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}