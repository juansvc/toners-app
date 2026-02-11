import { external } from '@src/style/external.css'
import { CheckMark, UncheckMark } from '@src/utils/icon'
import { TouchableOpacity, View } from 'react-native'

interface CheckBoxProps {
  onPress?: () => void
  checked?: boolean
}

export function CheckBox({ onPress, checked }: CheckBoxProps) {
  return (
    <View>
      <TouchableOpacity style={[external.fd_row]} onPress={onPress}>
        {checked ? <UncheckMark /> : <CheckMark />}
      </TouchableOpacity>
    </View>
  )
}
