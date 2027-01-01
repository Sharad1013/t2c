import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { Switch, Text, View } from 'react-native'
import { createProduct, deleteProduct, getAdminProduct, updateProduct } from '../api/admin'
import PhotoPicker from '../components/PhotoPicker'
import { Button, Card, Gallery, Input, Loading, Notice, Screen, styles as ui } from '../components/ui'
import { colors } from '../theme'
import { confirmAction } from '../utils/dialogs'
import { formatInr, getPurchaseTotals } from '../utils/formatters'
import { digitsOnly, firstProblem } from '../utils/validation'

const NEW_PRODUCT = {
  name: '', description: '', brand: '', category: '', subCategory: '',
  mrp: '', discountPercentage: '0', maxCoinPercent: '50', stock: '',
}
const MAX_NEW_PHOTOS = 6
const MAX_SAVED_PHOTOS = 3 // the backend keeps 3 photos when more are added to a product

const inRange = (text, min, max) => text !== '' && Number(text) >= min && Number(text) <= max

export default function ProductForm() {
  const router = useRouter()
  const { id } = useLocalSearchParams()
  const [product, setProduct] = useState(null)
  const [form, setForm] = useState(NEW_PRODUCT)
  const [active, setActive] = useState(true)
  const [images, setImages] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(id ? 'load' : '')
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }))

  const show = (next) => {
    setProduct(next)
    setForm(Object.fromEntries(Object.keys(NEW_PRODUCT).map((key) => [key, String(next[key] ?? '')])))
    setActive(next.isActive)
  }

  useEffect(() => {
    if (!id) return
    getAdminProduct(id)
      .then((data) => show(data.foundProduct))
      .catch((err) => setError(err.message))
      .finally(() => setBusy(''))
  }, [id])

  const save = async () => {
    setMessage('')
    const problem = firstProblem(
      ['name', 'description', 'brand', 'category'].some((key) => !form[key].trim()) && 'Fill in the name, description, brand and category.',
      !inRange(form.mrp, 0.01, Infinity) && 'Enter a price above 0.',
      !inRange(form.discountPercentage, 0, 100) && 'Discount must be between 0 and 100.',
      !inRange(form.maxCoinPercent, 0, 100) && 'Coin share must be between 0 and 100.',
      !inRange(form.stock, 0, Infinity) && 'Enter the stock.',
      !id && !images.length && 'Add at least one photo.'
    )
    if (problem) return setError(problem)

    setError('')
    setBusy('save')
    try {
      if (id) {
        const data = await updateProduct(id, { ...form, isActive: active }, images)
        show(data.product)
        setImages([])
        setMessage('Product updated.')
      } else {
        await createProduct(form, images)
        router.back()
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  const remove = async () => {
    const confirmed = await confirmAction({
      title: 'Delete this product?',
      message: `"${product.name}" will be permanently deleted. This can't be undone.`,
      confirmLabel: 'Delete',
      destructive: true,
    })
    if (!confirmed) return
    setBusy('delete')
    try {
      await deleteProduct(id)
      router.back()
    } catch (err) {
      setError(err.message)
      setBusy('')
    }
  }

  if (id && !product) {
    return (
      <Screen title="Edit product" back>
        {busy ? <Loading /> : <Notice type="error" message={error} />}
      </Screen>
    )
  }

  const salePrice = Math.round(Number(form.mrp) * (1 - Number(form.discountPercentage) / 100))
  const { coins, cash } = getPurchaseTotals({ mrp: salePrice, maxCoinPercent: Number(form.maxCoinPercent) }, 1)
  const photoRoom = id ? Math.max(0, MAX_SAVED_PHOTOS - product.imageUrls.length) : MAX_NEW_PHOTOS

  return (
    <Screen
      title={id ? 'Edit product' : 'Add a product'}
      back
      footer={
        <>
          <Notice type="error" message={error} />
          <Notice type="success" message={message} />
          <Button title={id ? 'Save changes' : 'Add product'} onPress={save} loading={busy === 'save'} disabled={!!busy} />
        </>
      }
    >
      {product && <Gallery images={product.imageUrls} height={220} />}
      {photoRoom > 0 && (
        <PhotoPicker label={id ? 'Add more photos' : 'Photos'} hint={`Up to ${photoRoom}`} images={images} onChange={setImages} max={photoRoom} />
      )}
      <Input label="Name" value={form.name} onChangeText={set('name')} />
      <Input label="Description" value={form.description} onChangeText={set('description')} multiline />
      <Input label="Brand" value={form.brand} onChangeText={set('brand')} />
      <Input label="Category" value={form.category} onChangeText={set('category')} />
      <Input label="Sub-category (optional)" value={form.subCategory} onChangeText={set('subCategory')} />
      <Input label="MRP (₹)" value={form.mrp} onChangeText={set('mrp')} keyboardType="decimal-pad" />
      <Input label="Discount (%)" value={form.discountPercentage} onChangeText={set('discountPercentage')} keyboardType="decimal-pad" />
      <Input label="Share paid in coins (%)" value={form.maxCoinPercent} onChangeText={set('maxCoinPercent')} keyboardType="decimal-pad" />
      <Input label="Stock" value={form.stock} onChangeText={(text) => set('stock')(digitsOnly(text))} keyboardType="number-pad" />
      {salePrice > 0 && (
        <Notice type="info" message={`Buyers pay ${formatInr(salePrice)}: ${coins} coins and ${formatInr(cash)} in cash.`} />
      )}
      {id && (
        <>
          <Card>
            <View style={ui.rowBetween}>
              <View style={ui.flex}>
                <Text style={ui.title}>Show in EcoStore</Text>
                <Text style={ui.muted}>Hidden products can't be bought.</Text>
              </View>
              <Switch value={active} onValueChange={setActive} accessibilityLabel="Show in EcoStore" trackColor={{ true: colors.greenButton, false: '#475569' }} thumbColor="#fff" />
            </View>
          </Card>
          <Button title="Delete product" icon="trash-outline" variant="danger" onPress={remove} loading={busy === 'delete'} disabled={!!busy} />
        </>
      )}
    </Screen>
  )
}
