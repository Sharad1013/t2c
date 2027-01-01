import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import { useCallback } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { getAdminProducts } from '../../api/admin'
import HeaderActions from '../../components/HeaderActions'
import { Skeleton } from '../../components/motion'
import { Badge, Button, Card, Empty, Notice, Screen, styles as ui } from '../../components/ui'
import { useLoad } from '../../hooks/useLoad'
import { colors } from '../../theme'
import { formatInr } from '../../utils/formatters'

export default function AdminProducts() {
  const router = useRouter()
  const load = useCallback(async () => (await getAdminProducts()).allProducts.reverse(), [])
  const { data, error, loading, refreshing, refresh } = useLoad(load)

  return (
    <Screen
      title="EcoStore"
      subtitle="Manage products"
      right={<HeaderActions />}
      refreshing={refreshing}
      onRefresh={refresh}
      list={{
        data,
        renderItem: ({ item }) => (
          <Card onPress={() => router.push({ pathname: '/product-form', params: { id: item._id } })} label={`Edit ${item.name}`}>
            <View style={ui.row}>
              <Image transition={250} source={{ uri: item.imageUrls?.[0] }} style={styles.photo} contentFit="cover" />
              <View style={[ui.flex, { gap: 4 }]}>
                <Text style={ui.title}>{item.name}</Text>
                <Text style={ui.body}>
                  {formatInr(item.discountedPrice)} · {item.maxCoinPercent}% in coins
                </Text>
                <View style={ui.rowWrap}>
                  <Badge label={`${item.stock} in stock`} color={item.stock ? colors.green : colors.red} />
                  {!item.isActive && <Badge label="Hidden" />}
                </View>
              </View>
            </View>
          </Card>
        ),
        ListHeaderComponent: (
          <>
            <Button title="Add a product" icon="add" onPress={() => router.push('/product-form')} />
            <Notice type="error" message={error} />
          </>
        ),
        ListHeaderComponentStyle: { gap: 12 },
        ListEmptyComponent: loading ? <Skeleton /> : !error && <Empty icon="bag-handle-outline" title="No products yet" />,
      }}
    />
  )
}

const styles = StyleSheet.create({ photo: { width: 80, height: 80, borderRadius: 14, backgroundColor: colors.raised } })
