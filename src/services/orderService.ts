import { getStoredToken } from './authService'

export interface OrderBilling {
  first_name: string
  last_name: string
  address_1: string
  city: string
  state: string
  postcode: string
  email: string
  phone: string
  type?: string
  referencia?: string
}

export interface OrderShipping extends OrderBilling {
  type?: string
  total?: number
}

export interface OrderLineItem {
  product_id: string
  quantity: number
  price: number
  total: number
}

export interface CreateOrderRequest {
  payment_method: string
  billing: OrderBilling
  shipping: OrderShipping
  line_items: OrderLineItem[]
  pago_nuvei?: {
    amount: number
    authorization_code: string
    carrier: string
    carrier_code: string
    current_status: string
    dev_reference: string
    id: string
    installments: number
    installments_type: string
    lot_number: string
    message: string
    payment_date: string
    payment_method_type: string
    product_description: string
    status: string
    status_detail: number
    trace_number: string
  }
}

export interface CreateOrderResponse {
  success: boolean
  order_id?: string
  message?: string
  error?: string
}

class OrderService {
  private baseUrl = 'https://tonersst.tfactura.ec'

  async createOrder(
    orderData: CreateOrderRequest,
  ): Promise<CreateOrderResponse> {
    try {
      console.log('🔵 Creando pedido en API...', orderData)

      const token = await getStoredToken()
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }

      if (token) {
        headers.tk = token
      }

      const response = await fetch(
        `${this.baseUrl}/api/method/tfactura_api.crear_pedido`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify(orderData),
        },
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      console.log('🟢 Pedido creado:', result)

      return {
        success: true,
        order_id: result.message?.order_id || result.order_id,
        message: result.message,
      }
    } catch (error: any) {
      console.error('🔴 Error creando pedido:', error)
      return {
        success: false,
        error: error.message || 'Error creando pedido',
      }
    }
  }
}

export const orderService = new OrderService()
