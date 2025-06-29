// src/services/pricing.ts - Sistema de manejo de precios Tfactura
import { Product } from './api';

export type PriceLevel = 'precio_a' | 'precio_b' | 'precio_c' | 'precio_d';

export interface PricingConfig {
  defaultPriceLevel: PriceLevel;
  userPriceLevel: PriceLevel;
  showAllPrices: boolean;
  discountConfig: {
    bulkDiscounts: {
      quantity: number;
      discount: number; // percentage
    }[];
    loyaltyDiscount: number;
  };
}

export interface PriceDisplay {
  currentPrice: number;
  originalPrice?: number;
  priceLevel: PriceLevel;
  discount?: number;
  savings?: number;
  bulkPricing?: {
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
}

export class TfacturaPricingService {
  private config: PricingConfig;

  constructor(config?: Partial<PricingConfig>) {
    this.config = {
      defaultPriceLevel: 'precio_a', // Precio público general
      userPriceLevel: 'precio_a',
      showAllPrices: false,
      discountConfig: {
        bulkDiscounts: [
          { quantity: 5, discount: 5 },   // 5% descuento por 5+ unidades
          { quantity: 10, discount: 10 }, // 10% descuento por 10+ unidades
          { quantity: 25, discount: 15 }, // 15% descuento por 25+ unidades
        ],
        loyaltyDiscount: 0,
      },
      ...config,
    };
  }

  // Configurar nivel de precio del usuario según su tipo
  setUserPriceLevel(userType: 'retail' | 'wholesale' | 'distributor' | 'vip'): void {
    const priceLevelMap: Record<string, PriceLevel> = {
      retail: 'precio_a',      // Precio al por menor (más alto)
      wholesale: 'precio_b',   // Precio mayorista
      distributor: 'precio_c', // Precio distribuidor
      vip: 'precio_d',         // Precio VIP/especial (más bajo)
    };

    this.config.userPriceLevel = priceLevelMap[userType] || 'precio_a';
    console.log(`User price level set to: ${this.config.userPriceLevel} (${userType})`);
  }

  // Obtener precio actual del producto para el usuario
  getCurrentPrice(product: Product): number {
    const prices = product.precios;
    if (!prices) return 0;

    const price = prices[this.config.userPriceLevel];
    return price || prices.precio_a || 0;
  }

  // Obtener todos los precios del producto
  getAllPrices(product: Product): Record<PriceLevel, number> {
    const prices = product.precios;
    return {
      precio_a: prices?.precio_a || 0,
      precio_b: prices?.precio_b || 0,
      precio_c: prices?.precio_c || 0,
      precio_d: prices?.precio_d || 0,
    };
  }

  // Calcular display de precio con descuentos
  calculatePriceDisplay(product: Product, quantity: number = 1): PriceDisplay {
    const currentPrice = this.getCurrentPrice(product);
    const allPrices = this.getAllPrices(product);
    
    // Encontrar el precio más alto para mostrar "ahorros"
    const maxPrice = Math.max(...Object.values(allPrices));
    const savings = maxPrice > currentPrice ? maxPrice - currentPrice : 0;
    
    // Calcular descuento por cantidad
    const bulkDiscount = this.getBulkDiscount(quantity);
    const finalPrice = currentPrice * (1 - bulkDiscount / 100);
    
    // Calcular precios por cantidad
    const bulkPricing = this.config.discountConfig.bulkDiscounts.map(tier => ({
      quantity: tier.quantity,
      unitPrice: currentPrice * (1 - tier.discount / 100),
      totalPrice: currentPrice * tier.quantity * (1 - tier.discount / 100),
    }));

    return {
      currentPrice: finalPrice,
      originalPrice: currentPrice !== finalPrice ? currentPrice : undefined,
      priceLevel: this.config.userPriceLevel,
      discount: bulkDiscount > 0 ? bulkDiscount : undefined,
      savings: savings > 0 ? savings : undefined,
      bulkPricing,
    };
  }

  // Obtener descuento por cantidad
  private getBulkDiscount(quantity: number): number {
    const discounts = this.config.discountConfig.bulkDiscounts;
    
    for (let i = discounts.length - 1; i >= 0; i--) {
      if (quantity >= discounts[i].quantity) {
        return discounts[i].discount;
      }
    }
    
    return 0;
  }

  // Comparar precios entre niveles
  getPriceComparison(product: Product): {
    level: PriceLevel;
    price: number;
    label: string;
    isCurrent: boolean;
  }[] {
    const allPrices = this.getAllPrices(product);
    const labels: Record<PriceLevel, string> = {
      precio_a: 'Precio Público',
      precio_b: 'Precio Mayorista',
      precio_c: 'Precio Distribuidor',
      precio_d: 'Precio VIP',
    };

    return Object.entries(allPrices).map(([level, price]) => ({
      level: level as PriceLevel,
      price,
      label: labels[level as PriceLevel],
      isCurrent: level === this.config.userPriceLevel,
    })).filter(item => item.price > 0);
  }

  // Formatear precio para display
  formatPrice(price: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('es-EC', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(price);
  }

  // Calcular total del carrito con precios diferenciados
  calculateCartTotal(items: { product: Product; quantity: number }[]): {
    subtotal: number;
    totalDiscount: number;
    total: number;
    itemsWithPricing: {
      product: Product;
      quantity: number;
      pricing: PriceDisplay;
      lineTotal: number;
    }[];
  } {
    let subtotal = 0;
    let totalDiscount = 0;
    
    const itemsWithPricing = items.map(item => {
      const pricing = this.calculatePriceDisplay(item.product, item.quantity);
      const lineTotal = pricing.currentPrice * item.quantity;
      const originalLineTotal = (pricing.originalPrice || pricing.currentPrice) * item.quantity;
      
      subtotal += originalLineTotal;
      totalDiscount += (originalLineTotal - lineTotal);
      
      return {
        ...item,
        pricing,
        lineTotal,
      };
    });

    return {
      subtotal,
      totalDiscount,
      total: subtotal - totalDiscount,
      itemsWithPricing,
    };
  }

  // Obtener configuración actual
  getConfig(): PricingConfig {
    return { ...this.config };
  }

  // Actualizar configuración
  updateConfig(updates: Partial<PricingConfig>): void {
    this.config = { ...this.config, ...updates };
  }
}

// Instancia única del servicio de precios
export const tfacturaPricingService = new TfacturaPricingService();

// Hook para usar el sistema de precios
export const useTfacturaPricing = () => {
  return {
    setUserPriceLevel: tfacturaPricingService.setUserPriceLevel.bind(tfacturaPricingService),
    getCurrentPrice: tfacturaPricingService.getCurrentPrice.bind(tfacturaPricingService),
    getAllPrices: tfacturaPricingService.getAllPrices.bind(tfacturaPricingService),
    calculatePriceDisplay: tfacturaPricingService.calculatePriceDisplay.bind(tfacturaPricingService),
    getPriceComparison: tfacturaPricingService.getPriceComparison.bind(tfacturaPricingService),
    formatPrice: tfacturaPricingService.formatPrice.bind(tfacturaPricingService),
    calculateCartTotal: tfacturaPricingService.calculateCartTotal.bind(tfacturaPricingService),
    getConfig: tfacturaPricingService.getConfig.bind(tfacturaPricingService),
    updateConfig: tfacturaPricingService.updateConfig.bind(tfacturaPricingService),
  };
};