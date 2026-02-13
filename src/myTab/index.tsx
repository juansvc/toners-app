import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createStackNavigator } from '@react-navigation/stack'
import { useValues } from '@src/context/valuesContext'
import { CustomDrawerNavigator } from '@src/drawer/drawerNavigator'
import {
  CategoryScreen,
  HomeScreen,
  LoaderScreen,
  MyBeg,
  MyWhishList,
  OnboardingTwo,
  ProfileScreen,
} from '@src/screens'
import cartService from '@src/services/cartService'
import { external } from '@src/style/external.css'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import {
  Category,
  CategoryLight,
  HeartActive,
  HeartLight,
  HomeIcon,
  HomeLight,
  MyBegDis,
  MyBegs,
  ProfileLight,
  ProfileTab,
} from '@src/utils/icon'
import images from '@src/utils/images'
import { LinearGradient } from 'expo-linear-gradient'
import type React from 'react'
import { type FC, useEffect, useState } from 'react'
import { Image, Text, TouchableOpacity, View } from 'react-native'

const _HomeStack = createNativeStackNavigator()
const AuthStack = createNativeStackNavigator()

export function AuthStackScreen() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="OnboardingTwo" component={OnboardingTwo} />
      <AuthStack.Screen name="LoaderScreen" component={LoaderScreen} />
    </AuthStack.Navigator>
  )
}
const Stack = createStackNavigator()

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="LoaderScreen" component={LoaderScreen} />
        <Stack.Screen name="AuthStack" component={AuthStackScreen} />
        <Stack.Screen name="MainApp" component={CustomDrawerNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  )
}

const Tab = createBottomTabNavigator()

interface CustomTabBarProps {
  state: {
    routes?: Array<{
      key?: string
      name?: string
    }>
  }
  descriptors: {
    [key: string]: {
      options: {
        tabBarLabel?: string
        title?: string
        tabBarIcon?: React.FC
        activeTabBarIcon?: React.FC
      }
    }
  }
  navigation: {
    navigate: (routeName: string) => void
    emit: (event: {
      type: string
      target: string
      canPreventDefault: boolean
    }) => { defaultPrevented: boolean }
  }
}

