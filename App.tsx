// App.tsx - Versión con lógica de navegación condicional

import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { AppProvider, useValues } from '@src/context/valuesContext'
import { CustomDrawerNavigator } from '@src/drawer/drawerNavigator'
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
  OnboardingTwo,
  OrderStatus,
  PaymentScreen,
  ProductDetailOne,
  ProfileScreen,
  UserInfoScreen,
  VoucherScreen,
} from '@src/screens'
import { ForgotPasswordScreen, RegisterScreen } from '@src/screens/auth'
import LoginScreen from '@src/screens/auth/LoginScreen'
import { OrdersScreen } from '@src/screens/orderScreen/index'
import { useCustomFonts } from '@src/themes/appFonts'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React, { type JSX } from 'react'
import { I18nextProvider } from 'react-i18next'
import { ActivityIndicator, LogBox, StyleSheet, Text, View } from 'react-native'
import { ThemeProvider } from 'react-native-paper'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import i18n from './src/assets/language/index'
import { tonersTheme } from './src/themes/tonersTheme'

const queryClient = new QueryClient()

// Simple Loader remains the same
function SimpleLoader({ message = 'Cargando...' }: { message?: string }) {
  return (
    <View style={styles.loaderContainer}>
      <ActivityIndicator size="large" color="#1196d4" />
      <Text style={styles.loaderText}>{message}</Text>
    </View>
  )
}

// Define Stacks
const AuthStack = createNativeStackNavigator()
const MainAppStack = createNativeStackNavigator()

// Stack de Autenticación Navigator
// Determines start screen based on whether onboarding was completed
function AuthNavigator() {
  const { hasOnboarded } = useValues() // Get onboarding status from context

  const initialRouteName = hasOnboarded ? 'Login' : 'OnboardingTwo'

  return (
    <AuthStack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{ headerShown: false }}
    >
      {!hasOnboarded && (
        <AuthStack.Screen name="OnboardingTwo" component={OnboardingTwo} />
      )}
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
      <AuthStack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
      />
    </AuthStack.Navigator>
  )
}

// Main App Navigator (includes Drawer and other screens accessible after login)
function MainNavigator() {
  return (
    <MainAppStack.Navigator
      initialRouteName="Drawer" // Default to Drawer navigator
      screenOptions={{ headerShown: false }}
    >
      <MainAppStack.Screen name="Drawer" component={CustomDrawerNavigator} />
      {/* Screens outside Drawer but within the authenticated app */}
      <MainAppStack.Screen name="CategoryScreen" component={CategoryScreen} />
      <MainAppStack.Screen name="CategoryDetail" component={CategoryDetail} />
      <MainAppStack.Screen
        name="ProductDetailOne"
        component={ProductDetailOne}
      />
      <MainAppStack.Screen name="AddtocartOne" component={AddtocartOne} />
      <MainAppStack.Screen name="AddToCartTwo" component={AddToCartTwo} />
      <MainAppStack.Screen name="MyWhishList" component={MyWhishList} />
      <MainAppStack.Screen name="CheckoutScreen" component={CheckoutScreen} />
      <MainAppStack.Screen name="PaymentScreen" component={PaymentScreen} />
      <MainAppStack.Screen name="AddressScreen" component={AddressScreen} />
      <MainAppStack.Screen
        name="MapAddressScreen"
        component={MapAddressScreen}
      />
      <MainAppStack.Screen
        name="ChangeAddressScreen"
        component={ChangeAddressScreen}
      />
      <MainAppStack.Screen name="VoucherScreen" component={VoucherScreen} />
      <MainAppStack.Screen name="OrdersScreen" component={OrdersScreen} />
      <MainAppStack.Screen name="OrderStatus" component={OrderStatus} />
      <MainAppStack.Screen name="MyBeg" component={MyBeg} />
      <MainAppStack.Screen name="ProfileScreen" component={ProfileScreen} />
      <MainAppStack.Screen name="UserInfoScreen" component={UserInfoScreen} />
    </MainAppStack.Navigator>
  )
}

// Root App Component
export default function App(): JSX.Element {
  const fontsLoaded = useCustomFonts()

  // Suppress warnings
  LogBox.ignoreLogs([
    /* ...logs... */
  ])

  // Use SimpleLoader until fonts are loaded
  if (!fontsLoaded) {
    return <SimpleLoader message="Cargando fuentes..." />
  }

  // Wrap with providers and conditionally render navigators
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={tonersTheme}>
        <I18nextProvider i18n={i18n}>
          <AppProvider>
            {' '}
            {/* Provider now contains auth state logic */}
            <SafeAreaProvider>
              <SafeAreaView style={{ flex: 1 }}>
                <NavigationContainer>
                  {/* Consume context within a component */}
                  <RootNavigator />
                </NavigationContainer>
              </SafeAreaView>
            </SafeAreaProvider>
          </AppProvider>
        </I18nextProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

// New component to consume context and decide which navigator to show
function RootNavigator() {
  const { isAuthenticated, hasOnboarded } = useValues()

  // Show loader while checking auth/onboarding status
  if (isAuthenticated === null || hasOnboarded === null) {
    return <SimpleLoader message="Verificando sesión..." />
  }

  // Render Auth stack if not authenticated, otherwise render Main stack
  return isAuthenticated ? <MainNavigator /> : <AuthNavigator />
}

// Styles for the loader
const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  loaderText: {
    marginTop: 16,
    fontSize: 16,
    color: '#333333',
  },
})
