import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native'
import React, { useEffect } from 'react'
import { external } from '@src/style/external.css'
import { commonStyles } from '@src/style/commonStyle.css'
import { profileData } from '@src/data/profileData'
import { RightArrow } from '@src/assets/icons/rightArrow'
import styles from './style.css'
import { useValues } from '@App'
import { LinearGradient } from 'expo-linear-gradient'
import appColors from '@src/themes/appColors'

export function ProfileScreen({ navigation }: any) {


  const {
    textColorStyle,
    linearColorStyle,
    bgFullStyle,
    isDark,
    viewRTLStyle,
    textRTLStyle,
    imageRTLStyle,
    t,
  } = useValues()

  const colors: any = isDark
    ? ['#43454A', '#24262C']
    : [appColors.screenBg, appColors.screenBg]

  return (
    <View style={[styles.viewContainer, { backgroundColor: bgFullStyle }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[external.mt_10]}>
          {profileData.map((item, index) => (
            <Pressable
              key={index}
              onPress={() => {
                navigation.navigate(item.screenName)
              }}
            >
              <LinearGradient
                start={{ x: 0.0, y: 0.0 }}
                end={{ x: 0.0, y: 1.0 }}
                colors={colors}
                style={styles.container}
              >
                <LinearGradient
                  start={{ x: 0.0, y: 0.0 }}
                  end={{ x: 0.0, y: 1.0 }}
                  colors={linearColorStyle}
                  style={styles.menuItemContent}
                >
                  <View
                    style={[
                      external.fd_row,
                      external.ai_center,
                      { flexDirection: viewRTLStyle },
                    ]}
                  >
                    {item.icon}
                    <View style={{ width: '86%' }}>
                      <Text
                        style={[
                          styles.titleText,
                          { color: textColorStyle },
                          { textAlign: textRTLStyle },
                        ]}
                      >
                        {t(item.title)}
                      </Text>
                    </View>
                    <View style={{ transform: [{ scale: imageRTLStyle }] }}>
                      <RightArrow />
                    </View>
                  </View>
                </LinearGradient>
              </LinearGradient>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  )
}
