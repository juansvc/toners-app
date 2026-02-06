import { CommonActions } from '@react-navigation/native'

export const navigateToHome = (navigation: any) => {
  try {
    // Verificar si estamos en el contexto de MyTabs
    const state = navigation.getState()

    // Buscar si existe HomeScreen en las rutas actuales
    const hasHomeScreen = state.routes?.some(
      (route: any) =>
        route.name === 'HomeScreen' ||
        (route.state &&
          route.state.routes?.some((r: any) => r.name === 'HomeScreen')),
    )

    if (hasHomeScreen) {
      // Si HomeScreen existe, navegar directamente
      navigation.navigate('HomeScreen')
    } else {
      // Si no existe HomeScreen, resetear hacia la estructura principal con MyTabs
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [
            {
              name: 'Drawer', // Ir al drawer principal
            },
          ],
        }),
      )

      // Después de un pequeño delay, navegar al Home dentro de MyTabs
      setTimeout(() => {
        try {
          navigation.navigate('HomeScreen')
        } catch (error) {
          console.log('Already at home level')
        }
      }, 100)
    }
  } catch (error) {
    console.error('Navigation error:', error)
    // Fallback: reset completo hacia Drawer
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Drawer' }],
      }),
    )
  }
}

// Nueva función para navegar desde cualquier lugar hacia el carrito
export const navigateToCart = (navigation: any) => {
  try {
    // Primero verificar si MyBeg existe en el contexto actual
    const state = navigation.getState()
    const hasMyBeg = state.routes?.some(
      (route: any) =>
        route.name === 'MyBeg' ||
        (route.state &&
          route.state.routes?.some((r: any) => r.name === 'MyBeg')),
    )

    if (hasMyBeg) {
      navigation.navigate('MyBeg')
    } else {
      // Si no existe MyBeg, ir primero al Drawer y luego al carrito
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Drawer' }],
        }),
      )

      setTimeout(() => {
        try {
          navigation.navigate('MyBeg')
        } catch (error) {
          console.log('Navigation to cart failed')
        }
      }, 100)
    }
  } catch (error) {
    console.error('Cart navigation error:', error)
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Drawer' }],
      }),
    )
  }
}