const CustomTabBar: FC<CustomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}: any) => {
  const [_activeTab, setActiveTab] = useState<string>(state.routes[0].name)
  const [cartSummary, setCartSummary] = useState(cartService.getCartSummary())
  const [favoritesCount, setFavoritesCount] = useState(
    cartService.getFavorites().length,
  )

  useEffect(() => {
    const updateCartSummary = (_cart: any, favorites: string[]) => {
      setCartSummary(cartService.getCartSummary())
      setFavoritesCount(favorites.length)
    }

    // Suscribirse a cambios del carrito y favoritos
    // Nota: el listener recibe (cartItems, favorites)
    // Nos aseguramos de inicializar con el estado actual
    setFavoritesCount(cartService.getFavorites().length)

    cartService.addListener(updateCartSummary)

    // Cleanup al desmontar
    return () => {
      cartService.removeListener(updateCartSummary)
    }
  }, [])

  const handleTabPress = (routeName: string) => {
    setActiveTab(routeName)
    navigation.navigate(routeName)
  }

  const { linearColorStyle, viewRTLStyle, isDark } = useValues()

  return (
    <LinearGradient
      start={{ x: 0.0, y: 0.0 }}
      end={{ x: 0.0, y: 1.0 }}
      colors={linearColorStyle}
      style={{
        flexDirection: viewRTLStyle,
        backgroundColor: isDark ? '#1C1C1E' : '#ffffff',
        height: windowHeight(40),
        borderColor: isDark ? '#333' : '#E9E9E9',
        elevation: 10,
      }}
    >
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key]

        const _label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
              ? options.title
              : route.name
        const IconComponent = options.tabBarIcon
        const ActiveIcon = options.activeTabBarIcon
        const isFocused = state.index === index

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          })

          if (!isFocused && !event.defaultPrevented) {
            handleTabPress(route.name)
          }
        }

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
          >
            <View>
              {isFocused ? <ActiveIcon /> : <IconComponent />}

              {/* Indicador del carrito */}
              {route.name === 'MyBeg' && cartSummary.totalItems > 0 && (
                <View
                  style={{
                    position: 'absolute',
                    top: -8,
                    right: -8,
                    backgroundColor: '#FF4444',
                    borderRadius: 10,
                    minWidth: 20,
                    height: 20,
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderWidth: 2,
                    borderColor: '#FFF',
                  }}
                >
                  <Text
                    style={{
                      color: '#FFF',
                      fontSize: 12,
                      fontWeight: 'bold',
                    }}
                  >
                    {cartSummary.totalItems > 99
                      ? '99+'
                      : cartSummary.totalItems}
                  </Text>
                </View>
              )}

              {/* Indicador de wishlist (Nuevo) */}
              {route.name === 'MyWhishList' && favoritesCount > 0 && (
                <View
                  style={{
                    position: 'absolute',
                    top: -8,
                    right: -8,
                    backgroundColor: '#FF4444',
                    borderRadius: 10,
                    minWidth: 20,
                    height: 20,
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderWidth: 2,
                    borderColor: '#FFF',
                  }}
                >
                  <Text
                    style={{
                      color: '#FFF',
                      fontSize: 12,
                      fontWeight: 'bold',
                    }}
                  >
                    {favoritesCount > 99 ? '99+' : favoritesCount}
                  </Text>
                </View>
              )}
            </View>

            {isFocused && (
              <View style={[external.ai_center]}>
                <View
                  style={{
                    width: windowHeight(3),
                    height: windowHeight(3),
                    borderRadius: windowHeight(3),
                    backgroundColor: '#4D66FF',
                    marginVertical: 4,
                  }}
                />
                <Image
                  source={images.bottom}
                  style={{
                    width: windowWidth(65),
                    height: windowHeight(15),
                    position: 'absolute',
                    bottom: -windowHeight(18),
                    resizeMode: 'contain',
                  }}
                />
              </View>
            )}
          </TouchableOpacity>
        )
      })}
    </LinearGradient>
  )
}

export function MyTabs() {
  const ICON_SIZE = 28

  return (
    <Tab.Navigator
      initialRouteName="HomeScreen"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#000000',
        tabBarInactiveTintColor: '#808080',
      }}
      tabBar={props => <CustomTabBar {...props} />}
    >
      <Tab.Screen
        name="HomeScreen"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: () => <HomeLight width={ICON_SIZE} height={ICON_SIZE} />,
          activeTabBarIcon: () => (
            <HomeIcon width={ICON_SIZE} height={ICON_SIZE} />
          ),
        }}
      />
      <Tab.Screen
        name="CategoryScreen"
        component={CategoryScreen}
        options={{
          tabBarLabel: 'Category',
          tabBarIcon: () => (
            <CategoryLight width={ICON_SIZE} height={ICON_SIZE} />
          ),
          activeTabBarIcon: () => (
            <Category width={ICON_SIZE} height={ICON_SIZE} />
          ),
        }}
      />
      <Tab.Screen
        name="MyBeg"
        component={MyBeg}
        options={{
          tabBarLabel: 'My Bag',
          tabBarIcon: () => <MyBegDis width={ICON_SIZE} height={ICON_SIZE} />,
          activeTabBarIcon: () => (
            <MyBegs width={ICON_SIZE} height={ICON_SIZE} />
          ),
        }}
      />

      <Tab.Screen
        name="MyWhishList"
        component={MyWhishList}
        options={{
          tabBarLabel: 'Wishlist',
          tabBarIcon: () => <HeartLight width={ICON_SIZE} height={ICON_SIZE} />,
          activeTabBarIcon: () => (
            <HeartActive width={ICON_SIZE} height={ICON_SIZE} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileScreen"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: () => (
            <ProfileLight width={ICON_SIZE} height={ICON_SIZE} />
          ),
          activeTabBarIcon: () => (
            <ProfileTab width={ICON_SIZE} height={ICON_SIZE} />
          ),
        }}
      />
    </Tab.Navigator>
  )
}
