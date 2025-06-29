// src/navigation/type.tsx - Actualizado con parámetros de categorías
export type RootStackParamList = {
  Splash: undefined
  OnBoarding: undefined
  OnboardingTwo: undefined
  CategoryDetail: {
    categoryName?: string;      // Nombre de la categoría para el título
    parentCategory?: string;    // Categoría padre para mostrar subcategorías  
    categoryFilter?: string;    // Filtro específico de categoría para productos
  }
  LoaderScreen: undefined
  DrawerScreen: undefined
  MyWhishList: undefined
  WhishlitContainer: undefined
  OrderHistory: undefined
  OfferScreen: undefined
  PaymentScreen: undefined
  ChangePasswordScreen: undefined
  AddressScreen: undefined
  AddtocartOne: undefined
  AddToCartTwo: undefined
  ChangeAddressScreen: undefined
  CheckoutScreen: undefined
  ProductDetailOne: { 
    productId: string 
    id?: string // Para compatibilidad
  }
  RatingScreen: undefined
  VoucherScreen: undefined
  OrderStatus: undefined
  CategoryScreen: undefined
  PageListScreen: undefined
  PaymentezTest: undefined
  PaymentezTestScreen: undefined
  ProfileScreen: undefined
}