import { Star, UnCheckedStar } from '@src/utils/icon'
import { useState } from 'react'
import { TouchableOpacity, View } from 'react-native'
import { styles } from './style.css'

export function CustomRatingBars() {
  const [defaultRating, setDefaultRating] = useState(0)
  const [maxRating, _setMaxRating] = useState([1, 2, 3, 4, 5])

  return (
    <View>
      <View style={styles.customRatingBarStyle}>
        {maxRating.map((item, _key) => {
          return (
            <TouchableOpacity
              style={styles.touchableStar}
              activeOpacity={0.7}
              key={item}
              onPress={() => setDefaultRating(item)}
            >
              {item >= defaultRating ? <UnCheckedStar /> : <Star />}
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}
