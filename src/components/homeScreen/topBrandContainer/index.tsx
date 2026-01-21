import { FlatList, View, Text, ActivityIndicator, TouchableOpacity } from 'react-native'
import React from 'react'
import { topBrandData } from '@src/data/homeScreen'
import { external } from '@src/style/external.css'
import { windowHeight } from '@src/themes/appConstant'
import styles from './style.css'
import { LinearGradient } from 'expo-linear-gradient'
import { useValues } from '@src/context/valuesContext'
import appColors from '@src/themes/appColors'
import { HeadingCategory } from '@src/commonComponents'
import { useNavigation } from '@react-navigation/native'

interface TopBrandContainerProps {
  isLoading?: boolean
}

export function TopBrandContainer({
  isLoading = false,
}: TopBrandContainerProps) {
  const { linearColorStyle, isDark, isRTL, t } = useValues()
  const navigation = useNavigation<any>()

  const colors = isDark
    ? (['#3F4146', '#26282D'] as const)
    : ([appColors.screenBg, appColors.screenBg] as const)

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => navigation.navigate('CategoryDetail', { brand: item.name })}
      style={{
        marginTop: windowHeight(0),
        top: windowHeight(0),
        alignSelf: 'center',
        alignContent: 'center',
        alignItems: 'center',
      }}
    >
      <LinearGradient
        start={{ x: 0.0, y: 5.0 }}
        end={{ x: 5.0, y: 0.0 }}
        style={styles.container}
        colors={['transparent', 'transparent']}
      >
        <LinearGradient
          start={{ x: 0.0, y: 5.0 }}
          end={{ x: 5.0, y: 0.0 }}
          style={styles.menuItemContent}
          colors={['transparent', 'transparent']}
        >
          <View>{item.icon}</View>
        </LinearGradient>
      </LinearGradient>
    </TouchableOpacity>
  )
  const renderEmpty = () => {
    return (
      <View style={{ flex: 1 }}>
        {isLoading ? (
          <ActivityIndicator size="large" color={appColors.primary} />
        ) : (
          <Text>No Data Found</Text>
        )}
      </View>
    )
  }

  return (
    <View style={[external.mh_20]}>
      <View style={{ marginTop: windowHeight(15) }}>
        <HeadingCategory value={'Contamos con las mejores marcas'} show={false} />
      </View>
      <FlatList
        numColumns={3}
        data={topBrandData}
        renderItem={renderItem}
        inverted={isRTL ? true : false}
        keyExtractor={item => item.id.toString()}
        ListEmptyComponent={renderEmpty}
        scrollEnabled={false}
      />
    </View>
  )
}
