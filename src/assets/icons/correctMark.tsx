import appColors from '@src/themes/appColors'
import React from 'react'
import Svg, { Circle, Path } from 'react-native-svg'
import { useValues } from '@src/context/valuesContext'

export function CorrectMark() {
  const { isDark } = useValues()
  
  return (
    <Svg
      width="42"
      height="42"
      viewBox="0 0 24 24"
      fill="none"
    >
      {/* Círculo de fondo blanco/oscuro */}
      <Circle
        cx="12"
        cy="12"
        r="11"
        fill={appColors.primary}
        stroke={appColors.primary}
        strokeWidth="1.5"
      />
      
      {/* Check mark centrado */}
      <Path
        d="M8 12L10.5 14.5L16 9"
        stroke={'#FFFFFF'}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}