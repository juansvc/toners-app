import { useNavigation } from '@react-navigation/native'
import { IconBackground } from '@src/commonComponents'
import { useValues } from '@src/context/valuesContext'
import { useCart } from '@src/services/cartService'
import { external } from '@src/style/external.css'
import { Drawer } from '@src/utils/icon'
import { SearchContainer } from '../searchContainer'
import { StyleSheet } from 'react-native'
import { windowHeight } from '@src/themes/appConstant'
import { TouchableOpacity, View } from 'react-native'

interface HeaderContainerProps {
  onPress?: () => void
}

export function HeaderContainer({ onPress }: HeaderContainerProps) {
  const navigation = useNavigation<any>()
  const { viewRTLStyle, isDark } = useValues()

  const buttonBg = isDark ? '#2B2D33' : '#ffffff'

  return (
    <View
      style={[
        external.fd_row,
        external.ai_center,
        external.js_space,
        external.ph_20,
        { flexDirection: viewRTLStyle },
      ]}
    >
      <View
        style={{
          flexDirection: viewRTLStyle,
          alignItems: 'center',
          flex: 1,
        }}
      >
        <IconBackground
          value={<Drawer />}
          onPress={onPress}
          backgroundColor={buttonBg}
        />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <SearchContainer show={true} isHeaderSearch={true} />
        </View>
      </View>
    </View>
  )
}

const headerStyles = StyleSheet.create({
  searchContainerOverride: {
    height: windowHeight(38),
    marginTop: 0,
    marginHorizontal: 0,
    flex: 1,
  }
})
