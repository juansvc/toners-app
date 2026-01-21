// src/components/categoryContainer/sortContainer/index.tsx - Corregir keys
import { Text, TouchableOpacity, View } from 'react-native'
import React, { useState } from 'react'
import { external } from '@src/style/external.css'
import { sortContainerData } from '@src/data/sortingData'
import { commonStyles } from '@src/style/commonStyle.css'
import { LinearGradient } from 'expo-linear-gradient'
import { windowHeight, fontSizes } from '@src/themes/appConstant'
import {
  Cross,
  CommonModal,
  RadioButton,
  SolidLine,
} from '@src/commonComponents'
import { filterBy, sortBy } from '@src/constant'
import { useValues } from '@src/context/valuesContext'

export function SortContainer() {
  const {
    linearColorStyle,
    linearColorStyleTwo,
    textColorStyle,
    viewRTLStyle,
  } = useValues()

  const [isModalVisible, setModalVisible] = useState(false)
  const [selectedItem, setSelectedItem] = useState<number | null>(null)

  const openModal = () => setModalVisible(true)
  const closeModal = () => setModalVisible(false)

  const paymentData = (index: number) => {
    setSelectedItem(index === selectedItem ? null : index)
  }

  return (
    <View>
      <TouchableOpacity onPress={openModal}>
        <LinearGradient
          start={{ x: 0.0, y: 0.0 }}
          end={{ x: 0.0, y: 1.0 }}
          colors={linearColorStyleTwo}
          style={{
            borderRadius: 5,
            marginHorizontal: 14,
            marginTop: 10,
            elevation: 1.5,
            borderColor: '#EDF0FF',
            borderWidth: 0.2,
            padding: 1,
            overflow: 'hidden',
          }}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={linearColorStyle}
            style={{
              borderRadius: 5,
              width: '100%',
              flex: 1,
              flexDirection: viewRTLStyle,
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingVertical: 8,
              paddingHorizontal: 12,
            }}
          >
            <Text
              style={[
                commonStyles.subtitleText,
                {
                  fontSize: fontSizes.FONT19,
                  color: textColorStyle,
                  paddingHorizontal: windowHeight(5),
                },
              ]}
            >
              {filterBy}
            </Text>
          </LinearGradient>
        </LinearGradient>
      </TouchableOpacity>

      <CommonModal
        isVisible={isModalVisible}
        closeModal={closeModal}
        value={
          <View>
            <View
              style={[
                external.fd_row,
                external.js_space,
                external.ai_center,
                external.mb_5,
              ]}
            >
              <Text
                style={[
                  commonStyles.titleText19,
                  { fontSize: fontSizes.FONT21, color: textColorStyle },
                ]}
              >
                {sortBy}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <Cross />
              </TouchableOpacity>
            </View>
            <SolidLine />
            {sortContainerData.map((item, index) => (
              <View 
                key={`sort-${index}-${item.id}-${item.title}`} // KEY ÚNICA AGREGADA
                style={[external.mv_5]}
              >
                <View
                  style={[
                    external.fd_row,
                    external.js_space,
                    external.ai_center,
                  ]}
                >
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      {
                        color: textColorStyle,
                        fontSize: fontSizes.FONT19,
                        marginVertical: windowHeight(5),
                      },
                    ]}
                  >
                    {item.title}
                  </Text>
                  <RadioButton
                    onPress={() => {
                      paymentData(index)
                    }}
                    checked={index === selectedItem}
                  />
                </View>
                {index !== sortContainerData.length - 1 && (
                  <SolidLine marginVertical={windowHeight(9)} />
                )}
              </View>
            ))}
          </View>
        }
      />
    </View>
  )
}