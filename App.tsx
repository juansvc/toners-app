import React, { createContext, JSX, useContext, useEffect, useState } from 'react'
import { LogBox, SafeAreaView, StatusBar } from 'react-native'
import { I18nextProvider } from 'react-i18next'
import { external } from '@src/style/external.css'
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
  CategoryTwo,
  ChangePasswordScreen,
  CheckoutScreen,
  EditProfile,
  ForgetPassword,
  LoaderScreen,
  MyBeg,
  MyWhishList,
  NotificationContainer,
  NotificationScreen,
  Onboarding,
  OnboardingTwo,
  OrderHistory,
  OrderStatus,
  OtpVerification,
  PaymentScreen,
  ProductDetailOne,
  ProductDetailThree,
  ProductDetailTwo,
  ProfileScreen,
  RatingScreen,
  ResetPassword,
  Settings,
  SignIn,
  SignUp,
  Splash,
  VoucherScreen,
  WhishlitContainer,
} from '@src/screens'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { tonersTheme } from './src/themes/tonersTheme';
import { ThemeProvider } from 'react-native-paper'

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

const CommonContext = createContext<CommonContextType | null>(null)

export const useValues = (): CommonContextType => {
  const context = useContext(CommonContext)
  if (!context) {
    throw new Error('useValues must be used within a CommonContext.Provider')
  }
  return context
}

export default function App(): JSX.Element | null {
  useEffect(() => {
    LogBox.ignoreAllLogs()
  }, [])

  const [isRTL, setIsRTL] = useState<boolean>(false)
  const [isDark, setIsDark] = useState<boolean>(false)
  const [currSymbol, setCurrSymbol] = useState<string>('$')
  const [currPrice, setCurrPrice] = useState<number>(1)
  const { t } = useTranslation()
  const [isAuth, setIsAuth] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  useEffect(() => {
    checkUserAuth()
  }, [])

  const RootStack = createNativeStackNavigator()
  const checkUserAuth = async () => {
    try {
      const userToken = await AsyncStorage.getItem('userToken')
      setIsAuth(!!userToken)
    } catch (error) {
      console.log('Error checking auth:', error)
    } finally {
      setIsLoading(false)
    }
  }
  const contextValues: CommonContextType = {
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

  const fontsLoaded: boolean = useCustomFonts()
  if (!fontsLoaded) {
    return null
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={tonersTheme}>
    <CommonContext.Provider value={contextValues}>
      <SafeAreaView style={[external.fx_1]}>
        <I18nextProvider i18n={i18n}>
          <StatusBar
            barStyle={isDark ? 'light-content' : 'light-content'}
            backgroundColor={isDark ? 'black' : 'black'}
          />

          <NavigationContainer>
            <RootStack.Navigator screenOptions={{ headerShown: false }}>
              <RootStack.Screen name="Splash" component={Splash} />
              <RootStack.Screen name="Onboarding" component={Onboarding} />
              <RootStack.Screen
                name="OnboardingTwo"
                component={OnboardingTwo}
              />
              <RootStack.Screen name="SignIn" component={SignIn} />
              <RootStack.Screen
                name="ForgetPassword"
                component={ForgetPassword}
              />
              <RootStack.Screen name="SignUp" component={SignUp} />
              <RootStack.Screen
                name="OtpVerfication"
                component={OtpVerification}
              />
              <RootStack.Screen
                name="ResetPassword"
                component={ResetPassword}
              />
              <RootStack.Screen name="LoaderScreen" component={LoaderScreen} />
              <RootStack.Screen
                name="Drawer"
                component={CustomDrawerNavigator}
              />
              <RootStack.Screen
                name="NotificationContainer"
                component={NotificationContainer}
              />
              <RootStack.Screen
                name="NotificationScreen"
                component={NotificationScreen}
              />
              <RootStack.Screen
                name="CategoryScreen"
                component={CategoryScreen}
              />
              <RootStack.Screen
                name="CategoryDetail"
                component={CategoryDetail}
              />
              <RootStack.Screen name="EditProfile" component={EditProfile} />
              <RootStack.Screen name="OrderHistory" component={OrderHistory} />
              <RootStack.Screen name="Settings" component={Settings} />
              <RootStack.Screen
                name="ProductDetailOne"
                component={ProductDetailOne}
              />
              <RootStack.Screen
                name="ProductDetailTwo"
                component={ProductDetailTwo}
              />

              <RootStack.Screen
                name="ProductDetailThree"
                component={ProductDetailThree}
              />
              <RootStack.Screen name="RatingScreen" component={RatingScreen} />

              <RootStack.Screen
                name="VoucherScreen"
                component={VoucherScreen}
              />
              <RootStack.Screen name="MyWhishList" component={MyWhishList} />
              <RootStack.Screen
                name="WhishlitContainer"
                component={WhishlitContainer}
              />
              <RootStack.Screen name="CategoryTwo" component={CategoryTwo} />
              <RootStack.Screen
                name="ChangePasswordScreen"
                component={ChangePasswordScreen}
              />
              <RootStack.Screen name="AddtocartOne" component={AddtocartOne} />
              <RootStack.Screen name="AddToCartTwo" component={AddToCartTwo} />
              <RootStack.Screen
                name="ProfileScreen"
                component={ProfileScreen}
              />
              <RootStack.Screen
                name="AddressScreen"
                component={AddressScreen}
              />
              <RootStack.Screen name="MyBeg" component={MyBeg} />
              <RootStack.Screen name="OrderStatus" component={OrderStatus} />
              <RootStack.Screen
                name="CheckoutScreen"
                component={CheckoutScreen}
              />
              <RootStack.Screen
                name="PaymentScreen"
                component={PaymentScreen}
              />
            </RootStack.Navigator>
          </NavigationContainer>
        </I18nextProvider>
      </SafeAreaView>
    </CommonContext.Provider>
    </ThemeProvider>
    </QueryClientProvider>
  )
}
