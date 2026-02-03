import Svg, { Path } from 'react-native-svg'
import React from 'react'

interface HeadphoneLightProps {
    width?: number
    height?: number
    fill?: string
    color?: string
}

export function HeadphoneLight(props: HeadphoneLightProps): JSX.Element {
    return (
        <Svg
            width={props.width || 28}
            height={props.height || 28}
            viewBox="0 0 24 24"
            fill={props.fill || 'none'}
            {...props}
        >
            <Path
                stroke={props.color || "#9BA6B8"}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M3 12v3c0 2 1.3 3.5 3 3.9v-7.8A9 9 0 0 1 12 3a9 9 0 0 1 6 8.1v7.8c1.7-.4 3-1.9 3-3.9v-3c0-5-4-9-9-9s-9 4-9 9zm13 0v7h1c1.7 0 3-1.3 3-3v-4c0-1.7-1.3-3-3-3h-1zm-8 0H7c-1.7 0-3 1.3-3 3v4c0 1.7 1.3 3 3 3h1v-7z"
            />
        </Svg>
    )
}
