import Svg, { Path } from 'react-native-svg'

export function Buy() {
  return (
    <Svg width={24} height={24} fill="none">
      <Path
        fill="#9BA6B8"
        d="M20.25 3.75H3.75a1.5 1.5 0 0 0-1.5 1.5v13.5a1.5 1.5 0 0 0 1.5 1.5h16.5a1.5 1.5 0 0 0 1.5-1.5V5.25a1.5 1.5 0 0 0-1.5-1.5Zm-8.25 9a4.5 4.5 0 0 1-4.5-4.5.75.75 0 0 1 1.5 0 3 3 0 1 0 6 0 .75.75 0 1 1 1.5 0 4.5 4.5 0 0 1-4.5 4.5Z"
        opacity={0.3}
      />
    </Svg>
  )
}
