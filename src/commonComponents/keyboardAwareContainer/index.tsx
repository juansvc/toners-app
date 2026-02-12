import { windowHeight } from '@src/themes/appConstant'
import React from 'react'
import {
    KeyboardAvoidingView,
    Platform,
    type StyleProp,
    type ViewStyle,
} from 'react-native'

interface KeyboardAwareContainerProps {
    children: React.ReactNode
    style?: StyleProp<ViewStyle>
    maxHeight?: number
    verticalOffset?: number
}

export const KeyboardAwareContainer: React.FC<KeyboardAwareContainerProps> = ({
    children,
    style,
    maxHeight = 600,
    verticalOffset = 100,
}) => {
    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[{ width: '100%', maxHeight: windowHeight(maxHeight) }, style]}
            keyboardVerticalOffset={Platform.OS === 'ios' ? verticalOffset : 0}
        >
            {children}
        </KeyboardAvoidingView>
    )
}
