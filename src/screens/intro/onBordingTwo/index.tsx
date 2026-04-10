import { NavigationButton, VerticalLine } from '@src/commonComponents'
import { useValues } from '@src/context/valuesContext'
import { productImages, productImagesFront } from '@src/data'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { fontSizes, windowHeight } from '@src/themes/appConstant'
import images from '@src/utils/images'
import React, { useEffect, useState } from 'react'
import {
  Image,
  ImageBackground,
  type ImageSourcePropType,
  Text,
  View,
} from 'react-native'
import FlipCard from 'react-native-flip-card'
import { styles } from './style.css'

interface OnboardingTwoProps {
  navigation: {
    navigate: (screen: string) => void
  }
}

export function OnboardingTwo({ navigation }: OnboardingTwoProps) {
  const [isFlipped, setIsFlipped] = useState<boolean>(false)

  useEffect(() => {
    const flipInterval = setInterval(() => {
      setIsFlipped(prevState => !prevState)
    }, 1500)

    return () => clearInterval(flipInterval)
  }, [])

  const renderFlipCards = (): React.JSX.Element[] => {
    const numberOfCards: number = 2
    const cards: React.JSX.Element[] = []
    const numberOfRows: number = Math.ceil(productImages.length / numberOfCards)

    for (let i: number = 0; i < numberOfRows; i++) {
      const row: React.JSX.Element[] = []
      for (let j: number = 0; j < numberOfCards; j++) {
        const index: number = i * numberOfCards + j
        if (index < productImages.length) {
          const isIndex1 = index === 1
          const isIndex2 = index === 2
          const isIndex3 = index === 3

          const imageStyle =
            isIndex1 || isIndex2 ? styles.smallImage : styles.imgStyle
          let additionalStyle = {}
          if (isIndex1) {
            additionalStyle = {
              marginTop: windowHeight(60),
              right: windowHeight(6),
            }
          } else if (isIndex2) {
            additionalStyle = {
              bottom: windowHeight(20),
              left: windowHeight(8),
            }
          } else if (isIndex3) {
            additionalStyle = {
              marginTop: windowHeight(58),
              left: windowHeight(0),
            }
          }
          row.push(
            <FlipCard
              key={index}
              style={styles.card}
              friction={10}
              perspective={2000}
              flipHorizontal={true}
              flipVertical={false}
              flip={isFlipped}
              clickable={true}
              onFlipEnd={() => { }}
              useNativeDriver={true}
            >
              <View style={styles.face}>
                <Image
                  style={[imageStyle, additionalStyle]}
                  source={productImagesFront[index].source}
                />
              </View>
              <View style={styles.back}>
                <Image
                  style={[imageStyle, additionalStyle]}
                  source={productImages[index].source}
                />
              </View>
            </FlipCard>,
          )
        }
      }
      cards.push(
        <View key={i} style={styles.rowStyle}>
          {row}
        </View>,
      )
    }

    return cards
  }

  const { isDark, textColorStyle, bgFullStyle } = useValues()
  const imageBg: ImageSourcePropType = isDark
    ? images.onboardingTwoDark
    : images.onboardingTwo
  const imageBgSmall = images.logo

  return (
    <View style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}>
      <View style={[external.fd_row, external.ai_center, external.js_center]}>
        <View style={[external.fg_8]}>
          <Image style={styles.smallLogo} source={imageBgSmall} />
        </View>
      </View>
      <View style={styles.VerticalLineView}>
        <VerticalLine dynamicHeight={'145%'} />
        <View>
          <Text
            style={[
              commonStyles.H1Banner,
              {
                color: textColorStyle,
                fontSize: fontSizes.FONT30,
                height: 135,
                bottom: windowHeight(20),
                marginHorizontal: windowHeight(2),
              },
            ]}
          >
            <Text style={{ color: isDark ? 'white' : 'black' }}>Descubre </Text>
            <Text style={{ color: 'blue' }}>nuevos </Text>
            <Text style={{ color: isDark ? 'white' : 'black' }}>
              productos{' '}
            </Text>
            <Text style={{ color: isDark ? 'white' : 'black' }}>
              y servicios
            </Text>
          </Text>
        </View>
      </View>
      <ImageBackground style={styles.imageBg} source={imageBg}>
        <View style={styles.container}>{renderFlipCards()}</View>
      </ImageBackground>
      <View style={styles.navigationBtnView}>
        <View style={{ bottom: windowHeight(20), gap: 17 }}>
          <NavigationButton
            title="Explorar la Tienda"
            backgroundColor={isDark ? '#333' : '#EEE'}
            onPress={() => {
              navigation.navigate('Drawer' as never)
            }}
            color={isDark ? '#FFF' : '#333'}
          />

          <NavigationButton
            title="Iniciar Sesión"
            backgroundColor={appColors.primary}
            onPress={() => {
              navigation.navigate('Login' as never)
            }}
            color={appColors.screenBg}
          />

          <NavigationButton
            title="Regístrate"
            backgroundColor={appColors.secondary}
            onPress={() => {
              navigation.navigate('Register' as never)
            }}
            color={appColors.screenBg}
          />
        </View>
      </View>
    </View>
  )
}
