import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { CustomDrawerNavigator } from '@src/drawer/drawerNavigator'
import { MyTabs } from '@src/myTab'
import {
  AddressScreen,
  CategoryDetail,
  CategoryScreen,
  ChangeAddressScreen,
  CheckoutScreen,
  MapAddressScreen,
  MyBeg,
  MyWhishList,
  OrderStatus,
  OrdersScreen,
  PaymentScreen,
  ProductDetailOne,
  ProfileScreen,
} from '@src/screens'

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

      <RootStack.Screen name="MapAddressScreen" component={MapAddressScreen} />
      <RootStack.Screen
        name="ChangeAddressScreen"
        component={ChangeAddressScreen}
      />
      <RootStack.Screen name="CheckoutScreen" component={CheckoutScreen} />
      <RootStack.Screen name="ProductDetailOne" component={ProductDetailOne} />

      <RootStack.Screen name="ProfileScreen" component={ProfileScreen} />
      <RootStack.Screen name="OrdersScreen" component={OrdersScreen} />
      <RootStack.Screen name="OrderStatus" component={OrderStatus} />
      <RootStack.Screen name="MyBeg" component={MyBeg} />
    </RootStack.Navigator>
  )
}
