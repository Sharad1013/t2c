import { Image } from 'expo-image'
import { StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme'
import { RESALE_STATUS, RESALE_TAGS } from '../utils/constants'
import { formatListingPrice, titleCase } from '../utils/formatters'
import { Badge, Card, styles as ui } from './ui'

export default function ListingCard({ listing, onPress, showStatus = false }) {
  return (
    <Card onPress={onPress} label={`${listing.name}, ${formatListingPrice(listing)}`}>
      <View style={ui.row}>
        <Image transition={250} source={{ uri: listing.imageUrls?.[0] }} style={styles.photo} contentFit="cover" />
        <View style={[ui.flex, styles.details]}>
          <View style={ui.rowWrap}>
            <Badge {...RESALE_TAGS[listing.tag]} />
            {showStatus && <Badge {...RESALE_STATUS[listing.status]} />}
          </View>
          <Text style={ui.title} numberOfLines={2}>
            {listing.name}
          </Text>
          <Text style={styles.price}>{formatListingPrice(listing)}</Text>
          <Text style={ui.hint} numberOfLines={1}>
            {[titleCase(listing.aiAnalysis?.category), listing.location?.address].filter(Boolean).join(' · ')}
          </Text>
        </View>
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  photo: { width: 104, height: 104, borderRadius: 14, backgroundColor: colors.raised },
  details: { gap: 5 },
  price: { color: colors.green, fontSize: 16, fontWeight: '700' },
})
