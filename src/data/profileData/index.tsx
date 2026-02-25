import { Location, LogOut, Profile } from '@src/utils/icon'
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
    id: 5,
    title: 'Test',
    icon: <></>,
    screenName: '',
  },
  {
    id: 99,
    title: 'Cerrar Sesión',
    icon: <LogOut />,
    screenName: null,
    isLogout: true,
  },
]
