// src/components/productDetail/DiferidoModal.tsx

import { useValues } from '@src/context/valuesContext'
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'

interface DiferidoModalProps {
  visible: boolean
  onClose: () => void
  price: number
  productName: string
}

interface PaymentOption {
  months: number
  monthlyPayment: number
  totalAmount: number
}

export function DiferidoModal({
  visible,
  onClose,
  price,
  productName,
}: DiferidoModalProps) {
  const { textColorStyle, bgFullStyle, isDark } = useValues()

  // Función para calcular las cuotas basada en el patrón observado
  const calculatePayments = (basePrice: number): PaymentOption[] => {
    const options = [
      { months: 3, rate: 0.026 }, // 2.6% total
      { months: 6, rate: 0.046 }, // 4.6% total
      { months: 9, rate: 0.067 }, // 6.7% total
      { months: 12, rate: 0.088 }, // 8.8% total
      { months: 15, rate: 0.108 }, // 10.8% total
      { months: 18, rate: 0.129 }, // 12.9% total
      { months: 24, rate: 0.173 }, // 17.3% total
    ]

    return options.map(option => {
      const totalAmount = basePrice * (1 + option.rate)
      const monthlyPayment = totalAmount / option.months

      return {
        months: option.months,
        monthlyPayment: Math.round(monthlyPayment * 100) / 100,
        totalAmount: Math.round(totalAmount * 100) / 100,
      }
    })
  }

  const paymentOptions = calculatePayments(price)

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, { backgroundColor: bgFullStyle }]}>
          {/* Header */}
          <View
            style={[
              styles.header,
              {
                backgroundColor: bgFullStyle,
                borderBottomColor: isDark ? '#333' : '#E0E0E0',
              },
            ]}
          >
            <Text style={[styles.title, { color: textColorStyle }]}>
              Cálculo de Cuotas Diferido
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={[styles.closeText, { color: textColorStyle }]}>
                ✕
              </Text>
            </TouchableOpacity>
          </View>
          {/* Payment Table */}
          <ScrollView
            style={[styles.tableContainer, { backgroundColor: bgFullStyle }]}
          >
            <View
              style={[
                styles.tableHeaderRow,
                {
                  backgroundColor: isDark ? '#333' : '#E9ECEF',
                  borderBottomColor: isDark ? '#444' : '#DEE2E6',
                },
              ]}
            >
              <Text style={[styles.headerText, { color: textColorStyle }]}>
                Tiempo
              </Text>
              <Text style={[styles.headerText, { color: textColorStyle }]}>
                Cuota
              </Text>
              <Text style={[styles.headerText, { color: textColorStyle }]}>
                Total
              </Text>
            </View>

            {paymentOptions.map((option, index) => (
              <View
                key={index}
                style={[
                  styles.tableRowData,
                  {
                    backgroundColor:
                      index % 2 === 0 ? `${textColorStyle}05` : 'transparent',
                    borderBottomColor: isDark ? '#444' : '#E9ECEF',
                  },
                ]}
              >
                <Text style={[styles.cellText, { color: textColorStyle }]}>
                  {option.months} meses
                </Text>
                <Text style={[styles.cellText, { color: textColorStyle }]}>
                  ${option.monthlyPayment.toFixed(2)}
                </Text>
                <Text style={[styles.cellText, { color: textColorStyle }]}>
                  ${option.totalAmount.toFixed(2)}
                </Text>
              </View>
            ))}
          </ScrollView>

          {/* Footer */}
          <View
            style={[
              styles.footer,
              {
                backgroundColor: isDark ? bgFullStyle : '#F8F9FA',
                borderTopColor: isDark ? '#333' : '#E0E0E0',
              },
            ]}
          >
            <Text
              style={[styles.disclaimerText, { color: `${textColorStyle}80` }]}
            >
              *Los valores son cálculos aproximados. Para valores exactos por
              favor consulte con su banco.
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 0,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1196d4',
    flex: 1,
  },
  closeButton: {
    padding: 8,
    marginLeft: 10,
  },
  closeText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#666666',
  },
  tableContainer: {
    paddingHorizontal: 0,
    backgroundColor: '#FFFFFF',
  },
  table: {
    margin: 0,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#E9ECEF',
    borderBottomWidth: 2,
    borderBottomColor: '#DEE2E6',
    paddingVertical: 14,
    justifyContent: 'space-around',
  },
  tableRowData: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
    paddingVertical: 14,
    minHeight: 48,
    justifyContent: 'space-around',
  },
  timeColumn: {
    flex: 1,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  quotaColumn: {
    flex: 1,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  totalColumn: {
    flex: 1,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  headerText: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#495057',
    textAlign: 'center',
  },
  cellText: {
    fontSize: 14,
    color: '#212529',
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    backgroundColor: '#F8F9FA',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  disclaimerText: {
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 16,
    color: '#6C757D',
  },
})
