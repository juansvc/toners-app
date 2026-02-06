import { useNavigation } from '@react-navigation/native'
import { ProductContainer } from '@src/components/categoryContainer/index'
import { useValues } from '@src/context/valuesContext'
import { commonStyles } from '@src/style/commonStyle.css'
import React, { useEffect } from 'react'
import { BackHandler, View } from 'react-native'

export function CategoryScreen() {
  const { bgFullStyle } = useValues()
  const navigation = useNavigation<any>()

  useEffect(() => {
    const back = () => {
      console.log('function called')

      if (navigation.canGoBack()) {
        navigation.goBack()
      } else {
        navigation.navigate('Home')
      }
    }
  }, [navigation])

  return (
    <View
      style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
    >
      <ProductContainer />
    </View>
  )
}
