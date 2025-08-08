// App.tsx - Versión limpia y corregida
import React, { createContext, JSX, useContext, useEffect, useState } from 'react'
import { LogBox, View, ActivityIndicator, Text } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { I18nextProvider } from 'react-i18next'
import {
  textRTLStyle,
  imageRTLStyle,
  viewRTLStyle,
  viewSelfRTLStyle,
} from '@src/style/rtlStyle'
import {
  bgFullStyle,
  textColorStyle,
  iconColorStyle,
  linearColorStyle,
  subtitleColorStyle,
  imageContainer,
  linearColorStyleTwo,
} from '@src/style/darkStyle'
import { useTranslation } from 'react-i18next'
import { useCustomFonts } from '@src/themes/appFonts'
import i18n from './src/assets/language/index'
import { CustomDrawerNavigator } from '@src/drawer/drawerNavigator'
import { NavigationContainer } from '@react-navigation/native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import {
  AddressScreen,
  AddtocartOne,
  AddToCartTwo,
  CategoryDetail,
  CategoryScreen,
  CheckoutScreen,
  LoaderScreen,
  MyBeg,
  MyWhishList,
  OnboardingTwo,
  OrderStatus,
  PaymentezTestScreen,
  PaymentScreen,
  ProductDetailOne,
  ProfileScreen,
  RatingScreen,
  VoucherScreen,
  WhishlitContainer,
} from '@src/screens'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { tonersTheme } from './src/themes/tonersTheme';
import { ThemeProvider } from 'react-native-paper'
import cartService from '@src/services/cartService'

const queryClient = new QueryClient();

interface CommonContextType {
  isRTL: boolean
  setIsRTL: (value: boolean) => void
  isDark: boolean
  setIsDark: (value: boolean) => void
  linearColorStyleTwo: string | any
  imageContainer: string | any
  subtitleColorStyle: string
  linearColorStyle: string | any
  textColorStyle: string
  iconColorStyle: string
  bgFullStyle: string
  textRTLStyle: string | any
  viewRTLStyle: any
  imageRTLStyle: any
  viewSelfRTLStyle: any
  t: (key: string) => string
  currSymbol: string
  setCurrSymbol: (value: string) => void
  currPrice: number
  setCurrPrice: (value: number) => void
}

export const valuesContext = createContext<CommonContextType | null>(null)

interface AppProviderProps {
  children: React.ReactNode
}

function AppProvider({ children }: AppProviderProps): JSX.Element {
  const [isRTL, setIsRTL] = useState<boolean>(false)
  const [isDark, setIsDark] = useState<boolean>(false)
  const [currSymbol, setCurrSymbol] = useState<string>('$')
  const [currPrice, setCurrPrice] = useState<number>(1)
  const { t } = useTranslation()

  useEffect(() => {
    const initializeCart = async () => {
      try {
        await cartService.initializeCart();
        console.log('🛒 Cart initialized successfully');
      } catch (error) {
        console.error('❌ Error initializing cart:', error);
      }
    };
    
    initializeCart();
  }, []);

  const contextValue: CommonContextType = {
    isRTL,
    setIsRTL,
    isDark,
    setIsDark,
    linearColorStyleTwo: linearColorStyleTwo(isDark),
    imageContainer: imageContainer(isDark),
    subtitleColorStyle: subtitleColorStyle(isDark),
    linearColorStyle: linearColorStyle(isDark),
    textColorStyle: textColorStyle(isDark),
    iconColorStyle: iconColorStyle(isDark),
    bgFullStyle: bgFullStyle(isDark),
    textRTLStyle: textRTLStyle(isRTL),
    viewRTLStyle: viewRTLStyle(isRTL),
    imageRTLStyle: imageRTLStyle(isRTL),
    viewSelfRTLStyle: viewSelfRTLStyle(isRTL),
    t,
    currSymbol,
    setCurrSymbol,
    currPrice,
    setCurrPrice,
  }

  return (
    <valuesContext.Provider value={contextValue}>
      {children}
    </valuesContext.Provider>
  )
}

export const useValues = (): CommonContextType => {
  const context = useContext(valuesContext)
  if (context === null) {
    throw new Error('useValues must be used within an AppProvider')
  }
  return context
}

// Componente simple de carga que no depende del contexto
function SimpleLoader() {
  return (
    <View style={{ 
      flex: 1, 
      justifyContent: 'center', 
      alignItems: 'center', 
      backgroundColor: '#ffffff' 
    }}>
      <ActivityIndicator size="large" color="#1196d4" />
      <Text style={{ marginTop: 16, fontSize: 16, color: '#333' }}>
        Cargando fuentes...
      </Text>
    </View>
  )
}

const Stack = createNativeStackNavigator()

export default function App(): JSX.Element {
  // 🔧 FIX: Cambiar de destructuring a asignación directa
  const fontsLoaded = useCustomFonts()
  
  // Suprimir advertencias de desarrollo
  LogBox.ignoreLogs([
    'Warning: ...',
    'Module RCTImageLoader requires',
    'Require cycle:',
    'VirtualizedLists should never be nested',
  ])

  // Usar SimpleLoader hasta que las fuentes carguen
  if (!fontsLoaded) {
    return <SimpleLoader />
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={tonersTheme}>
        <I18nextProvider i18n={i18n}>
          <AppProvider>
            <SafeAreaProvider>
              <SafeAreaView style={{ flex: 1 }}>
                <NavigationContainer>
                  <Stack.Navigator
                    initialRouteName="OnboardingTwo"
                    screenOptions={{ headerShown: false }}
                  >
                    <Stack.Screen name="OnboardingTwo" component={OnboardingTwo} />
                    <Stack.Screen name="Drawer" component={CustomDrawerNavigator} />
                    <Stack.Screen name="CustomDrawerNavigator" component={CustomDrawerNavigator} />
                    <Stack.Screen name="CategoryScreen" component={CategoryScreen} />
                    <Stack.Screen name="CategoryDetail" component={CategoryDetail} />
                    <Stack.Screen name="ProductDetailOne" component={ProductDetailOne} />
                    <Stack.Screen name="AddtocartOne" component={AddtocartOne} />
                    <Stack.Screen name="AddToCartTwo" component={AddToCartTwo} />
                    <Stack.Screen name="WhishlitContainer" component={WhishlitContainer} />
                    <Stack.Screen name="MyWhishList" component={MyWhishList} />
                    <Stack.Screen name="CheckoutScreen" component={CheckoutScreen} />
                    <Stack.Screen name="PaymentScreen" component={PaymentScreen} />
                    <Stack.Screen name="PaymentezTestScreen" component={PaymentezTestScreen} />
                    <Stack.Screen name="AddressScreen" component={AddressScreen} />
                    <Stack.Screen name="VoucherScreen" component={VoucherScreen} />
                    <Stack.Screen name="OrderStatus" component={OrderStatus} />
                    <Stack.Screen name="MyBeg" component={MyBeg} />
                    <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
                    <Stack.Screen name="RatingScreen" component={RatingScreen} />
                    <Stack.Screen name="LoaderScreen" component={LoaderScreen} />
                  </Stack.Navigator>
                </NavigationContainer>
              </SafeAreaView>
            </SafeAreaProvider>
          </AppProvider>
        </I18nextProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}