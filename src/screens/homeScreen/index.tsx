import { useNavigation } from '@react-navigation/native'
import {
  HeaderContainer,
  ProductSwiper,
  SearchContainer,
  TopBrandContainer,
} from '@src/components/homeScreen/homeIndex'
// import { justWatchedData } from '@src/data/homeScreenTwo'
import { useValues } from '@src/context/valuesContext'
import { external } from '@src/style/external.css'
import React from 'react'
import { ScrollView } from 'react-native'
import styles from './style.css'

export function HomeScreen() {
  const { bgFullStyle } = useValues()
  const navigation = useNavigation<any>()

  const openDrawer = () => {
    navigation.getParent()?.toggleDrawer()
  }

  return (
    <ScrollView
      contentContainerStyle={[external.Pb_80]}
      style={[styles.container, { backgroundColor: bgFullStyle }]}
      showsVerticalScrollIndicator={false}
    >
      <HeaderContainer onPress={openDrawer} />
      <SearchContainer show={true} />
      <ProductSwiper />
      <TopBrandContainer />
    </ScrollView>
  )
}
