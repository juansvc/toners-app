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
} from '@src/commonComponents';
import { 
  paymentezService, 
  PaymentezCard, 
  PaymentezUser, 
  PaymentezOrder,
  PaymentezService
} from '@src/services/paymentez';
import { PAYMENTEZ_CONFIG } from '@src/config/paymentez.config';
import { Cross } from '@src/utils/icon';
import styles from './styles.css';

export function PaymentezTestScreen({ navigation }: any) {
  const { bgFullStyle, textColorStyle, linearColorStyle, isDark, t } = useValues();
  
  const [loading, setLoading] = useState(false);
  const [savedCards, setSavedCards] = useState<any[]>([]);
  const [selectedCardToken, setSelectedCardToken] = useState('');
  const [showCardModal, setShowCardModal] = useState(false);
  const [transactionResult, setTransactionResult] = useState<any>(null);
  
  // Datos de prueba con tus credenciales reales
  const [testData, setTestData] = useState({
    user: {
      id: 'toners_test_user_123',
      email: 'test@tonersstore.com',
    } as PaymentezUser,
    order: {
      amount: 25.99,
      description: 'Prueba Toners Store - Paymentez Real',
      dev_reference: `TONERS_${Date.now()}`,
      vat: 3.12, // 12% IVA
    } as PaymentezOrder,
    card: {
      number: '4242424242424242',
      holder_name: 'Test Toners User',
      expiry_month: 12,
      expiry_year: 2025,
      cvc: '123',
    } as PaymentezCard,
  });

  const colors: [string, string, ...string[]] = isDark
    ? ['#3D3F45', '#45474B', '#2A2C32']
    : [appColors.screenBg, appColors.screenBg];

  // Test de conectividad REAL con múltiples variantes
  const testConnection = async () => {
    try {
      setLoading(true);
      console.log('🔵 Testing real Paymentez connection...');
      
      const isConnected = await paymentezService.testConnection();
      
      Alert.alert(
        isConnected ? '✅ Conexión Exitosa' : '❌ Conexión Fallida',
        isConnected 
          ? `Conectado a Paymentez Staging\nCredenciales: ${PAYMENTEZ_CONFIG.CURRENT.CLIENT_APP_CODE}`
          : 'No se pudo conectar con Paymentez. Mira los logs para ver las 4 variantes de hash intentadas.'
      );
    } catch (error) {
      console.error('🔴 Connection test error:', error);
      
      // Mostrar las variantes en el alert para debugging
      Alert.alert(
        '❌ Error de Conexión', 
        `${error.message}\n\nRevisa los logs para ver las 4 variantes de hash generadas. Podemos probar manualmente con cada una.`
      );
    } finally {
      setLoading(false);
    }
  };

  // Test 1: Agregar tarjeta REAL
  const testAddCard = async () => {
    try {
      setLoading(true);
      setTransactionResult(null);
      console.log('🔵 Testing real card tokenization...');

      // Validar tarjeta localmente primero
      const validation = PaymentezService.validateCard(testData.card);
      if (!validation.isValid) {
        Alert.alert('❌ Error de Validación', validation.errors.join('\n'));
        return;
      }

      // Llamada REAL a la API de Paymentez
      const result = await paymentezService.addCard(testData.user, testData.card);
      setTransactionResult(result);
      
      console.log('🟢 Add card result:', result);

      if (result.card?.status === 'valid' || result.card?.status === 'pending') {
        Alert.alert('✅ Tarjeta Agregada', 
          `Token: ${result.card.token}\nEstado: ${result.card.status}\nMensaje: ${result.card.message}`
        );
      } else {
        Alert.alert('⚠️ Resultado', 
          `Estado: ${result.card?.status}\nMensaje: ${result.card?.message || 'Sin mensaje'}`
        );
      }

    } catch (error) {
      console.error('🔴 Add card error:', error);
      Alert.alert('❌ Error', `No se pudo agregar la tarjeta:\n${error.message}`);
      setTransactionResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  // Test 2: Pago directo REAL
  const testDirectPayment = async () => {
    try {
      setLoading(true);
      setTransactionResult(null);
      console.log('🔵 Testing real payment processing...');

      const paymentOrder = {
        ...testData.order,
        dev_reference: `DIRECT_${Date.now()}`,
      };

      // Llamada REAL a la API de Paymentez
      const result = await paymentezService.processPayment(
        testData.user, 
        paymentOrder, 
        testData.card
      );
      setTransactionResult(result);
      
      console.log('🟢 Payment result:', result);

      if (result.transaction) {
        const { status, message, id, authorization_code } = result.transaction;
        
        if (status === 'success') {
          Alert.alert('✅ Pago Exitoso', 
            `ID: ${id}\nCódigo: ${authorization_code}\nMonto: $${result.transaction.amount}`
          );
        } else {
          Alert.alert('⚠️ Estado del Pago', 
            `Estado: ${status}\nID: ${id}\nMensaje: ${message}`
          );
        }
      } else {
        Alert.alert('❌ Error', 'No se recibió respuesta de transacción');
      }

    } catch (error) {
      console.error('🔴 Payment error:', error);
      Alert.alert('❌ Pago Fallido', error.message);
      setTransactionResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  // Test 3: Cargar tarjetas guardadas REAL
  const testLoadCards = async () => {
    try {
      setLoading(true);
      console.log('🔵 Loading real saved cards...');
      
      const cards = await paymentezService.getUserCards(testData.user.id);
      setSavedCards(cards);
      
      console.log('🟢 Loaded cards:', cards);
      
      Alert.alert('📋 Tarjetas Cargadas', 
        cards.length > 0 
          ? `Se encontraron ${cards.length} tarjetas guardadas`
          : 'No se encontraron tarjetas guardadas'
      );
    } catch (error) {
      console.error('🔴 Load cards error:', error);
      Alert.alert('❌ Error', `No se pudieron cargar las tarjetas:\n${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Test 4: Pago con token REAL
  const testTokenPayment = async () => {
    if (!selectedCardToken) {
      Alert.alert('❌ Error', 'Selecciona una tarjeta guardada primero');
      return;
    }

    try {
      setLoading(true);
      console.log('🔵 Testing token payment...');

      const tokenOrder = {
        ...testData.order,
        dev_reference: `TOKEN_${Date.now()}`,
      };

      const result = await paymentezService.payWithToken(
        testData.user,
        tokenOrder,
        selectedCardToken
      );
      
      console.log('🟢 Token payment result:', result);
      
      if (result.transaction?.status === 'success') {
        Alert.alert('✅ Pago con Token Exitoso', 
          `ID: ${result.transaction.id}\nMonto: $${result.transaction.amount}`
        );
      } else {
        Alert.alert('⚠️ Resultado', 
          `Estado: ${result.transaction?.status}\nMensaje: ${result.transaction?.message}`
        );
      }

    } catch (error) {
      console.error('🔴 Token payment error:', error);
      Alert.alert('❌ Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Modal para configurar tarjeta
  const renderCardModal = () => (
    <CommonModal
      isVisible={showCardModal}
      closeModal={() => setShowCardModal(false)}
      title="⚙️ Configurar Tarjeta de Prueba"
    >
      <View>
        <TextInputs
          title="Número de Tarjeta"
          value={testData.card.number}
          onChangeText={(text) => setTestData({
            ...testData, 
            card: { ...testData.card, number: text.replace(/\s/g, '') }
          })}
          placeholder="4242424242424242"
          keyboardType="numeric"
        />
        
        <View style={external.mt_10}>
          <TextInputs
            title="Titular"
            value={testData.card.holder_name}
            onChangeText={(text) => setTestData({
              ...testData, 
              card: { ...testData.card, holder_name: text }
            })}
            placeholder="Test User"
          />
        </View>

        <View style={[external.fd_row, external.js_space, external.mt_10]}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <TextInputs
              title="Mes"
              value={testData.card.expiry_month.toString()}
              onChangeText={(text) => setTestData({
                ...testData, 
                card: { ...testData.card, expiry_month: parseInt(text) || 12 }
              })}
              placeholder="12"
              keyboardType="numeric"
            />
          </View>
          
          <View style={{ flex: 1, marginLeft: 10 }}>
            <TextInputs
              title="Año"
              value={testData.card.expiry_year.toString()}
              onChangeText={(text) => setTestData({
                ...testData, 
                card: { ...testData.card, expiry_year: parseInt(text) || 2025 }
              })}
              placeholder="2025"
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={external.mt_10}>
          <TextInputs
            title="CVC"
            value={testData.card.cvc}
            onChangeText={(text) => setTestData({
              ...testData, 
              card: { ...testData.card, cvc: text }
            })}
            placeholder="123"
            keyboardType="numeric"
            maxLength={4}
            secureTextEntry
          />
        </View>

        <View style={[external.fd_row, external.js_space, external.mt_20]}>
          <View style={{ width: 150 }}>
            <NavigationButton
              backgroundColor={appColors.screenBg}
              title="Cancelar"
              borderWidth={0.3}
              onPress={() => setShowCardModal(false)}
            />
          </View>
          <View style={{ width: 150 }}>
            <NavigationButton
              backgroundColor="#1196d4"
              title="Guardar"
              color={appColors.screenBg}
              onPress={() => setShowCardModal(false)}
            />
          </View>
        </View>
      </View>
    </CommonModal>
  );

  return (
    <View style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}>
      <View style={[external.mh_20]}>
        <HeaderContainer
          value="🧪 Paymentez - Pruebas Reales"
          onPress={() => navigation.goBack()}
        />
        
        <ScrollView showsVerticalScrollIndicator={false} style={external.mt_10}>
          
          {/* Configuración de Credenciales */}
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
                🔧 Configuración Real
              </Text>
              <SolidLine />
              
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                Entorno: {PAYMENTEZ_CONFIG.CURRENT.ENV_MODE.toUpperCase()}
              </Text>
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                Cliente: {PAYMENTEZ_CONFIG.CURRENT.CLIENT_APP_CODE}
              </Text>
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                Usuario: {testData.user.email}
              </Text>
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                Monto: ${testData.order.amount}
              </Text>
              <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
                Tarjeta: {PaymentezService.formatCardNumber(testData.card.number)}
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

          {/* Tests de la API Real */}
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={colors}
            style={[styles.sectionContainer, external.mt_15]}
          >
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={linearColorStyle}
              style={styles.sectionContent}
            >
              <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
                🧪 Tests de API Real
              </Text>
              <SolidLine />
              
              <View style={external.mt_10}>
                <NavigationButton
                  backgroundColor="#1196d4"
                  title="🔗 Test Conexión"
                  color={appColors.screenBg}
                  onPress={testConnection}
                  disabled={loading}
                />
              </View>
              
              <View style={external.mt_10}>
                <NavigationButton
                  backgroundColor="#4CAF50"
                  title="💳 Agregar Tarjeta (Tokenizar)"
                  color={appColors.screenBg}
                  onPress={testAddCard}
                  disabled={loading}
                />
              </View>
              
              <View style={external.mt_10}>
                <NavigationButton
                  backgroundColor="#d50880"
                  title="💰 Pago Directo"
                  color={appColors.screenBg}
                  onPress={testDirectPayment}
                  disabled={loading}
                />
              </View>

              <View style={external.mt_10}>
                <NavigationButton
                  backgroundColor="#FF9800"
                  title="📋 Cargar Tarjetas Guardadas"
                  color={appColors.screenBg}
                  onPress={testLoadCards}
                  disabled={loading}
                />
              </View>

              {savedCards.length > 0 && (
                <View style={external.mt_10}>
                  <NavigationButton
                    backgroundColor="#9C27B0"
                    title="🎯 Pago con Token"
                    color={appColors.screenBg}
                    onPress={testTokenPayment}
                    disabled={loading || !selectedCardToken}
                  />
                </View>
              )}
            </LinearGradient>
          </LinearGradient>

          {/* Tarjetas Guardadas */}
          {savedCards.length > 0 && (
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={colors}
              style={[styles.sectionContainer, external.mt_15]}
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
                
                {savedCards.map((card, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => setSelectedCardToken(card.token)}
                    style={[
                      styles.cardContainer,
                      selectedCardToken === card.token && styles.cardSelected,
                      external.mt_10,
                    ]}
                  >
                    <Text style={[styles.cardText, { color: textColorStyle }]}>
                      {card.type?.toUpperCase()} •••• {card.number}
                    </Text>
                    <Text style={[styles.cardToken, { color: textColorStyle }]}>
                      Token: {card.token?.substring(0, 20)}...
                    </Text>
                  </TouchableOpacity>
                ))}
              </LinearGradient>
            </LinearGradient>
          )}

          {/* Resultado de última transacción */}
          {transactionResult && (
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={colors}
              style={[styles.sectionContainer, external.mt_15]}
            >
              <LinearGradient
                start={{ x: 0.0, y: 0.0 }}
                end={{ x: 0.0, y: 1.0 }}
                colors={linearColorStyle}
                style={styles.sectionContent}
              >
                <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
                  📊 Último Resultado
                </Text>
                <SolidLine />
                
                <ScrollView style={{ maxHeight: 200 }}>
                  <Text style={[styles.resultText, { color: textColorStyle }]}>
                    {JSON.stringify(transactionResult, null, 2)}
                  </Text>
                </ScrollView>
              </LinearGradient>
            </LinearGradient>
          )}

          {/* Loading Indicator */}
          {loading && (
            <View style={[external.ai_center, external.pv_20]}>
              <ActivityIndicator size="large" color="#1196d4" />
              <Text style={[commonStyles.subtitleText, { color: textColorStyle, marginTop: 10 }]}>
                Conectando con Paymentez...
              </Text>
            </View>
          )}

          <View style={{ height: 50 }} />
        </ScrollView>

        {renderCardModal()}
      </View>
    </View>
  );
}