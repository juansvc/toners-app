import React, { useRef, useState } from 'react';
import { Modal, StyleSheet, View, ActivityIndicator, TouchableOpacity, Text, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { PAYMENTEZ_CONFIG } from '@src/config/paymentez.config';

interface PaymentezCheckoutModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (transaction: any) => void;
  onError: (error: any) => void;
  reference: string;
  userEmail: string; // Used for pre-filling if supported, or just context
}

export const PaymentezCheckoutModal = ({
  visible,
  onClose,
  onSuccess,
  onError,
  reference
}: PaymentezCheckoutModalProps) => {
  const [loading, setLoading] = useState(true);

  // Configuración
  const config = PAYMENTEZ_CONFIG.CURRENT;
  const envMode = config.ENV_MODE; // 'stg' or 'prod'
  // NOTE: Paymentez Checkout JS expects 'stg', 'prod', or 'local'.

  const generateHtml = () => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <script src="https://code.jquery.com/jquery-3.5.0.min.js"></script>
        <script src="https://cdn.paymentez.com/ccapi/sdk/payment_checkout_3.0.0.min.js"></script>
        <style>
          body {
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
            background-color: #f5f5f5;
            font-family: Arial, sans-serif;
          }
          .loader {
            border: 5px solid #f3f3f3;
            border-top: 5px solid #3498db;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        </style>
      </head>
      <body>
        <div id="loader" class="loader"></div>
        <div id="response" style="display:none;"></div>
        
        <script>
          // Inform App that we are ready
          function sendToApp(type, data) {
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify({ type, data }));
            }
          }

          try {
            let paymentCheckout = new PaymentCheckout.modal({
              env_mode: "${envMode}", 
              onOpen: function () {
                console.log("modal open");
                document.getElementById('loader').style.display = 'none';
              },
              onClose: function () {
                console.log("modal closed");
                sendToApp('CLOSED', null);
              },
              onResponse: function (response) {
                console.log("modal response", response);
                document.getElementById("response").innerHTML = JSON.stringify(response);
                
                if (response.transaction && response.transaction.status === 'success') {
                   sendToApp('SUCCESS', response.transaction);
                } else if (response.error) {
                   sendToApp('ERROR', response.error);
                } else {
                   sendToApp('ERROR', { description: 'Unknown response', response });
                }
              }
            });

            // Auto-open
            // We wrap in timeout to ensure SDK is loaded and DOM is ready
            setTimeout(function() {
              paymentCheckout.open({
                reference: '${reference}'
              });
            }, 500);

          } catch (e) {
            sendToApp('ERROR', { description: e.message });
          }
        </script>
      </body>
      </html>
    `;
  };

  const handleMessage = (event: any) => {
    try {
      const { type, data } = JSON.parse(event.nativeEvent.data);
      console.log('WebView Message:', type, data);

      switch (type) {
        case 'SUCCESS':
          onSuccess(data);
          onClose(); // Automatically close on success
          break;
        case 'ERROR':
          // Optionally extract clean message
          onError(data);
          onClose();
          break;
        case 'CLOSED':
          // User closed the modal manually inside the webview (if there is a close button provided by Paymentez)
          onClose();
          break;
      }
    } catch (e) {
      console.error('Error parsing WebView message:', e);
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.webviewContainer}>

          <WebView
            originWhitelist={['*']}
            source={{ html: generateHtml() }}
            onMessage={handleMessage}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            renderLoading={() => <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  webviewContainer: {
    width: '100%',
    height: '95%',
    backgroundColor: 'white',
    marginTop: 'auto',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  closeText: {
    color: 'red',
    fontWeight: 'bold',
  },
  loader: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
  }
});
