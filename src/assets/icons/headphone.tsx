import React, { type FC } from 'react'
import Svg, { Path } from 'react-native-svg'

interface HeadphoneIconProps {
  color?: string
  width?: number
  height?: number
  fill?: string
  strokeWidth?: number
}

export const HeadphoneIcon: FC<HeadphoneIconProps> = props => {
  return (
    <Svg
      width={props.width || 24}
      height={props.height || 24}
      viewBox="0 0 24 24"
      fill="none"
      stroke={props.color || '#4D66FF'}
      strokeWidth={props.strokeWidth || 1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <Path d="M3 18v-6a9 9 0 0 1 18 0v6" />
      <Path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
    </Svg>
  )
}
