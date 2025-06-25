import { Text, View, TouchableOpacity, FlatList } from 'react-native'
import React from 'react'
import { external } from '@src/style/external.css'
import { useValues } from '@App'
import { useNavigation } from '@react-navigation/native'
import { YellowStar } from '@src/assets/icons/yellowStar'
import { commonStyles } from '@src/style/commonStyle.css'

interface Review {
  id: string | number
  user: string
  rating: number
  comment: string
  date: string
}

const mockReviews: Review[] = [
  {
    id: 1,
    user: 'John Doe',
    rating: 5,
    comment: 'Excellent product!',
    date: '2024-01-15'
  },
  {
    id: 2,
    user: 'Jane Smith', 
    rating: 4,
    comment: 'Good quality',
    date: '2024-01-10'
  }
]

export function RatingScreen() {
  const { textColorStyle, t, viewRTLStyle, textRTLStyle } = useValues()
  const navigation = useNavigation<any>()

  const renderReview = ({ item, index }: { item: Review; index: number }) => (
    <View 
      key={`review-${item.id}-${index}`} // KEY ÚNICA
      style={[
        external.mt_10,
        external.p_15,
        { 
          backgroundColor: '#F8F9FA',
          borderRadius: 8,
          marginHorizontal: 5,
          minWidth: 250
        }
      ]}
    >
      <View style={[external.fd_row, external.js_space, external.ai_center]}>
        <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
          {item.user}
        </Text>
        <View style={[external.fd_row, external.ai_center]}>
          {[...Array(5)].map((_, starIndex) => (
            <YellowStar 
              key={`star-${item.id}-${starIndex}`} // KEY ÚNICA
              style={{ opacity: starIndex < item.rating ? 1 : 0.3 }}
            />
          ))}
        </View>
      </View>
      <Text style={[commonStyles.subtitleText, external.mt_5]}>
        {item.comment}
      </Text>
      <Text style={[commonStyles.subtitleText, external.mt_5, { fontSize: 12, opacity: 0.7 }]}>
        {item.date}
      </Text>
    </View>
  )

  return (
    <View style={[external.mt_20]}>
      <Text
        style={[
          commonStyles.titleText19,
          { color: textColorStyle },
          { textAlign: textRTLStyle },
          external.mh_20
        ]}
      >
        Reviews & Ratings
      </Text>
      
      <FlatList
        data={mockReviews}
        renderItem={renderReview}
        keyExtractor={(item, index) => `review-${item.id}-${index}`} // KEY EXTRACTOR
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[external.mt_10]}
        ListEmptyComponent={() => (
          <Text style={[commonStyles.subtitleText, { textAlign: 'center', marginTop: 20 }]}>
            No reviews yet
          </Text>
        )}
      />
      
      <TouchableOpacity
        onPress={() => navigation.navigate('RatingScreen')}
        style={[
          external.mt_15,
          external.mh_20,
          external.p_10,
          {
            backgroundColor: '#007AFF',
            borderRadius: 8,
            alignItems: 'center'
          }
        ]}
      >
        <Text style={[commonStyles.titleText19, { color: 'white' }]}>
          Write a Review
        </Text>
      </TouchableOpacity>
    </View>
  )
}