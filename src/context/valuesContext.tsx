import AsyncStorage from '@react-native-async-storage/async-storage'
import { type Banner, tfacturaApiService } from '@src/services/api'
import cartService from '@src/services/cartService'
import { identifyDevice } from 'vexo-analytics'
import {
  bgFullStyle,
  iconColorStyle,
  imageContainer,
  linearColorStyle,
  linearColorStyleTwo,
  subtitleColorStyle,
  textColorStyle,
} from '@src/style/darkStyle'
import {
  imageRTLStyle,
  textRTLStyle,
  viewRTLStyle,
  viewSelfRTLStyle,
} from '@src/style/rtlStyle'
import type React from 'react'
import { createContext, type JSX, useContext, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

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
  // Auth state props
  isAuthenticated: boolean | null // null = loading, true = logged in, false = logged out
  setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean | null>>
  hasOnboarded: boolean | null // null = loading, true = seen, false = not seen
  setHasOnboarded: React.Dispatch<React.SetStateAction<boolean | null>>
  banners: Banner[]
  subanners: Banner[]
}

export const valuesContext = createContext<CommonContextType | null>(null)

interface AppProviderProps {
  children: React.ReactNode
}

export function AppProvider({ children }: AppProviderProps): JSX.Element {
  const [isRTL, setIsRTL] = useState<boolean>(false)
  const [isDark, setIsDarkState] = useState<boolean>(false)
  const [currSymbol, setCurrSymbol] = useState<string>('$')
  const [currPrice, setCurrPrice] = useState<number>(1)
  const { t } = useTranslation()

  //  auth/onboarding globally accessible via context
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const [hasOnboarded, setHasOnboarded] = useState<boolean | null>(null)
  const [banners, setBanners] = useState<Banner[]>([])
  const [subanners, setSubanners] = useState<Banner[]>([])

  const setIsDark = (value: boolean) => {
    setIsDarkState(value)
    AsyncStorage.setItem('isDark', value ? 'true' : 'false')
  }

  // Effect to check storage on initial load
  useEffect(() => {
    const checkInitialStatus = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken')
        const onboarded = await AsyncStorage.getItem('hasOnboarded')
        const theme = await AsyncStorage.getItem('isDark')
        const userDataString = await AsyncStorage.getItem('userData')
        const userInfoString = await AsyncStorage.getItem('userInfo')

        if (token) {
          let identifier = null
          if (userDataString) {
            try {
              const userData = JSON.parse(userDataString)
              identifier = userData.email || userData.name
            } catch (e) {}
          }
          if (!identifier && userInfoString) {
            try {
              const userInfo = JSON.parse(userInfoString)
              identifier = userInfo.user
            } catch (e) {}
          }
          if (identifier) identifyDevice(identifier)
        }

        setIsAuthenticated(!!token)
        setHasOnboarded(onboarded === 'true')
        if (theme !== null) {
          setIsDarkState(theme === 'true')
        }

        console.log('Initial Check - Token exists:', !!token)
        console.log('Initial Check - Has onboarded:', onboarded === 'true')
      } catch (e) {
        console.error('Failed to fetch initial status from storage', e)
        setIsAuthenticated(false)
        setHasOnboarded(false)
      }
    }

    checkInitialStatus()
  }, [])

  useEffect(() => {
    const initializeCart = async () => {
      try {
        await cartService.initializeCart()
        console.log('🛒 Cart initialized successfully')

        // Refrescar stock de productos en el carrito al abrir la app
        await cartService.refreshCartStock(async sku => {
          try {
            const response = await tfacturaApiService.getProduct(sku)
            return response.message
          } catch (error) {
            console.warn(`⚠️ Could not refresh stock for ${sku}`)
            throw error
          }
        })
        console.log('✅ Cart stock refreshed on app open')
      } catch (error) {
        console.error('❌ Error initializing cart:', error)
      }
    }
    initializeCart()
  }, [])

  // Fetch home config on app load
  useEffect(() => {
    const fetchHomeConfig = async () => {
      try {
        const config = await tfacturaApiService.getHomeConfig()
        if (config.banners?.length > 0) {
          setBanners(config.banners)
        }
        if (config.subanners?.length > 0) {
          setSubanners(config.subanners)
        }
      } catch (error) {
        console.error('❌ Error fetching home config in context:', error)
      }
    }
    fetchHomeConfig()
  }, [])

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
    // Provide auth state and setters
    isAuthenticated,
    setIsAuthenticated,
    hasOnboarded,
    setHasOnboarded,
    banners,
    subanners,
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
