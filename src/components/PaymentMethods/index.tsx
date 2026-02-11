import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  CommonModal,
  NavigationButton,
  SolidLine,
  TextInputs,
} from '@src/commonComponents'
import { useValues } from '@src/context/valuesContext'
import { paymentezService } from '@src/services/paymentez'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { Cross } from '@src/utils/icon'
import { useEffect, useState } from 'react'
import {
  Alert,
  Keyboard,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native'

interface PaymentMethodsProps {
  onCardSelect?: (card: any) => void
  showAddCard?: boolean
}

export function PaymentMethods({
  onCardSelect,
  showAddCard = true,
}: PaymentMethodsProps) {
  const [savedCards, setSavedCards] = useState<any[]>([])
  const [showModal, setShowModal] = useState(false)
  const [_loading, setLoading] = useState(false)
  const [newCard, setNewCard] = useState({
    number: '',
    holder_name: '',
    expiry_month: 12,
    expiry_year: 2026,
    cvc: '',
    expiry_display: '',
  })

  const { textColorStyle, bgFullStyle } = useValues()

  useEffect(() => {
    loadSavedCards()
  }, [loadSavedCards])

  // Función simple para MM/AA
  const handleExpiryChange = (text: string) => {
    let formatted = text.replace(/\D/g, '') // Solo números
    if (formatted.length >= 2) {
      formatted = `${formatted.slice(0, 2)}/${formatted.slice(2, 4)}`
    }
    return formatted
  }

  // Función simple para número de tarjeta
  const handleCardNumberChange = (text: string) => {
    let formatted = text.replace(/\D/g, '') // Solo números
    formatted = formatted.replace(/(\d{4})(?=\d)/g, '$1 ') // Espacio cada 4
    return formatted.slice(0, 19) // Máximo 19 caracteres
  }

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

  const addNewCard = async () => {
    try {
      setLoading(true)

      const user = {
        id: `toners_user_${Date.now()}`,
        email: 'user@tonersstore.com',
      }

      const result = await paymentezService.addCard(user, newCard)

      if (result.card?.token) {
        const newSavedCard = {
          token: result.card.token,
          type: result.card.type || 'CARD',
          number: result.card.number || newCard.number.slice(-4),
          holder_name: newCard.holder_name,
        }

        const updatedCards = [...savedCards, newSavedCard]
        setSavedCards(updatedCards)
        await AsyncStorage.setItem(
          '@toners_saved_cards',
          JSON.stringify(updatedCards),
        )

        setShowModal(false)
        Alert.alert('✅ Éxito', 'Tarjeta agregada correctamente')
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo agregar la tarjeta')
    } finally {
      setLoading(false)
    }
  }

  const deleteCard = async (index: number) => {
    try {
      const updatedCards = savedCards.filter((_, i) => i !== index)
      setSavedCards(updatedCards)
      await AsyncStorage.setItem(
        '@toners_saved_cards',
        JSON.stringify(updatedCards),
      )
      Alert.alert('✅ Eliminada', 'Tarjeta eliminada correctamente')
    } catch (_error) {
      Alert.alert('Error', 'No se pudo eliminar la tarjeta')
    }
  }

  return (
    <View>
      {savedCards.map((card, index) => (
        <TouchableOpacity
          key={index}
          onPress={() => onCardSelect?.(card)}
          style={[
            {
              backgroundColor: bgFullStyle,
              padding: 15,
              marginVertical: 5,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: '#E0E0E0',
            },
          ]}
        >
          <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
            {card.type?.toUpperCase()} •••• {card.number}
          </Text>
          <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
            {card.holder_name}
          </Text>
          <TouchableOpacity
            onPress={() => deleteCard(index)}
            style={{ position: 'absolute', right: 15, top: 15 }}
          >
            <Text style={{ color: 'red' }}>Eliminar</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      ))}

      {showAddCard && (
        <TouchableOpacity
          onPress={() => setShowModal(true)}
          style={[
            {
              backgroundColor: bgFullStyle,
              padding: 15,
              marginVertical: 5,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: appColors.primary,
              borderStyle: 'dashed',
            },
          ]}
        >
          <Text
            style={[
              commonStyles.titleText19,
              { color: appColors.primary, textAlign: 'center' },
            ]}
          >
            + Agregar Nueva Tarjeta
          </Text>
        </TouchableOpacity>
      )}

      <CommonModal
        isVisible={showModal}
        closeModal={() => setShowModal(false)}
        value={
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View
              style={{
                backgroundColor: 'white',
                padding: 20,
                borderRadius: 10,
              }}
            >
              <View
                style={[external.fd_row, external.ai_center, external.js_space]}
              >
                <Text
                  style={[commonStyles.titleText19, { color: textColorStyle }]}
                >
                  Agregar Nueva Tarjeta
                </Text>
                <TouchableOpacity onPress={() => setShowModal(false)}>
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
                onChangeText={text => {
                  const formatted = handleCardNumberChange(text)
                  setNewCard({ ...newCard, number: formatted })
                }}
              />
              <TextInputs
                title="Nombre del Titular"
                placeHolder="Tu Nombre"
                onChangeText={text =>
                  setNewCard({ ...newCard, holder_name: text })
                }
              />

              <View style={[external.fd_row, external.ai_center]}>
                <View style={{ width: '45%', marginHorizontal: 10 }}>
                  <TextInputs
                    title="CVV"
                    placeHolder="123"
                    keyboardType="numeric"
                    maxLength={4}
                    value={newCard.cvc}
                    onChangeText={text =>
                      setNewCard({ ...newCard, cvc: text.replace(/\D/g, '') })
                    }
                  />
                </View>
                <View style={{ width: '45%', marginHorizontal: 10 }}>
                  <TextInputs
                    title="MM/AA"
                    placeHolder="12/26"
                    keyboardType="numeric"
                    maxLength={5}
                    value={newCard.expiry_display}
                    onChangeText={text => {
                      const formatted = handleExpiryChange(text)
                      const [month, year] = formatted.split('/')
                      setNewCard({
                        ...newCard,
                        expiry_display: formatted,
                        expiry_month: parseInt(month, 10) || 12,
                        expiry_year: parseInt(`20${year}`, 10) || 2026,
                      })
                    }}
                  />
                </View>
              </View>

              <View style={[external.js_space, external.mt_16]}>
                <NavigationButton
                  backgroundColor={appColors.screenBg}
                  title="Cancelar"
                  onPress={() => setShowModal(false)}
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
          </TouchableWithoutFeedback>
        }
      />
    </View>
  )
}
