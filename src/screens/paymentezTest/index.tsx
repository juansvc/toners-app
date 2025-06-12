// src/screens/paymentezTest/index.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { commonStyles } from '@src/style/commonStyle.css';
import { external } from '@src/style/external.css';
import { useValues } from '@App';
import { fontSizes, windowHeight } from '@src/themes/appConstant';
import appColors from '@src/themes/appColors';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  HeaderContainer, 
  NavigationButton, 
  SolidLine, 
  TextInputs,
  CommonModal,
  CheckBox,
} from '@src/commonComponents';
import { paymentezService, CardData, UserData, OrderData, PaymentezService } from '@src/services/paymentez';
import { PAYMENTEZ_CONFIG } from '@src/config/paymentez.config';
import { Cross } from '@src/utils/icon';
import styles from './styles.css';

interface TestPaymentData {
  user: UserData;
  order: OrderData;
  card: CardData;
}

export function PaymentezTestScreen({ navigation }: any) {
  const { bgFullStyle, textColorStyle, linearColorStyle, isDark, t, textRTLStyle, viewRTLStyle } = useValues();
  
  const [loading, setLoading] = useState(false);
  const [savedCards, setSavedCards] = useState<any[]>([]);
  const [selectedCardToken, setSelectedCardToken] = useState('');
  const [showCardModal, setShowCardModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [transactionResult, setTransactionResult] = useState<any>(null);
  
  // Datos de prueba predefinidos usando las tarjetas de testing de MidoExpo
  const [testData, setTestData] = useState<TestPaymentData>({
    user: {
      id: 'toners_test_user_123',
      email: 'test@tonersstore.com',
      phone: '+593987654321',
      fiscal_number: '1234567890',
    },
    order: {
      amount: 25.99,
      description: 'Prueba Toners Store - Paymentez Integration',
      dev_reference: `TONERS_${Date.now()}`,
      vat: 3.12, // 12% IVA
      currency: 'USD',
      country: 'ECU',
    },
    card: PAYMENTEZ_CONFIG.TEST_CARDS.VISA_SUCCESS,
  });

  const colors: [string, string, ...string[]] = isDark
    ? ['#3D3F45', '#45474B', '#2A2C32']
    : [appColors.screenBg, appColors.screenBg];

  // Test 1: Agregar tarjeta (tokenización)
  const testAddCard = async () => {
    try {
      setLoading(true);
      setTransactionResult(null);

      const validation = PaymentezService.validateCard(testData.card);
      if (!validation.isValid) {
        Alert.alert('❌ Error de Validación', validation.errors.join('\n'));
        return;
      }

      const result = await paymentezService.addCard(testData.user, testData.card);
      setTransactionResult(result);
      
      if (result.card.status === 'valid') {
        Alert.alert('✅ Tarjeta Agregada', 
          `Token generado: ${result.card.token.substring(0, 20)}...\nTipo: ${result.card.type.toUpperCase()}`
        );
      } else if (result.card.status === 'review') {
        Alert.alert('⏳ Tarjeta en Revisión', 
          `Token: ${result.card.token}\nTransacción: ${result.card.transaction_reference}`
        );
      } else {
        Alert.alert('❌ Error', `Estado: ${result.card.status}\n${result.card.message || 'Error desconocido'}`);
      }

    } catch (error) {
      console.error('Add card error:', error);
      Alert.alert('❌ Error', `No se pudo agregar la tarjeta:\n${error.message}`);
      setTransactionResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  // Test 2: Pago directo con tarjeta
  const testDirectPayment = async () => {
    try {
      setLoading(true);
      setTransactionResult(null);

      const paymentData = {
        user: testData.user,
        order: { ...testData.order, dev_reference: `DIRECT_${Date.now()}` },
        card: testData.card,
      };

      const result = await paymentezService.processPayment(paymentData);
      setTransactionResult(result);
      
      const statusMessage = PaymentezService.getTransactionStatusMessage(
        result.transaction.status, 
        result.transaction.status_detail
      );
      
      if (result.transaction.status === 'success') {
        Alert.alert('✅ Pago Exitoso', 
          `${statusMessage}\nID: ${result.transaction.id}\nMonto: $${result.transaction.amount}`
        );
      } else {
        Alert.alert('⏳ Estado del Pago', statusMessage);
      }

    } catch (error) {
      console.error('Direct payment error:', error);
      Alert.alert('❌ Pago Fallido', error.message);
      setTransactionResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  // Cargar tarjetas guardadas
  const loadSavedCards = async () => {
    try {
      setLoading(true);
      const cards = await paymentezService.getUserCards(testData.user.id);
      setSavedCards(cards);
      
      Alert.alert('📋 Tarjetas Cargadas', 
        cards.length > 0 
          ? `Se encontraron ${cards.length} tarjetas guardadas`
          : 'No se encontraron tarjetas guardadas'
      );
    } catch (error) {
      Alert.alert('❌ Error', `No se pudieron cargar las tarjetas:\n${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Test de conectividad
  const testConnection = async () => {
    try {
      setLoading(true);
      const isConnected = await paymentezService.testConnection();
      
      Alert.alert(
        isConnected ? '✅ Conexión Exitosa' : '❌ Conexión Fallida',
        isConnected 
          ? 'La conexión con Paymentez funciona correctamente'
          : 'No se pudo conectar con Paymentez. Verificar credenciales.'
      );
    } catch (error) {
      Alert.alert('❌ Error de Conexión', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Renderizar tarjeta guardada
  const renderSavedCard = (card: any, index: number) => (
    <TouchableOpacity
      key={index}
      onPress={() => setSelectedCardToken(card.token)}
      style={[
        styles.cardContainer,
        selectedCardToken === card.token && styles.cardSelected
      ]}
    >
      <LinearGradient
        start={{ x: 0.0, y: 0.0 }}
        end={{ x: 1.0, y: 1.0 }}
        colors={selectedCardToken === card.token ? ['#1196d4', '#0e7bb0'] : linearColorStyle}
        style={styles.cardGradient}
      >
        <Text style={styles.cardType}>{card.type.toUpperCase()}</Text>
        <Text style={styles.cardNumber}>**** **** **** {card.number}</Text>
        <Text style={styles.cardStatus}>Estado: {card.status}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  // Modal para mostrar configuración de tarjeta
  const CardConfigModal = () => (
    <CommonModal
      isVisible={showCardModal}
      value={
        <View>
          <View style={[external.fd_row, external.ai_center, external.js_space]}>
            <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
              🔧 Configurar Tarjeta de Prueba
            </Text>
            <TouchableOpacity onPress={() => setShowCardModal(false)}>
              <Cross />
            </TouchableOpacity>
          </View>
          <SolidLine />
          
          <TextInputs
            title="Número de Tarjeta"
            placeHolder="4242424242424242"
            value={testData.card.number}
            onChangeText={(text) => setTestData({
              ...testData, 
              card: { ...testData.card, number: text.replace(/\s/g, '') }
            })}
          />
          
          <TextInputs
            title="Nombre del Titular"
            placeHolder="Test User"
            value={testData.card.holder_name}
            onChangeText={(text) => setTestData({
              ...testData, 
              card: { ...testData.card, holder_name: text }
            })}
          />
          
          <View style={[external.fd_row, external.ai_center]}>
            <View style={{ width: '45%', marginHorizontal: 10 }}>
              <TextInputs
                title="Mes"
                placeHolder="12"
                value={testData.card.expiry_month.toString()}
                onChangeText={(text) => setTestData({
                  ...testData, 
                  card: { ...testData.card, expiry_month: parseInt(text) || 12 }
                })}
              />
            </View>
            <View style={{ width: '45%', marginHorizontal: 10 }}>
              <TextInputs
                title="Año"
                placeHolder="2025"
                value={testData.card.expiry_year.toString()}
                onChangeText={(text) => setTestData({
                  ...testData, 
                  card: { ...testData.card, expiry_year: parseInt(text) || 2025 }
                })}
              />
            </View>
          </View>

          <View style={[external.fd_row, external.ai_center, external.js_space, external.mt_30]}>
            <View style={{ width: 170 }}>
              <NavigationButton
                backgroundColor={appColors.screenBg}
                title="Cancelar"
                // color={appColors.titleText}
                borderWidth={0.3}
                onPress={() => setShowCardModal(false)}
              />
            </View>
            <View style={{ width: windowHeight(142) }}>
              <NavigationButton
                backgroundColor="#1196d4"
                title="Guardar"
                color={appColors.screenBg}
                onPress={() => setShowCardModal(false)}
              />
            </View>
          </View>
        </View>
      }
    />
  );

  return (
    <View style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}>
      <View style={[external.mh_20]}>
        <HeaderContainer
          value="🧪 Paymentez Testing"
          onPress={() => navigation.goBack()}
        />
        
        <ScrollView showsVerticalScrollIndicator={false} style={external.mt_10}>
          
          {/* Configuración de Prueba */}
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={colors}
            style={styles.sectionContainer}
          >
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={linearColorStyle}
              style={styles.sectionContent}
            >
              <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
                ⚙️ Configuración
              </Text>
              <SolidLine />
              
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                Usuario: {testData.user.email}
              </Text>
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                Monto: ${testData.order.amount}
              </Text>
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                Tarjeta: {testData.card.number.replace(/(\d{4})/g, '$1 ').trim()}
              </Text>
              
              <View style={external.mt_15}>
                <NavigationButton
                  backgroundColor="#d50880"
                  title="⚙️ Configurar Tarjeta"
                  color={appColors.screenBg}
                  onPress={() => setShowCardModal(true)}
                />
              </View>
            </LinearGradient>
          </LinearGradient>

          {/* Tests de Paymentez */}
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={colors}
            style={styles.sectionContainer}
          >
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={linearColorStyle}
              style={styles.sectionContent}
            >
              <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
                🧪 Tests de Integración
              </Text>
              <SolidLine />
              
              <View style={external.mt_10}>
                <NavigationButton
                  backgroundColor="#1196d4"
                  title="🔗 Test Conexión"
                  color={appColors.screenBg}
                  onPress={testConnection}
                />
              </View>
              
              <View style={external.mt_10}>
                <NavigationButton
                  backgroundColor="#1196d4"
                  title="💳 Agregar Tarjeta"
                  color={appColors.screenBg}
                  onPress={testAddCard}
                />
              </View>
              
              <View style={external.mt_10}>
                <NavigationButton
                  backgroundColor="#d50880"
                  title="💰 Pago Directo"
                  color={appColors.screenBg}
                  onPress={testDirectPayment}
                />
              </View>
              
              <View style={external.mt_10}>
                <NavigationButton
                  backgroundColor="#fbe912"
                  title="📋 Cargar Tarjetas"
                  color="#000"
                  onPress={loadSavedCards}
                />
              </View>
            </LinearGradient>
          </LinearGradient>

          {/* Tarjetas Guardadas */}
          {savedCards.length > 0 && (
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={colors}
              style={styles.sectionContainer}
            >
              <LinearGradient
                start={{ x: 0.0, y: 0.0 }}
                end={{ x: 0.0, y: 1.0 }}
                colors={linearColorStyle}
                style={styles.sectionContent}
              >
                <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
                  💳 Tarjetas Guardadas ({savedCards.length})
                </Text>
                <SolidLine />
                
                {savedCards.map((card, index) => renderSavedCard(card, index))}
                
                {selectedCardToken && (
                  <View style={external.mt_15}>
                    <NavigationButton
                      backgroundColor="#34C759"
                      title="💰 Pagar con Tarjeta Seleccionada"
                      color={appColors.screenBg}
                      onPress={async () => {
                        try {
                          setLoading(true);
                          const result = await paymentezService.processPaymentWithToken(
                            testData.user,
                            { ...testData.order, dev_reference: `TOKEN_${Date.now()}` },
                            selectedCardToken
                          );
                          setTransactionResult(result);
                          Alert.alert('✅ Pago con Token', 
                            `Transacción: ${result.transaction.id}\nEstado: ${result.transaction.status}`
                          );
                        } catch (error: unknown) {
                          Alert.alert('❌ Error', error instanceof Error ? error.message : String(error));
                        } finally {
                          setLoading(false);
                        }
                      }}
                    />
                  </View>
                )}
              </LinearGradient>
            </LinearGradient>
          )}

          {/* Información de Testing */}
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={colors}
            style={styles.sectionContainer}
          >
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={linearColorStyle}
              style={styles.sectionContent}
            >
              <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
                ℹ️ Tarjetas de Prueba
              </Text>
              <SolidLine />
              
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                • Visa Éxito: 4242424242424242
              </Text>
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                • Mastercard: 5555555555554444
              </Text>
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                • Visa Debit: 4000056655665556
              </Text>
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                • CVC: 123 | Mes: 12 | Año: 2025+
              </Text>
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                • Monto recomendado: $25.99
              </Text>
            </LinearGradient>
          </LinearGradient>

          {/* Último Resultado */}
          {transactionResult && (
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={colors}
              style={[styles.sectionContainer, external.mb_30]}
            >
              <LinearGradient
                start={{ x: 0.0, y: 0.0 }}
                end={{ x: 0.0, y: 1.0 }}
                colors={linearColorStyle}
                style={styles.sectionContent}
              >
                <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
                  📋 Último Resultado
                </Text>
                <SolidLine />
                
                <View style={styles.resultContainer}>
                  <Text style={[commonStyles.subtitleText, { color: textColorStyle, fontSize: 12 }]}>
                    {JSON.stringify(transactionResult, null, 2)}
                  </Text>
                </View>
              </LinearGradient>
            </LinearGradient>
          )}
        </ScrollView>
      </View>

      {/* Loading Overlay */}
      {loading && (
        <View style={styles.loadingOverlay}>
          <LinearGradient
            colors={['rgba(17, 150, 212, 0.9)', 'rgba(14, 123, 176, 0.9)']}
            style={styles.loadingContainer}
          >
            <ActivityIndicator size="large" color="#fff" />
            <Text style={styles.loadingText}>Procesando con Paymentez...</Text>
          </LinearGradient>
        </View>
      )}

      <CardConfigModal />
    </View>
  );
}