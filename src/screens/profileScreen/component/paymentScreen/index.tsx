import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import { useValues } from '@src/context/valuesContext'
import { HeaderContainer } from '@src/commonComponents'
import { PaymentMethods } from '@src/components/PaymentMethods'
import { View } from 'react-native'

export function PaymentScreen() {
  const { bgFullStyle, t } = useValues()    
  return (
    <View
      style={[
        commonStyles.commonContainer,
        external.ph_20,
        { backgroundColor: bgFullStyle },
      ]}
    >
      <HeaderContainer value={t('transData.managePaymentMethod')} />
      <PaymentMethods showAddCard={true} />
    </View>
  )
}
