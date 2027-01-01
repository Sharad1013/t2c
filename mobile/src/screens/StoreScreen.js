import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { getProducts } from '../api/products'
import HeaderActions from '../components/HeaderActions'
import { Skeleton } from '../components/motion'
import { Badge, Card, Empty, Input, Notice, Screen, styles as ui } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useLoad } from '../hooks/useLoad'
import { colors } from '../theme'
import { formatInr, getPurchaseTotals } from '../utils/formatters'

// shown to households and inspectors
export default function StoreScreen() {
  const router = useRouter()
  const { user, role } = useAuth()
  const [search, setSearch] = useState('')
  const load = useCallback(async () => (await getProducts()).allProducts.filter((product) => product.isActive), [])
  const { data, error, loading, refreshing, refresh } = useLoad(load)

  const products = useMemo(() => {
    const words = search.trim().toLowerCase()
    return (data || []).filter((product) =>
      [product.name, product.brand, product.category].some((text) => text?.toLowerCase().includes(words))
    )
  }, [data, search])

  return (
    <Screen
      title="EcoStore"
      subtitle={role === 'user' ? `You have ${user?.trashCoins ?? 0} TrashCoins` : 'Eco-friendly products'}
      right={<HeaderActions />}
      refreshing={refreshing}
      onRefresh={refresh}
      list={{
        data: products,
        renderItem: ({ item }) => (
          <Card onPress={() => router.push(`/product/${item._id}`)} label={`${item.name}, ${formatInr(item.discountedPrice)}`}>
            <View style={ui.row}>
              <Image transition={250} source={{ uri: item.imageUrls?.[0] }} style={styles.photo} contentFit="cover" />
              <View style={[ui.flex, styles.details]}>
                <Text style={ui.hint}>{item.brand}</Text>
                <Text style={ui.title} numberOfLines={2}>
                  {item.name}
                </Text>
                <View style={ui.rowWrap}>
                  <Text style={styles.price}>{formatInr(item.discountedPrice)}</Text>
                  {item.discountPercentage > 0 && <Text style={styles.mrp}>{formatInr(item.mrp)}</Text>}
                </View>
                <Text style={styles.coins}>{getPurchaseTotals(item, 1).coins} coins + cash</Text>
                {item.stock < 1 && <Badge label="Out of stock" color={colors.red} />}
              </View>
            </View>
          </Card>
        ),
        ListHeaderComponent: (
          <>
            <Input placeholder="Search products" value={search} onChangeText={setSearch} accessibilityLabel="Search products" />
            <Notice type="error" message={error} />
          </>
        ),
        ListHeaderComponentStyle: { gap: 12 },
        ListEmptyComponent: loading ? (
          <Skeleton />
        ) : !error && (
          <Empty icon="bag-handle-outline" title="No products found" message={search ? 'Try another search.' : 'Please check back soon.'} />
        ),
      }}
    />
  )
}

const styles = StyleSheet.create({
  photo: { width: 104, height: 104, borderRadius: 14, backgroundColor: colors.raised },
  details: { gap: 4 },
  price: { color: colors.text, fontSize: 18, fontWeight: '700' },
  mrp: { color: colors.textMuted, fontSize: 14, textDecorationLine: 'line-through' },
  coins: { color: colors.coin, fontSize: 13, fontWeight: '600' },
})
