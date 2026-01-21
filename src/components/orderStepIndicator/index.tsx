import React from 'react'
import { Text, View } from 'react-native'
import { styles } from './style.css'
import StepIndicator from 'react-native-step-indicator'
import appColors from '@src/themes/appColors'
import { Box, CorrectMark, ParcelDelivered, Truck } from '@src/utils/icon'
import { trackerData } from '../../data/orderTracker'
import { fontSizes, windowHeight } from '@src/themes/appConstant'
import { useValues } from '@src/context/valuesContext'
import { commonStyles } from '@src/style/commonStyle.css'

export const OrderStepIndicator = ({ currentStatus = 'pending' }: { currentStatus?: string }) => {
  const { t, textColorStyle } = useValues()
  
  // Mapeo de estados de la API a índices del indicador
  const statusToStep: { [key: string]: number } = {
    'pending': 0,          // Información recibida del pedido
    'confirmed': 1,        // Producto recogido y en camino
    'processing': 1,       // Producto recogido y en camino
    'ready_to_ship': 2,    // Listo para enviar
    'shipped': 3,          // Despachado a almacén local
    'delivered': 4         // Paquete entregado
  }
  
  const currentStep = statusToStep[currentStatus] || 0
  
  console.log('📍 OrderStepIndicator:', { currentStatus, currentStep })
  console.log('🎨 StepIndicator rendering with position:', currentStep)

  const labels = [
    'Cart',
    'Delivery Address',
    'Order Summary',
    'Payment Method',
    'Track',
  ]
  
  // Iconos dinámicos basados en el currentStep
  const getIcons = () => {
    return [
      currentStep >= 0 ? <CorrectMark /> : <Box />,
      currentStep >= 1 ? <CorrectMark /> : <Box />,
      currentStep >= 2 ? <CorrectMark /> : <Box />,
      currentStep >= 3 ? <CorrectMark /> : <Truck color={appColors.primary} />,
      currentStep >= 4 ? <CorrectMark /> : <ParcelDelivered />,
    ]
  }
  
  const icons = getIcons()
  
  const stepIndicatorStyles = {
    stepIndicatorSize: 52,
    separatorStrokeWidth: 2,
    currentStepStrokeWidth: 0.1,
    stepStrokeCurrentColor: appColors.primary,
    stepStrokeWidth: 5,
    stepStrokeFinishedColor: appColors.primary,
    stepStrokeUnFinishedColor: appColors.screenBg,
    separatorFinishedColor: appColors.primary,
    separatorUnFinishedColor: '#3F4046',
    stepIndicatorFinishedColor: appColors.primary,
    stepIndicatorUnFinishedColor: '#fff',
    stepIndicatorCurrentColor: appColors.screenBg,
    stepIndicatorLabelFontSize: 13,
    currentStepIndicatorLabelFontSize: 13,
    stepIndicatorLabelCurrentColor: 'pink',
    stepIndicatorLabelFinishedColor: 'pink',
    stepIndicatorLabelUnFinishedColor: 'pink',
    labelColor: appColors.red,
  }
  
  console.log('📍 Rendering StepIndicator:', { 
    currentStatus, 
    currentStep, 
    shouldShowFirstCheck: currentStep >= 0 
  })
  
  return (
    <View>
      <View style={[styles.container]}>
        <View style={[styles.stepIndicator]}>
          <StepIndicator
            customStyles={stepIndicatorStyles}
            stepCount={5}
            direction="vertical"
            currentPosition={currentStep}
            labels={labels}
            renderStepIndicator={({ position }) => icons[position]}
            renderLabel={({ position }) => {
              return (
                <View
                  style={[
                    styles.lableContainer,
                    {
                      paddingLeft: windowHeight(15),
                    },
                  ]}
                >
                  <Text
                    style={[
                      commonStyles.titleText19,
                      {
                        fontSize: fontSizes.FONT16,
                        color: textColorStyle,
                      },
                    ]}
                  >
                    {t(trackerData[position].label)}
                  </Text>
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      { color: textColorStyle },
                    ]}
                  >
                    {t(trackerData[position].status)}
                  </Text>
                </View>
              )
            }}
          />
        </View>
      </View>
    </View>
  )
}