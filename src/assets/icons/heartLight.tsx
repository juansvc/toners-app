import Svg, { Path } from 'react-native-svg'

interface HeartLightProps {
    width?: number
    height?: number
    fill?: string
}

export function HeartLight(props: HeartLightProps) {
    return (
        <Svg
            width={props.width || 28}
            height={props.height || 28}
            fill={props.fill || 'none'}
            viewBox="0 0 20 20"
            {...props}
        >
            <Path
                d="M10.516 17.3413C10.2327 17.4413 9.76602 17.4413 9.48268 17.3413C7.06602 16.5163 1.66602 13.0747 1.66602 7.24134C1.66602 4.66634 3.74102 2.58301 6.29935 2.58301C7.81602 2.58301 9.15768 3.31634 9.99935 4.44967C10.841 3.31634 12.191 2.58301 13.6993 2.58301C16.2577 2.58301 18.3327 4.66634 18.3327 7.24134C18.3327 13.0747 12.9327 16.5163 10.516 17.3413Z"
                stroke="#9BA6B8"
                strokeWidth={1}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    )
}
