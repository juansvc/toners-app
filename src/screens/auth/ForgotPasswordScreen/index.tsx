
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { styles } from './styles';
import { useTfacturaApi } from '@src/services/api';
import { loginUser } from '@src/services/authService';
import { BackLeft, EyesShow, EyesHide } from '@src/utils/icon'; // Import icons

const ForgotPasswordScreen = () => {
    const navigation = useNavigation();
    const { lostPassword, changePassword } = useTfacturaApi();

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // Step 1: User Identifier
    const [user, setUser] = useState('');

    // Step 2: Passwords
    const [tempPass, setTempPass] = useState('');
    const [newPass, setNewPass] = useState('');
    const [confirmPass, setConfirmPass] = useState('');

    // Field visibility
    // Field visibility
    const [showTemp, setShowTemp] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const handleLostPassword = async () => {
        if (!user.trim()) {
            Alert.alert('Error', 'Por favor ingresa tu cédula o correo.');
            return;
        }

        setLoading(true);
        try {
            await lostPassword(user);
            Alert.alert('Correo enviado', 'Te hemos enviado una contraseña temporal a tu correo. Por favor revísalo e ingrésala en la siguiente pantalla.');
            setStep(2);
        } catch (error: any) {
            console.error(error);
            Alert.alert('Error', error.message || 'No se pudo enviar el correo de recuperación.');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePassword = async () => {
        if (!tempPass || !newPass || !confirmPass) {
            Alert.alert('Error', 'Todos los campos son obligatorios.');
            return;
        }
        if (newPass !== confirmPass) {
            Alert.alert('Error', 'Las nuevas contraseñas no coinciden.');
            return;
        }

        setLoading(true);
        try {
            // 1. Iniciar sesión con la contraseña temporal para obtener token
            const token = await loginUser(user, tempPass);

            // 2. Usar el token para cambiar la contraseña
            await changePassword(tempPass, newPass, token);

            Alert.alert('¡Éxito!', 'Tu contraseña ha sido actualizada correctamente. Inicia sesión con tu nueva contraseña.', [
                {
                    text: 'Ir a Inicio',
                    onPress: () => {
                        // Reset navigation stack to OnboardingTwo (Login/Register selection)
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'OnboardingTwo' as never }],
                        });
                    }
                }
            ]);
        } catch (error: any) {
            console.error(error);
            Alert.alert('Error', 'No se pudo actualizar la contraseña. Verifica que la contraseña temporal sea correcta.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={{
                    position: 'absolute',
                    top: 50,
                    left: 20,
                    zIndex: 10,
                    padding: 10,
                }}
            >
                <BackLeft />
            </TouchableOpacity>

            <Text style={styles.title}>
                {step === 1 ? 'Recuperar Contraseña' : 'Actualizar Contraseña'}
            </Text>

            {step === 1 ? (
                <>
                    <Text style={styles.subtitle}>
                        Ingresa tu número de cédula o correo electrónico para recibir una contraseña temporal.
                    </Text>

                    <TextInput
                        style={[styles.input, { color: '#000000' }]} // Force black text
                        placeholder="Cédula o Correo"
                        value={user}
                        onChangeText={setUser}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        placeholderTextColor="#888"
                    />

                    {loading ? (
                        <ActivityIndicator style={styles.loader} size="large" color="#0000ff" />
                    ) : (
                        <TouchableOpacity style={styles.button} onPress={handleLostPassword}>
                            <Text style={styles.buttonText}>Enviar Correo</Text>
                        </TouchableOpacity>
                    )}
                </>
            ) : (
                <>
                    <Text style={styles.subtitle}>
                        Ingresa la contraseña temporal que recibiste y crea una nueva contraseña.
                    </Text>

                    {/* Temp Password */}
                    <View style={styles.passwordContainer}>
                        <TextInput
                            style={[styles.passwordInput, { color: '#000000' }]} // Force black text
                            placeholder="Contraseña Temporal"
                            value={tempPass}
                            onChangeText={setTempPass}
                            secureTextEntry={!showTemp}
                            placeholderTextColor="#888"
                        />
                        <TouchableOpacity onPress={() => setShowTemp(!showTemp)} style={styles.eyeIcon}>
                            {showTemp ? <EyesShow /> : <EyesHide />}
                        </TouchableOpacity>
                    </View>

                    {/* New Password */}
                    <View style={styles.passwordContainer}>
                        <TextInput
                            style={[styles.passwordInput, { color: '#000000' }]} // Force black text
                            placeholder="Nueva Contraseña"
                            value={newPass}
                            onChangeText={setNewPass}
                            secureTextEntry={!showNew}
                            placeholderTextColor="#888"
                        />
                        <TouchableOpacity onPress={() => setShowNew(!showNew)} style={styles.eyeIcon}>
                            {showNew ? <EyesShow /> : <EyesHide />}
                        </TouchableOpacity>
                    </View>

                    {/* Confirm Password */}
                    <View style={styles.passwordContainer}>
                        <TextInput
                            style={[styles.passwordInput, { color: '#000000' }]} // Force black text
                            placeholder="Confirmar Nueva Contraseña"
                            value={confirmPass}
                            onChangeText={setConfirmPass}
                            secureTextEntry={!showConfirm}
                            placeholderTextColor="#888"
                        />
                        <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeIcon}>
                            {showConfirm ? <EyesShow /> : <EyesHide />}
                        </TouchableOpacity>
                    </View>

                    {loading ? (
                        <ActivityIndicator style={styles.loader} size="large" color="#0000ff" />
                    ) : (
                        <TouchableOpacity style={styles.button} onPress={handleUpdatePassword}>
                            <Text style={styles.buttonText}>Actualizar Contraseña</Text>
                        </TouchableOpacity>
                    )}
                </>
            )}
        </View>
    );
};

export default ForgotPasswordScreen;
