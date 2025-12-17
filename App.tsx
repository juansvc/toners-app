// App.tsx - Versión con lógica de navegación condicional
import React, { createContext, JSX, useContext, useEffect, useState } from 'react';
import { LogBox, View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { I18nextProvider } from 'react-i18next';
import {
  textRTLStyle,
  imageRTLStyle,
  viewRTLStyle,
  viewSelfRTLStyle,
} from '@src/style/rtlStyle';
import {
  bgFullStyle,
  textColorStyle,
  iconColorStyle,
  linearColorStyle,
  subtitleColorStyle,
  imageContainer,
  linearColorStyleTwo,
} from '@src/style/darkStyle';
import { useTranslation } from 'react-i18next';
import { useCustomFonts } from '@src/themes/appFonts';
import i18n from './src/assets/language/index';
import { CustomDrawerNavigator } from '@src/drawer/drawerNavigator';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  AddressScreen,
  AddtocartOne,
  AddToCartTwo,
  CategoryDetail,
  CategoryScreen,
  CheckoutScreen,
  MyBeg,
  MyWhishList,
  OnboardingTwo,
  OrderStatus,
  PaymentScreen,
  ProductDetailOne,
  ProfileScreen,
  UserInfoScreen,
  VoucherScreen,
  ChangeAddressScreen,
  MapAddressScreen,
} from '@src/screens';
import LoginScreen from '@src/screens/auth/LoginScreen';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { tonersTheme } from './src/themes/tonersTheme';
import { ThemeProvider } from 'react-native-paper';
import cartService from '@src/services/cartService';
import { RegisterScreen } from '@src/screens/auth';
import { OrdersScreen } from '@src/screens/orderScreen/index';
import { tfacturaApiService } from '@src/services/api';

const queryClient = new QueryClient();

interface CommonContextType {
  isRTL: boolean;
  setIsRTL: (value: boolean) => void;
  isDark: boolean;
  setIsDark: (value: boolean) => void;
  linearColorStyleTwo: string | any;
  imageContainer: string | any;
  subtitleColorStyle: string;
  linearColorStyle: string | any;
  textColorStyle: string;
  iconColorStyle: string;
  bgFullStyle: string;
  textRTLStyle: string | any;
  viewRTLStyle: any;
  imageRTLStyle: any;
  viewSelfRTLStyle: any;
  t: (key: string) => string;
  currSymbol: string;
  setCurrSymbol: (value: string) => void;
  currPrice: number;
  setCurrPrice: (value: number) => void;
  // Auth state props
  isAuthenticated: boolean | null; // null = loading, true = logged in, false = logged out
  setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean | null>>;
  hasOnboarded: boolean | null; // null = loading, true = seen, false = not seen
  setHasOnboarded: React.Dispatch<React.SetStateAction<boolean | null>>;
}

export const valuesContext = createContext<CommonContextType | null>(null);

interface AppProviderProps {
  children: React.ReactNode;
}

