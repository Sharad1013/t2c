import { useLocalSearchParams } from 'expo-router'
import { useCallback, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { buyProduct, getProduct } from '../../api/products'
import { Badge, Button, Card, Gallery, IconButton, InfoRow, Loading, Notice, Screen, styles as ui } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useLoad } from '../../hooks/useLoad'
import { colors } from '../../theme'
import { confirmAction } from '../../utils/dialogs'
import { formatInr, getPurchaseTotals } from '../../utils/formatters'

export default function ProductDetails() {
  const { id } = useLocalSearchParams()
  const { user, role, refreshUser } = useAuth()
  const [quantity, setQuantity] = useState(1)
  const [buying, setBuying] = useState(false)
  const [message, setMessage] = useState('')

  const load = useCallback(async () => (await getProduct(id)).foundProduct, [id])
  const { data: product, error, setError, loading, reload } = useLoad(load)

  if (!product) {
    return (
      <Screen title="Product" back>
        {loading ? <Loading /> : <Notice type="error" message={error} />}
      </Screen>
    )
  }

  const { total, coins, cash } = getPurchaseTotals(product, quantity)
  const balance = user?.trashCoins ?? 0
  const canBuy = role === 'user' && product.isActive && product.stock > 0

  const buy = async () => {
    const confirmed = await confirmAction({
      title: 'Confirm purchase',
      message: `${quantity} × ${product.name}\n\n${coins} TrashCoins will be used.\nCash to pay: ${formatInr(cash)}`,
      confirmLabel: 'Buy',
    })
    if (!confirmed) return

    setBuying(true)
    setError('')
    setMessage('')
    try {
      const result = await buyProduct(product._id, quantity)
      setMessage(`Purchase successful. You used ${result.coinsSpent} coins. Cash to pay: ${formatInr(result.cashToPay)}.`)
      setQuantity(1)
      await Promise.all([refreshUser(), reload()]).catch(() => {}) // the purchase itself has worked
    } catch (err) {
      setError(err.message)
    } finally {
      setBuying(false)
    }
  }

  return (
    <Screen
      title={product.name}
      subtitle={product.brand}
      back
      footer={
        canBuy && (
          <Button
            title={balance < coins ? `You need ${coins - balance} more coins` : 'Buy now'}
            disabled={balance < coins}
            loading={buying}
            onPress={buy}
          />
        )
      }
    >
      <Notice type="success" message={message} onClose={() => setMessage('')} />
      <Notice type="error" message={error} onClose={() => setError('')} />
      <Gallery images={product.imageUrls} />

      <View style={ui.rowWrap}>
        <Text style={styles.price}>{formatInr(product.discountedPrice)}</Text>
        {product.discountPercentage > 0 && (
          <>
            <Text style={styles.mrp}>{formatInr(product.mrp)}</Text>
            <Badge label={`${product.discountPercentage}% off`} color={colors.green} />
          </>
        )}
      </View>
      <Text style={ui.body}>{product.description}</Text>
      <Text style={ui.muted}>
        {[product.category, product.subCategory].filter(Boolean).join(' · ')} · {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
      </Text>

      {canBuy && (
        <Card>
          <View style={ui.rowBetween}>
            <Text style={ui.title}>Quantity</Text>
            <View style={ui.row}>
              <IconButton icon="remove" label="One less" onPress={() => setQuantity(Math.max(1, quantity - 1))} />
              <Text style={styles.quantity}>{quantity}</Text>
              <IconButton icon="add" label="One more" onPress={() => setQuantity(Math.min(product.stock, quantity + 1))} />
            </View>
          </View>
          <InfoRow label="Total price" value={formatInr(total)} />
          <InfoRow label="TrashCoins used" value={`${coins} of your ${balance}`} />
          <InfoRow label="Cash to pay" value={formatInr(cash)} strong />
        </Card>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  price: { color: colors.text, fontSize: 28, fontWeight: '800' },
  mrp: { color: colors.textMuted, fontSize: 17, textDecorationLine: 'line-through' },
  quantity: { color: colors.text, fontSize: 18, fontWeight: '700', minWidth: 28, textAlign: 'center' },
})
