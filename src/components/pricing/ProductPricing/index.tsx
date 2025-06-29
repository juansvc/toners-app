// src/components/pricing/ProductPricing/index.tsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { external } from '@src/style/external.css';
import { commonStyles } from '@src/style/commonStyle.css';
import { useValues } from '@App';
import { useTfacturaPricing, PriceLevel } from '@src/services/pricing';
import { Product } from '@src/services/api';
import { LinearGradient } from 'expo-linear-gradient';

interface ProductPricingProps {
  product: Product;
  quantity?: number;
  showAllPrices?: boolean;
  showBulkPricing?: boolean;
  onQuantityChange?: (quantity: number) => void;
}

export function ProductPricing({ 
  product, 
  quantity = 1, 
  showAllPrices = false,
  showBulkPricing = false,
  onQuantityChange 
}: ProductPricingProps) {
  const { textColorStyle, iconColorStyle, isDark } = useValues();
  const { 
    calculatePriceDisplay, 
    getPriceComparison, 
    formatPrice 
  } = useTfacturaPricing();

  const [selectedQuantity, setSelectedQuantity] = useState(quantity);
  const priceDisplay = calculatePriceDisplay(product, selectedQuantity);
  const priceComparison = getPriceComparison(product);

  const handleQuantityChange = (newQuantity: number) => {
    setSelectedQuantity(newQuantity);
    onQuantityChange?.(newQuantity);
  };

  const getPriceLevelColor = (level: PriceLevel): string => {
    const colors = {
      precio_a: '#FF6B6B', // Rojo - Precio más alto
      precio_b: '#4ECDC4', // Verde agua - Precio mayorista
      precio_c: '#45B7D1', // Azul - Precio distribuidor  
      precio_d: '#96CEB4', // Verde - Precio VIP (mejor)
    };
    return colors[level];
  };

  const getPriceLevelIcon = (level: PriceLevel): string => {
    const icons = {
      precio_a: '🏪', // Retail
      precio_b: '📦', // Wholesale
      precio_c: '🚛', // Distributor
      precio_d: '⭐', // VIP
    };
    return icons[level];
  };

  return (
    <View style={[external.mt_15]}>
      {/* Precio Principal */}
      <View style={[external.fd_row, external.ai_center, external.js_space]}>
        <View>
          <Text style={[
            commonStyles.titleText19, 
            { 
              color: iconColorStyle, 
              fontSize: 24, 
              fontWeight: 'bold' 
            }
          ]}>
            {formatPrice(priceDisplay.currentPrice)}
          </Text>
          
          {priceDisplay.originalPrice && (
            <Text style={[
              commonStyles.subtitleText,
              { 
                textDecorationLine: 'line-through',
                color: textColorStyle,
                opacity: 0.6,
                fontSize: 16
              }
            ]}>
              {formatPrice(priceDisplay.originalPrice)}
            </Text>
          )}
          
          <View style={[external.fd_row, external.ai_center, external.mt_5]}>
            <Text style={[
              commonStyles.subtitleText,
              { color: textColorStyle, fontSize: 12 }
            ]}>
              {getPriceLevelIcon(priceDisplay.priceLevel)} Nivel {priceDisplay.priceLevel.replace('precio_', '').toUpperCase()}
            </Text>
            
            {priceDisplay.discount && (
              <Text style={[
                { 
                  color: '#4CAF50',
                  fontSize: 12,
                  fontWeight: 'bold',
                  marginLeft: 10,
                  backgroundColor: '#E8F5E8',
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 4
                }
              ]}>
                -{priceDisplay.discount}%
              </Text>
            )}
          </View>
        </View>

        {/* Cantidad */}
        <View style={[external.ai_center]}>
          <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
            Cantidad
          </Text>
          <View style={[external.fd_row, external.ai_center, external.mt_5]}>
            <TouchableOpacity
              onPress={() => handleQuantityChange(Math.max(1, selectedQuantity - 1))}
              style={[
                {
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  backgroundColor: iconColorStyle,
                  justifyContent: 'center',
                  alignItems: 'center'
                }
              ]}
            >
              <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>-</Text>
            </TouchableOpacity>
            
            <Text style={[
              commonStyles.titleText19,
              { 
                color: textColorStyle,
                marginHorizontal: 15,
                minWidth: 30,
                textAlign: 'center'
              }
            ]}>
              {selectedQuantity}
            </Text>
            
            <TouchableOpacity
              onPress={() => handleQuantityChange(selectedQuantity + 1)}
              style={[
                {
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  backgroundColor: iconColorStyle,
                  justifyContent: 'center',
                  alignItems: 'center'
                }
              ]}
            >
              <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Ahorros */}
      {priceDisplay.savings && priceDisplay.savings > 0 && (
        <View style={[
          external.mt_10,
          external.p_10,
          {
            backgroundColor: '#E8F5E8',
            borderRadius: 8,
            borderLeftWidth: 4,
            borderLeftColor: '#4CAF50'
          }
        ]}>
          <Text style={[
            commonStyles.subtitleText,
            { color: '#2E7D32', fontWeight: 'bold' }
          ]}>
            💰 Ahorras {formatPrice(priceDisplay.savings)} con tu nivel de precios
          </Text>
        </View>
      )}

      {/* Comparación de Precios */}
      {showAllPrices && priceComparison.length > 1 && (
        <View style={[external.mt_15]}>
          <Text style={[
            commonStyles.titleText19,
            { color: textColorStyle, marginBottom: 10 }
          ]}>
            Niveles de Precio Disponibles
          </Text>
          
          {priceComparison.map((priceLevel, index) => (
            <View
              key={priceLevel.level}
              style={[
                external.fd_row,
                external.ai_center,
                external.js_space,
                external.p_10,
                external.mt_5,
                {
                  borderRadius: 8,
                  backgroundColor: priceLevel.isCurrent ? '#E3F2FD' : '#F5F5F5',
                  borderWidth: priceLevel.isCurrent ? 2 : 1,
                  borderColor: priceLevel.isCurrent ? iconColorStyle : '#E0E0E0'
                }
              ]}
            >
              <View style={[external.fd_row, external.ai_center]}>
                <View
                  style={[
                    {
                      width: 12,
                      height: 12,
                      borderRadius: 6,
                      backgroundColor: getPriceLevelColor(priceLevel.level),
                      marginRight: 10
                    }
                  ]}
                />
                <Text style={[
                  commonStyles.subtitleText,
                  { 
                    color: textColorStyle,
                    fontWeight: priceLevel.isCurrent ? 'bold' : 'normal'
                  }
                ]}>
                  {getPriceLevelIcon(priceLevel.level)} {priceLevel.label}
                </Text>
                {priceLevel.isCurrent && (
                  <Text style={[
                    { 
                      color: iconColorStyle,
                      fontSize: 12,
                      marginLeft: 8,
                      fontWeight: 'bold'
                    }
                  ]}>
                    (Tu Precio)
                  </Text>
                )}
              </View>
              
              <Text style={[
                commonStyles.titleText19,
                { 
                  color: textColorStyle,
                  fontWeight: priceLevel.isCurrent ? 'bold' : 'normal'
                }
              ]}>
                {formatPrice(priceLevel.price)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Precios por Cantidad */}
      {showBulkPricing && priceDisplay.bulkPricing && priceDisplay.bulkPricing.length > 0 && (
        <View style={[external.mt_15]}>
          <Text style={[
            commonStyles.titleText19,
            { color: textColorStyle, marginBottom: 10 }
          ]}>
            💰 Descuentos por Cantidad
          </Text>
          
          {priceDisplay.bulkPricing.map((bulk, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => handleQuantityChange(bulk.quantity)}
              style={[
                external.fd_row,
                external.ai_center,
                external.js_space,
                external.p_12,
                external.mt_5,
                {
                  borderRadius: 8,
                  backgroundColor: selectedQuantity >= bulk.quantity ? '#E8F5E8' : '#F9F9F9',
                  borderWidth: 1,
                  borderColor: selectedQuantity >= bulk.quantity ? '#4CAF50' : '#E0E0E0'
                }
              ]}
              activeOpacity={0.7}
            >
              <View>
                <Text style={[
                  commonStyles.subtitleText,
                  { 
                    color: textColorStyle,
                    fontWeight: selectedQuantity >= bulk.quantity ? 'bold' : 'normal'
                  }
                ]}>
                  {bulk.quantity}+ unidades
                </Text>
                <Text style={[
                  { 
                    color: '#4CAF50',
                    fontSize: 12,
                    fontWeight: 'bold'
                  }
                ]}>
                  {formatPrice(bulk.unitPrice)} c/u
                </Text>
              </View>
              
              <View style={[external.ai_end]}>
                <Text style={[
                  commonStyles.titleText19,
                  { color: textColorStyle }
                ]}>
                  {formatPrice(bulk.totalPrice)}
                </Text>
                {selectedQuantity >= bulk.quantity && (
                  <Text style={[
                    { 
                      color: '#4CAF50',
                      fontSize: 12,
                      fontWeight: 'bold'
                    }
                  ]}>
                    ✓ Aplicado
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Stock Information */}
      {product.stocks && product.stocks.length > 0 && (
        <View style={[external.mt_10]}>
          <Text style={[
            commonStyles.subtitleText,
            { 
              color: textColorStyle,
              fontSize: 12,
              opacity: 0.8
            }
          ]}>
            📦 Stock disponible: {product.stocks.reduce((total, stock) => total + stock.actual_qty, 0)} unidades
          </Text>
        </View>
      )}
    </View>
  );
}

// Componente simple solo para mostrar precio
export function SimplePriceDisplay({ product, quantity = 1 }: { product: Product; quantity?: number }) {
  const { textColorStyle, iconColorStyle } = useValues();
  const { calculatePriceDisplay, formatPrice } = useTfacturaPricing();
  
  const priceDisplay = calculatePriceDisplay(product, quantity);
  
  return (
    <View style={[external.fd_row, external.ai_center]}>
      <Text style={[
        commonStyles.titleText19,
        { 
          color: iconColorStyle,
          fontSize: 18,
          fontWeight: 'bold'
        }
      ]}>
        {formatPrice(priceDisplay.currentPrice)}
      </Text>
      
      {priceDisplay.originalPrice && priceDisplay.originalPrice !== priceDisplay.currentPrice && (
        <Text style={[
          commonStyles.subtitleText,
          {
            textDecorationLine: 'line-through',
            color: textColorStyle,
            opacity: 0.6,
            marginLeft: 8,
            fontSize: 14
          }
        ]}>
          {formatPrice(priceDisplay.originalPrice)}
        </Text>
      )}
      
      {priceDisplay.discount && (
        <Text style={[
          {
            color: '#4CAF50',
            fontSize: 12,
            fontWeight: 'bold',
            marginLeft: 8,
            backgroundColor: '#E8F5E8',
            paddingHorizontal: 4,
            paddingVertical: 1,
            borderRadius: 3
          }
        ]}>
          -{priceDisplay.discount}%
        </Text>
      )}
    </View>
  );
}