function AppProvider({ children }: AppProviderProps): JSX.Element {
  const [isRTL, setIsRTL] = useState<boolean>(false);
  const [isDark, setIsDark] = useState<boolean>(false);
  const [currSymbol, setCurrSymbol] = useState<string>('$');
  const [currPrice, setCurrPrice] = useState<number>(1);
  const { t } = useTranslation();

  //  auth/onboarding globally accessible via context
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [hasOnboarded, setHasOnboarded] = useState<boolean | null>(null);

  // Effect to check storage on initial load
  useEffect(() => {
    const checkInitialStatus = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        const onboarded = await AsyncStorage.getItem('hasOnboarded');

        setIsAuthenticated(!!token);
        setHasOnboarded(onboarded === 'true');

        console.log('Initial Check - Token exists:', !!token);
        console.log('Initial Check - Has onboarded:', onboarded === 'true');
      } catch (e) {
        console.error("Failed to fetch initial status from storage", e);
        setIsAuthenticated(false);
        setHasOnboarded(false);
      }
    };

    checkInitialStatus();
  }, []);

  useEffect(() => {
    const initializeCart = async () => {
      try {
        await cartService.initializeCart();
        console.log('🛒 Cart initialized successfully');

        // Refrescar stock de productos en el carrito al abrir la app
        await cartService.refreshCartStock(async (sku) => {
          try {
            const response = await tfacturaApiService.getProduct(sku)
            return response.message
          } catch (error) {
            console.warn(`⚠️ Could not refresh stock for ${sku}`)
            throw error
          }
        });
        console.log('✅ Cart stock refreshed on app open');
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
    // Provide auth state and setters
    isAuthenticated,
    setIsAuthenticated,
    hasOnboarded,
    setHasOnboarded,
  };

  return (
    <valuesContext.Provider value={contextValue}>
      {children}
    </valuesContext.Provider>
  );
}

export const useValues = (): CommonContextType => {
  const context = useContext(valuesContext);
  if (context === null) {
    throw new Error('useValues must be used within an AppProvider');
  }
  return context;
};

// Simple Loader remains the same
function SimpleLoader({ message = "Cargando..." }: { message?: string }) {
  return (
    <View style={styles.loaderContainer}>
      <ActivityIndicator size="large" color="#1196d4" />
      <Text style={styles.loaderText}>{message}</Text>
    </View>
  );
}

// Define Stacks
const AuthStack = createNativeStackNavigator();
const MainAppStack = createNativeStackNavigator();

// Stack de Autenticación Navigator
// Determines start screen based on whether onboarding was completed
function AuthNavigator() {
  const { hasOnboarded } = useValues(); // Get onboarding status from context

  const initialRouteName = hasOnboarded ? "Login" : "OnboardingTwo";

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
      {/* Add ForgotPassword screens here if needed */}
      {/* <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} /> */}
    </AuthStack.Navigator>
  );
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
      <MainAppStack.Screen name="ProductDetailOne" component={ProductDetailOne} />
      <MainAppStack.Screen name="AddtocartOne" component={AddtocartOne} />
      <MainAppStack.Screen name="AddToCartTwo" component={AddToCartTwo} />
      <MainAppStack.Screen name="MyWhishList" component={MyWhishList} />
      <MainAppStack.Screen name="CheckoutScreen" component={CheckoutScreen} />
      <MainAppStack.Screen name="PaymentScreen" component={PaymentScreen} />
      <MainAppStack.Screen name="AddressScreen" component={AddressScreen} />
      <MainAppStack.Screen name="MapAddressScreen" component={MapAddressScreen} />
      <MainAppStack.Screen name="ChangeAddressScreen" component={ChangeAddressScreen} />
      <MainAppStack.Screen name="VoucherScreen" component={VoucherScreen} />
      <MainAppStack.Screen name="OrdersScreen" component={OrdersScreen} />
      <MainAppStack.Screen name="OrderStatus" component={OrderStatus} />
      <MainAppStack.Screen name="MyBeg" component={MyBeg} />
      <MainAppStack.Screen name="ProfileScreen" component={ProfileScreen} />
      <MainAppStack.Screen name="UserInfoScreen" component={UserInfoScreen} />
    </MainAppStack.Navigator>
  );
}

// Root App Component
export default function App(): JSX.Element {
  const fontsLoaded = useCustomFonts();

  // Suppress warnings
  LogBox.ignoreLogs([/* ...logs... */]);

  // Use SimpleLoader until fonts are loaded
  if (!fontsLoaded) {
    return <SimpleLoader message="Cargando fuentes..." />;
  }

  // Wrap with providers and conditionally render navigators
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={tonersTheme}>
        <I18nextProvider i18n={i18n}>
          <AppProvider> {/* Provider now contains auth state logic */}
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
  );
}

// New component to consume context and decide which navigator to show
function RootNavigator() {
  const { isAuthenticated, hasOnboarded } = useValues();

  // Show loader while checking auth/onboarding status
  if (isAuthenticated === null || hasOnboarded === null) {
    return <SimpleLoader message="Verificando sesión..." />;
  }

  // Render Auth stack if not authenticated, otherwise render Main stack
  return isAuthenticated ? <MainNavigator /> : <AuthNavigator />;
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
});