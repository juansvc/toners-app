import { createDrawerNavigator } from '@react-navigation/drawer'
import { useValues } from '@src/context/valuesContext'
import { MyTabs } from '@src/myTab'
import {

  CategoryScreen,

  ProductDetailOne,
} from '@src/screens'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import React from 'react'
import { DrawerContent } from '../drawerContent'

const Drawer = createDrawerNavigator()

export function CustomDrawerNavigator() {
  const { isRTL } = useValues()

  return (
    <Drawer.Navigator
      initialRouteName="Home"
      drawerContent={props => <DrawerContent {...props} />}
      screenOptions={{
        drawerStyle: {
          width: windowWidth(290),
          borderRadius: 0,
        },
        headerShown: false,
        drawerPosition: isRTL ? 'right' : 'left',
      }}
    >
      <Drawer.Screen name="Home" component={MyTabs} />
      <Drawer.Screen name="CategoryScreen" component={CategoryScreen} />


      <Drawer.Screen name="ProductDetailOne" component={ProductDetailOne} />
    </Drawer.Navigator>
  )
}
