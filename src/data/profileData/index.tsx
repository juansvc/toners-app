import { Location, LogOut, Profile, Setting } from '@src/utils/icon'
export const profileData = [
  {
    id: 1,
    title: 'Información de Usuario',
    icon: <Profile />,
    screenName: 'UserInfoScreen',
  },
  {
    id: 2,
    title: 'transData.manageDeliveryAddress',
    icon: <Location />,
    screenName: 'AddressScreen',
  },

  {
    id: 4,
    title: 'Mis Pedidos',
    icon: <Profile />,
    screenName: 'OrdersScreen',
  },
  {
    id: 3,
    title: 'Modo Obscuro',
    icon: <Setting />,
    screenName: null,
    isDarkMode: true,
  },
  {
    id: 99,
    title: 'Cerrar Sesión',
    icon: <LogOut />,
    screenName: null,
    isLogout: true,
  },
]
