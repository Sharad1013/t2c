import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { Text, View } from 'react-native'
import { deleteAdminListing, updateListing } from '../api/admin'
import { getListing } from '../api/resale'
import DateField from '../components/DateField'
import { Badge, Button, Card, Gallery, InfoRow, Input, Loading, Notice, Screen, styles as ui } from '../components/ui'
import { RENT_UNITS, RESALE_STATUS, RESALE_TAGS } from '../utils/constants'
import { confirmAction } from '../utils/dialogs'
import { formatListingPrice, fullName, titleCase } from '../utils/formatters'
import { digitsOnly, firstProblem } from '../utils/validation'

const DAY = 24 * 60 * 60 * 1000

export default function ReviewListing() {
  const router = useRouter()
  const { id } = useLocalSearchParams()
  const [listing, setListing] = useState(null)
  const [form, setForm] = useState({ name: '', brand: '', stock: '1', price: '' })
  const [from, setFrom] = useState(() => new Date())
  const [till, setTill] = useState(() => new Date(Date.now() + 30 * DAY))
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState('load')
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }))

  useEffect(() => {
    getListing(id)
      .then(({ product }) => {
        setListing(product)
        setForm({
          name: product.name,
          brand: product.brand || '',
          stock: String(product.stock ?? 1),
          price: product.price ? String(product.price) : '',
        })
        if (product.liveFrom) setFrom(new Date(product.liveFrom))
        if (product.liveTill) setTill(new Date(product.liveTill))
        setReason(product.rejectionReason || '')
      })
      .catch((err) => setError(err.message))
      .finally(() => setBusy(''))
  }, [id])

  const update = async (name, updates, success) => {
    setBusy(name)
    setError('')
    setMessage('')
    try {
      const { resaleProduct } = await updateListing(id, updates)
      setListing(resaleProduct)
      setMessage(success)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  const goLive = () => {
    const problem = firstProblem(
      !form.name.trim() && 'Enter a name.',
      !(Number(form.price) > 0) && 'Enter a price above 0.',
      Number(form.stock) < 1 && 'Quantity must be at least 1.',
      till <= from && 'The end date must be after the start date.',
      till <= new Date() && 'The end date has already passed.'
    )
    if (problem) {
      setMessage('')
      return setError(problem)
    }
    update(
      'live',
      {
        status: 'live',
        name: form.name.trim(),
        brand: form.brand.trim(),
        stock: Number(form.stock),
        price: Number(form.price),
        liveFrom: from.toISOString(),
        liveTill: till.toISOString(),
      },
      'This listing is live.'
    )
  }

  const reject = () => {
    if (!reason.trim()) {
      setMessage('')
      return setError('Tell the seller why the listing is rejected.')
    }
    update('rejected', { status: 'rejected', rejectionReason: reason.trim() }, 'Listing rejected.')
  }

  const remove = async () => {
    const confirmed = await confirmAction({
      title: 'Delete this listing?',
      message: `"${listing.name}" will be permanently deleted. This can't be undone.`,
      confirmLabel: 'Delete',
      destructive: true,
    })
    if (!confirmed) return
    setBusy('delete')
    try {
      await deleteAdminListing(id)
      router.back()
    } catch (err) {
      setError(err.message)
      setBusy('')
    }
  }

  if (!listing) {
    return (
      <Screen title="Review listing" back>
        {busy ? <Loading /> : <Notice type="error" message={error} />}
      </Screen>
    )
  }

  const aiNote = listing.aiAnalysis?.description
  const unit = RENT_UNITS.find((item) => item.id === listing.unit)?.label.toLowerCase()
  return (
    <Screen
      title={listing.name}
      subtitle="Review listing"
      back
      footer={
        (error || message) && (
          <Notice type={error ? 'error' : 'success'} message={error || message} onClose={() => { setError(''); setMessage('') }} />
        )
      }
    >
      <Gallery images={listing.imageUrls} />
      <View style={ui.rowWrap}>
        <Badge {...RESALE_TAGS[listing.tag]} />
        <Badge {...RESALE_STATUS[listing.status]} />
      </View>
      <Text style={ui.body}>{listing.description}</Text>
      <Card>
        <InfoRow label="Price now" value={formatListingPrice(listing)} />
        <InfoRow label="Seller" value={fullName(listing.seller)} />
        <InfoRow label="Phone" value={listing.seller?.phone || '—'} />
        <InfoRow label="Email" value={listing.seller?.email || '—'} />
        <InfoRow label="Location" value={listing.location?.address || listing.location?.coordinates?.slice().reverse().join(', ')} />
        <InfoRow label="AI category" value={titleCase(listing.aiAnalysis?.category) || 'Not analysed'} />
        <InfoRow label="AI confidence" value={titleCase(listing.aiAnalysis?.confidence) || '—'} />
        {!!aiNote && aiNote !== listing.description && <Text style={ui.hint}>{aiNote}</Text>}
      </Card>

      <Card>
        <Text style={ui.title}>Publish</Text>
        <Input label="Name" value={form.name} onChangeText={set('name')} />
        <Input label="Brand" value={form.brand} onChangeText={set('brand')} />
        <Input label={unit ? `Rent (₹ ${unit})` : 'Price (₹)'} value={form.price} onChangeText={set('price')} keyboardType="decimal-pad" />
        <Input label="Quantity" value={form.stock} onChangeText={(text) => set('stock')(digitsOnly(text))} keyboardType="number-pad" />
        <DateField label="Live from" value={from} onChange={setFrom} />
        <DateField label="Live until" value={till} onChange={setTill} minimumDate={new Date()} />
        <Button title={listing.status === 'live' ? 'Update live listing' : 'Make live'} onPress={goLive} loading={busy === 'live'} disabled={!!busy} />
      </Card>

      <Card>
        <Text style={ui.title}>Reject</Text>
        <Input label="Reason, shown to the seller" value={reason} onChangeText={setReason} multiline />
        <Button title="Reject listing" variant="danger" onPress={reject} loading={busy === 'rejected'} disabled={!!busy} />
      </Card>

      <Card>
        <Text style={ui.title}>Other changes</Text>
        <Button title="Mark as sold" variant="secondary" disabled={!!busy} loading={busy === 'sold'} onPress={() => update('sold', { status: 'sold' }, 'Marked as sold.')} />
        <Button title="Mark as expired" variant="secondary" disabled={!!busy} loading={busy === 'expired'} onPress={() => update('expired', { status: 'expired' }, 'Marked as expired.')} />
        <Button title="Move back to review" variant="secondary" disabled={!!busy} loading={busy === 'pending_review'} onPress={() => update('pending_review', { status: 'pending_review' }, 'Moved back to review.')} />
        <Button title="Delete listing" icon="trash-outline" variant="danger" disabled={!!busy} loading={busy === 'delete'} onPress={remove} />
      </Card>
    </Screen>
  )
}
