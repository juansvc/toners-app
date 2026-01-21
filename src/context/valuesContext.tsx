import React, { createContext, JSX, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import {
    textRTLStyle,
    imageRTLStyle,
    viewRTLStyle,
    viewSelfRTLStyle,
} from '@src/style/rtlStyle';
import {
    bgFullStyle,
    textColorStyle,
    iconColorStyle,
    linearColorStyle,
    subtitleColorStyle,
    imageContainer,
    linearColorStyleTwo,
} from '@src/style/darkStyle';
import cartService from '@src/services/cartService';
import { tfacturaApiService } from '@src/services/api';

interface CommonContextType {
    isRTL: boolean;
    setIsRTL: (value: boolean) => void;
    isDark: boolean;
    setIsDark: (value: boolean) => void;
    linearColorStyleTwo: string | any;
    imageContainer: string | any;
    subtitleColorStyle: string;
    linearColorStyle: string | any;
    textColorStyle: string;
    iconColorStyle: string;
    bgFullStyle: string;
    textRTLStyle: string | any;
    viewRTLStyle: any;
    imageRTLStyle: any;
    viewSelfRTLStyle: any;
    t: (key: string) => string;
    currSymbol: string;
    setCurrSymbol: (value: string) => void;
    currPrice: number;
    setCurrPrice: (value: number) => void;
    // Auth state props
    isAuthenticated: boolean | null; // null = loading, true = logged in, false = logged out
    setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean | null>>;
    hasOnboarded: boolean | null; // null = loading, true = seen, false = not seen
    setHasOnboarded: React.Dispatch<React.SetStateAction<boolean | null>>;
}

export const valuesContext = createContext<CommonContextType | null>(null);

interface AppProviderProps {
    children: React.ReactNode;
}

export function AppProvider({ children }: AppProviderProps): JSX.Element {
    const [isRTL, setIsRTL] = useState<boolean>(false);
    const [isDark, setIsDark] = useState<boolean>(false);
    const [currSymbol, setCurrSymbol] = useState<string>('$');
    const [currPrice, setCurrPrice] = useState<number>(1);
    const { t } = useTranslation();

    //  auth/onboarding globally accessible via context
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
    const [hasOnboarded, setHasOnboarded] = useState<boolean | null>(null);

    // Effect to check storage on initial load
    useEffect(() => {
        const checkInitialStatus = async () => {
            try {
                const token = await AsyncStorage.getItem('userToken');
                const onboarded = await AsyncStorage.getItem('hasOnboarded');

                setIsAuthenticated(!!token);
                setHasOnboarded(onboarded === 'true');

                console.log('Initial Check - Token exists:', !!token);
                console.log('Initial Check - Has onboarded:', onboarded === 'true');
            } catch (e) {
                console.error("Failed to fetch initial status from storage", e);
                setIsAuthenticated(false);
                setHasOnboarded(false);
            }
        };

        checkInitialStatus();
    }, []);

    useEffect(() => {
        const initializeCart = async () => {
            try {
                await cartService.initializeCart();
                console.log('🛒 Cart initialized successfully');

                // Refrescar stock de productos en el carrito al abrir la app
                await cartService.refreshCartStock(async (sku) => {
                    try {
                        const response = await tfacturaApiService.getProduct(sku)
                        return response.message
                    } catch (error) {
                        console.warn(`⚠️ Could not refresh stock for ${sku}`)
                        throw error
                    }
                });
                console.log('✅ Cart stock refreshed on app open');
            } catch (error) {
                console.error('❌ Error initializing cart:', error);
            }
        };
        initializeCart();
    }, []);

    const contextValue: CommonContextType = {
        isRTL,
        setIsRTL,
        isDark,
        setIsDark,
        linearColorStyleTwo: linearColorStyleTwo(isDark),
        imageContainer: imageContainer(isDark),
        subtitleColorStyle: subtitleColorStyle(isDark),
        linearColorStyle: linearColorStyle(isDark),
        textColorStyle: textColorStyle(isDark),
        iconColorStyle: iconColorStyle(isDark),
        bgFullStyle: bgFullStyle(isDark),
        textRTLStyle: textRTLStyle(isRTL),
        viewRTLStyle: viewRTLStyle(isRTL),
        imageRTLStyle: imageRTLStyle(isRTL),
        viewSelfRTLStyle: viewSelfRTLStyle(isRTL),
        t,
        currSymbol,
        setCurrSymbol,
        currPrice,
        setCurrPrice,
        // Provide auth state and setters
        isAuthenticated,
        setIsAuthenticated,
        hasOnboarded,
        setHasOnboarded,
    };

    return (
        <valuesContext.Provider value={contextValue}>
            {children}
        </valuesContext.Provider>
    );
}

export const useValues = (): CommonContextType => {
    const context = useContext(valuesContext);
    if (context === null) {
        throw new Error('useValues must be used within an AppProvider');
    }
    return context;
};
