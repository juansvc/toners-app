import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import {
  MyWhishList,
  AddtocartOne,
  AddToCartTwo,
  ChangeAddressScreen,
  CheckoutScreen,
  ProductDetailOne,
  VoucherScreen,
  CategoryDetail,
  AddressScreen,
  PaymentScreen,
  ProfileScreen,
  MyBeg,
  CategoryScreen,
  PaymentezTestScreen,
} from '@src/screens'

import { DrawerScreen } from '@src/drawer'
import { MyTabs } from '@src/myTab'
import { CustomDrawerNavigator } from '@src/drawer/drawerNavigator'

const RootStack = createNativeStackNavigator()
export function MyStack() {
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      <RootStack.Screen name="Drawer" component={CustomDrawerNavigator} />
      <RootStack.Screen name="MyTabs" component={MyTabs} />
      <RootStack.Screen name="CategoryScreen" component={CategoryScreen} />

      <RootStack.Screen name="CategoryDetail" component={CategoryDetail} />
      <RootStack.Screen name="MyWhishList" component={MyWhishList} />
      <RootStack.Screen name="PaymentScreen" component={PaymentScreen} />
      <RootStack.Screen name="AddressScreen" component={AddressScreen} />
      <RootStack.Screen name="AddtocartOne" component={AddtocartOne} />
      <RootStack.Screen name="AddToCartTwo" component={AddToCartTwo} />
      <RootStack.Screen
        name="ChangeAddressScreen"
        component={ChangeAddressScreen}
      />
      <RootStack.Screen name="CheckoutScreen" component={CheckoutScreen} />
      <RootStack.Screen name="ProductDetailOne" component={ProductDetailOne} />
      <RootStack.Screen name="VoucherScreen" component={VoucherScreen} />

      <RootStack.Screen name="ProfileScreen" component={ProfileScreen} />
      <RootStack.Screen name="MyBeg" component={MyBeg} />
      <RootStack.Screen name="PaymentezTest" component={PaymentezTestScreen} />
    </RootStack.Navigator>
  )
}
