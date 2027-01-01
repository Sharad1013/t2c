import { useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
import { Linking, StyleSheet, Text, View } from 'react-native'
import { deleteListing, getListing } from '../../api/resale'
import { Badge, Button, Card, Gallery, InfoRow, Loading, Notice, Screen, styles as ui } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useLoad } from '../../hooks/useLoad'
import { colors } from '../../theme'
import { RESALE_STATUS, RESALE_TAGS } from '../../utils/constants'
import { confirmAction } from '../../utils/dialogs'
import { formatDate, formatListingPrice, fullName, titleCase } from '../../utils/formatters'

export default function ListingDetails() {
  const router = useRouter()
  const { id } = useLocalSearchParams()
  const { user } = useAuth()
  const [deleting, setDeleting] = useState(false)
  const load = useCallback(async () => (await getListing(id)).product, [id])
  const { data: listing, error, setError, loading } = useLoad(load)

  if (!listing) {
    return (
      <Screen title="Item" back>
        {loading ? <Loading /> : <Notice type="error" message={error} />}
      </Screen>
    )
  }

  const { seller } = listing
  const aiNote = listing.aiAnalysis?.description
  const isMine = seller?._id === user?._id
  const open = (url) => Linking.openURL(url).catch(() => setError("This phone can't open that app."))

  const remove = async () => {
    const confirmed = await confirmAction({
      title: 'Delete this listing?',
      message: `"${listing.name}" will be removed. This can't be undone.`,
      confirmLabel: 'Delete',
      destructive: true,
    })
    if (!confirmed) return
    setDeleting(true)
    try {
      await deleteListing(listing._id)
      router.back()
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  return (
    <Screen title={listing.name} subtitle={listing.brand} back>
      <Notice type="error" message={error} onClose={() => setError('')} />
      <Gallery images={listing.imageUrls} />
      <View style={ui.rowWrap}>
        <Badge {...RESALE_TAGS[listing.tag]} />
        {isMine && <Badge {...RESALE_STATUS[listing.status]} />}
      </View>
      <Text style={styles.price}>{formatListingPrice(listing)}</Text>
      {isMine && listing.status === 'rejected' && (
        <Notice type="error" message={`Reason: ${listing.rejectionReason || 'Not given'}`} />
      )}
      {!!listing.description && <Text style={ui.body}>{listing.description}</Text>}

      <Card>
        <InfoRow label="Quantity" value={listing.stock} />
        {!!listing.location?.address && <InfoRow label="Location" value={listing.location.address} />}
        {!!listing.liveTill && <InfoRow label="Available until" value={formatDate(listing.liveTill)} />}
        {!!listing.aiAnalysis?.category && <InfoRow label="Category (AI)" value={titleCase(listing.aiAnalysis.category)} />}
        {!!aiNote && aiNote !== listing.description && <Text style={ui.hint}>AI's view: {aiNote}</Text>}
      </Card>

      {isMine ? (
        <Button title="Delete listing" icon="trash-outline" variant="danger" loading={deleting} onPress={remove} />
      ) : (
        seller && (
          <Card>
            <Text style={ui.title}>Contact {fullName(seller)}</Text>
            <Text style={ui.muted}>Agree on payment and handover directly with the seller.</Text>
            <Button title={`Call ${seller.phone}`} icon="call-outline" onPress={() => open(`tel:${seller.phone}`)} />
            <Button
              title="Send an email"
              icon="mail-outline"
              variant="secondary"
              onPress={() => open(`mailto:${seller.email}?subject=${encodeURIComponent(`Trash2Cash: ${listing.name}`)}`)}
            />
          </Card>
        )
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({ price: { color: colors.green, fontSize: 26, fontWeight: '800' } })
