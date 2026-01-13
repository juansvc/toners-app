
import { StyleSheet } from 'react-native';
import appColors from '@src/themes/appColors';

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 30,
        backgroundColor: appColors.background,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: appColors.titleText || appColors.textPrimary,
        textAlign: 'center',
        marginBottom: 20,
    },
    subtitle: {
        fontSize: 14,
        color: appColors.textSecondary,
        textAlign: 'center',
        marginBottom: 30,
    },
    input: {
        height: 50,
        backgroundColor: appColors.backgroundSecondary || '#F5F5F5',
        borderRadius: 8,
        paddingHorizontal: 15,
        fontSize: 16,
        color: appColors.titleText || appColors.textPrimary,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: appColors.solideLine || '#DDD',
    },
    button: {
        backgroundColor: appColors.primary,
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 15,
        elevation: 2,
    },
    buttonText: {
        color: appColors.white || '#FFF',
        fontSize: 18,
        fontWeight: '600',
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: appColors.backgroundSecondary || '#F5F5F5',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: appColors.solideLine || '#DDD',
        marginBottom: 15,
    },
    passwordInput: {
        flex: 1,
        height: 50,
        paddingHorizontal: 15,
        fontSize: 16,
        color: appColors.titleText || appColors.textPrimary,
    },
    eyeIcon: {
        padding: 10,
    },
    backButton: {
        textAlign: 'center',
        color: appColors.primary,
        marginTop: 20,
        fontSize: 16,
    },
    loader: {
        marginTop: 20,
    }
});
