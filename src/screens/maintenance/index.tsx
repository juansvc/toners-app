
import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { HeadphoneIcon } from '@src/utils/icon';
import { useValues } from '@src/context/valuesContext';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

export const MaintenanceScreen = () => {
    const { linearColorStyle, viewRTLStyle, textRTLStyle, isDark } = useValues();
    const { t } = useTranslation();

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={isDark ? ['#1e1e1e', '#000000'] : ['#f0f4ff', '#ffffff']}
                style={styles.gradient}
            >
                <View style={styles.content}>
                    <View style={styles.iconContainer}>
                        <HeadphoneIcon width={120} height={120} color="#4D66FF" />
                        <View style={styles.iconBadge}>
                            <Text style={styles.badgeText}>2.0</Text>
                        </View>
                    </View>

                    <Text style={[styles.title, { color: isDark ? '#ffffff' : '#333333' }]}>
                        Próximamente
                    </Text>

                    <Text style={[styles.subtitle, { color: '#4D66FF' }]}>
                        Mantenimiento y Soporte
                    </Text>

                    <Text style={[styles.description, { color: isDark ? '#cccccc' : '#666666' }]}>
                        Estamos preparando un espacio dedicado para gestionar tus reparaciones, consultar el estado de tus dispositivos y recibir soporte técnico especializado.
                    </Text>

                    <View style={styles.statusContainer}>
                        <View style={styles.statusDot} />
                        <Text style={[styles.statusText, { color: isDark ? '#aaaaaa' : '#888888' }]}>
                            En desarrollo
                        </Text>
                    </View>
                </View>
            </LinearGradient>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        width: width * 0.85,
        alignItems: 'center',
        padding: 20,
        backgroundColor: 'rgba(255,255,255,0.5)',
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.8)',
        shadowColor: "#4D66FF",
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    iconContainer: {
        marginBottom: 30,
        position: 'relative',
        padding: 20,
        backgroundColor: 'rgba(77, 102, 255, 0.1)',
        borderRadius: 100,
    },
    iconBadge: {
        position: 'absolute',
        top: 0,
        right: 0,
        backgroundColor: '#FF4444',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#ffffff',
    },
    badgeText: {
        color: '#ffffff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 10,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 20,
        textAlign: 'center',
    },
    description: {
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 30,
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.05)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#4D66FF',
        marginRight: 8,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '500',
    }
});
