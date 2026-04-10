import { useValues } from '@src/context/valuesContext'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { windowHeight } from '@src/themes/appConstant'
import { DownArrow } from '@src/utils/icon'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState } from 'react'
import { Text, TouchableOpacity, View, ScrollView } from 'react-native'

export interface DropdownInputProps {
  title: string
  value: string
  onSelect: (val: string) => void
  values: string[]
}

export function DropdownInput({ title, value, onSelect, values }: DropdownInputProps) {
  const {
    isDark,
    textColorStyle,
    linearColorStyle,
    textRTLStyle,
    viewRTLStyle,
  } = useValues()
  const [isOpen, setIsOpen] = useState(false)

  const colors: any = isDark
    ? ['#808184', '#2E3036']
    : [appColors.screenBg, appColors.screenBg]

  return (
    <View style={[external.mt_10]}>
      <View style={[external.mb_5]}>
        <Text
          style={[
            commonStyles.titleText19,
            { color: textColorStyle, textAlign: textRTLStyle },
          ]}
        >
          {title}
        </Text>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setIsOpen(!isOpen)}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 1.0, y: 1.0 }}
            colors={colors}
            style={{
              width: '100%',
              backgroundColor: 'white',
              marginTop: windowHeight(6),
              borderRadius: windowHeight(5),
              ...external.fd_row,
              ...external.ai_center,
              ...external.js_space,
              shadowColor: '#EDF0FF',
              elevation: 1,
              borderWidth: windowHeight(1.5),
              borderColor: isOpen ? appColors.primary : '#EDF0FF',
              height: windowHeight(40), // Standard height
            }}
          >
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={linearColorStyle}
              style={{
                borderRadius: 6,
                alignItems: 'center',
                flexDirection: viewRTLStyle,
                width: '100%',
                paddingHorizontal: windowHeight(10),
                height: '100%',
                justifyContent: 'space-between',
              }}
            >
              <Text
                style={{
                  color: textColorStyle,
                  flex: 1,
                  textAlign: textRTLStyle,
                }}
              >
                {value || 'Seleccione'}
              </Text>
              <View
                style={{
                  transform: [{ rotate: isOpen ? '180deg' : '0deg' }],
                  justifyContent: 'center',
                  alignItems: 'center',
                  width: 20,
                  height: 0,
                }}
              >
                <DownArrow color={textColorStyle} />
              </View>
            </LinearGradient>
          </LinearGradient>
        </TouchableOpacity>
        {isOpen && (
          <ScrollView
            nestedScrollEnabled={true}
            style={{
              maxHeight: 150,
            }}
            contentContainerStyle={{
              backgroundColor: isDark ? '#2E3036' : '#fff',
              borderRadius: 5,
              marginTop: 5,
              borderWidth: 1,
              borderColor: '#EDF0FF',
              elevation: 3,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 2,
            }}
          >
            {values.map((item: string, index) => (
              <TouchableOpacity
                key={item}
                style={{
                  padding: 15,
                  borderBottomWidth: index === values.length - 1 ? 0 : 1,
                  borderBottomColor: isDark ? '#43454A' : '#f0f0f0',
                }}
                onPress={() => {
                  onSelect(item)
                  setIsOpen(false)
                }}
              >
                <Text style={{ color: textColorStyle }}>{item}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>
    </View>
  )
}
