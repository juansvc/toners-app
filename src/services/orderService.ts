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
}

export interface OrderLineItem {
  product_id: string
  quantity: number
}

export interface CreateOrderRequest {
  payment_method: string
  billing: OrderBilling
  shipping: OrderBilling
  line_items: OrderLineItem[]
}

export interface CreateOrderResponse {
  success: boolean
  order_id?: string
  message?: string
  error?: string
}

class OrderService {
  private baseUrl = 'https://tonersst.tfactura.ec'

  async createOrder(orderData: CreateOrderRequest): Promise<CreateOrderResponse> {
    try {
      console.log('🔵 Creando pedido en API...', orderData)

      const response = await fetch(`${this.baseUrl}/api/method/tfactura_api.crear_pedido`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      console.log('🟢 Pedido creado:', result)

      return {
        success: true,
        order_id: result.message?.order_id || result.order_id,
        message: result.message
      }
    } catch (error: any) {
      console.error('🔴 Error creando pedido:', error)
      return {
        success: false,
        error: error.message || 'Error creando pedido'
      }
    }
  }
}

export const orderService = new OrderService()