import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { DrawerScreen } from '@src/drawer'
import { CustomDrawerNavigator } from '@src/drawer/drawerNavigator'
import { MyTabs } from '@src/myTab'
import {
  AddressScreen,
  AddToCartTwo,
  AddtocartOne,
  CategoryDetail,
  CategoryScreen,
  ChangeAddressScreen,
  CheckoutScreen,
  MapAddressScreen,
  MyBeg,
  MyWhishList,
  PaymentScreen,
  OrdersScreen,
  OrderStatus,
  ProductDetailOne,
  ProfileScreen,
  VoucherScreen,
} from '@src/screens'
import React from 'react'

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
      <RootStack.Screen name="MapAddressScreen" component={MapAddressScreen} />
      <RootStack.Screen name="AddToCartTwo" component={AddToCartTwo} />
      <RootStack.Screen
        name="ChangeAddressScreen"
        component={ChangeAddressScreen}
      />
      <RootStack.Screen name="CheckoutScreen" component={CheckoutScreen} />
      <RootStack.Screen name="ProductDetailOne" component={ProductDetailOne} />
      <RootStack.Screen name="VoucherScreen" component={VoucherScreen} />

      <RootStack.Screen name="ProfileScreen" component={ProfileScreen} />
      <RootStack.Screen name="OrdersScreen" component={OrdersScreen} />
      <RootStack.Screen name="OrderStatus" component={OrderStatus} />
      <RootStack.Screen name="MyBeg" component={MyBeg} />
    </RootStack.Navigator>
  )
}
