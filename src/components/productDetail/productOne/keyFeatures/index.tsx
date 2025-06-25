import { Text, View } from 'react-native'
import React from 'react'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import { fontSizes } from '@src/themes/appConstant'
import { keyFeature } from '../../../../data/productDetailBrand' // IMPORT CORRECTO
import { Right } from '@src/utils/icon'
import { useValues } from '@App'

export function KeyFeatures() {
  const { textColorStyle, t, viewRTLStyle, textRTLStyle } = useValues()

  return (
    <View>
      <View>
        <Text
          style={[
            commonStyles.titleText19,
            external.mb_5,
            external.mt_15,
            { fontSize: fontSizes.FONT17, color: textColorStyle },
            { textAlign: textRTLStyle },
          ]}
        >
          Key Features :
        </Text>
        {keyFeature.map((item, index) => (
          <View 
            key={`keyfeature-${index}-${item.id}`} // KEY ÚNICA AGREGADA
            style={[external.fd_row, { flexDirection: viewRTLStyle }]}
          >
            <View style={[external.mt_3, external.mh_2]}>
              <Right />
            </View>
            <Text
              style={[
                commonStyles.subtitleText,
                external.Pb_5,
                { color: textColorStyle, fontSize: fontSizes.FONT17 },
                { textAlign: textRTLStyle },
              ]}
            >
              {t(item.title)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  )
}