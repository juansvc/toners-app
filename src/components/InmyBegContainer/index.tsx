import { HeadingCategory } from '@src/commonComponents'
import { inmyBag, removeAll } from '@src/constant'
import { newArrivalBigData } from '@src/data/homeScreenTwo'
import { external } from '@src/style/external.css'
import { windowHeight } from '@src/themes/appConstant'
import React from 'react'
import { View } from 'react-native'
import { NewArrivalContainer } from '../homeScreen/homeIndex'

export function InmyBegContainer() {
  return (
    <View>
      <View style={[external.mh_20]}>
        <HeadingCategory value={inmyBag} seeall={removeAll} />
      </View>
      <NewArrivalContainer
        data={newArrivalBigData}
        marginTop={windowHeight(1)}
      />
    </View>
  )
}
