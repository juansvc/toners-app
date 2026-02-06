import { CommonModal, NavigationButton } from '@src/commonComponents'
import { useValues } from '@src/context/valuesContext'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import images from '@src/utils/images'
import React from 'react'
import { Image, Text, TouchableOpacity, View } from 'react-native'

interface CongratulationsModalProps {
  isVisible: boolean
  onViewOrder: () => void
  onContinueShopping: () => void
  orderTotal?: number
  paymentMethod: string
}

export function CongratulationsModal({
  isVisible,
  onViewOrder,
  onContinueShopping,
  orderTotal,
  paymentMethod,
}: CongratulationsModalProps) {
  const { textColorStyle, bgFullStyle } = useValues()

  return (
    <CommonModal
      isVisible={isVisible}
      closeModal={() => {}} // No permitir cerrar tocando fuera
      value={
        <View
          style={{
            alignItems: 'center',
            padding: 20,
            backgroundColor: 'white',
            borderRadius: 20,
            marginBottom: 15,
          }}
        >
          <Image
            source={images.successfull}
            style={{ width: 120, height: 120, marginBottom: 20 }}
            resizeMode="contain"
          />

          <Text
            style={[
              commonStyles.titleText19,
              {
                color: textColorStyle,
                textAlign: 'center',
                fontSize: 24,
                fontWeight: 'bold',
              },
            ]}
          >
            ¡Felicitaciones!
          </Text>

          <Text
            style={[
              commonStyles.subtitleText,
              {
                color: textColorStyle,
                textAlign: 'center',
                marginVertical: 15,
              },
            ]}
          >
            Tu pedido ha sido procesado exitosamente
            {paymentMethod === 'transfer' &&
              ', tu pago será procesado en un plazo de 24 horas'}
          </Text>

          {orderTotal && (
            <Text
              style={[
                commonStyles.titleText19,
                {
                  color: appColors.primary,
                  textAlign: 'center',
                  marginBottom: 20,
                },
              ]}
            >
              Total: ${orderTotal.toFixed(2)}
            </Text>
          )}

          <View style={{ width: '100%', gap: 15 }}>
            <NavigationButton
              backgroundColor={appColors.primary}
              title="Ver Estado del Pedido"
              color={appColors.screenBg}
              onPress={onViewOrder}
            />

            <NavigationButton
              backgroundColor={appColors.screenBg}
              title="Continuar Comprando"
              color={appColors.primary}
              borderWidth={1}
              borderColor={appColors.primary}
              onPress={onContinueShopping}
            />
          </View>
        </View>
      }
    />
  )
}
