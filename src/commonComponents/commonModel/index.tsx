import { Modal, View } from 'react-native'
import { styles } from './style.css'

interface CommonModalProps {
  isVisible?: boolean
  value?: string | any
  animationType?: 'slide' | 'fade' | 'none'
}

export function CommonModal({
  isVisible,
  value,
  animationType,
}: CommonModalProps) {
  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType={animationType || 'slide'}
    >
      <View style={styles.container}>
        <View style={[styles.valueBar, { backgroundColor: 'white' }]}>
          <View>{value}</View>
        </View>
      </View>
    </Modal>
  )
}
