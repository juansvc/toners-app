import { useValues } from '@src/context/valuesContext'
import { Modal, View } from 'react-native'
import { styles } from './style.css'

interface CommonModalProps {
  isVisible?: boolean
  value?: string | any
  animationType?: 'slide' | 'fade' | 'none'
  closeModal?: () => undefined | boolean
  title?: string
  subtitle?: string
}

export function CommonModal({
  isVisible,
  value,
  animationType,
  closeModal,
  title,
  subtitle,
}: CommonModalProps) {
  const { bgFullStyle } = useValues()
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
