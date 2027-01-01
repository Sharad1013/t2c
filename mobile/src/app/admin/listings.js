import { useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
import { getAdminListings } from '../../api/admin'
import HeaderActions from '../../components/HeaderActions'
import ListingCard from '../../components/ListingCard'
import { Skeleton } from '../../components/motion'
import { Chips, Empty, Notice, Screen } from '../../components/ui'
import { useLoad } from '../../hooks/useLoad'
import { RESALE_STATUS } from '../../utils/constants'

const FILTERS = [
  { id: 'all', label: 'All' },
  ...Object.entries(RESALE_STATUS).map(([id, { label }]) => ({ id, label })),
]

export default function AdminListings() {
  const router = useRouter()
  const [status, setStatus] = useState('pending_review')
  const load = useCallback(async () => (await getAdminListings(status)).resaleProducts, [status])
  const { data, error, loading, refreshing, refresh } = useLoad(load)

  return (
    <Screen
      title="Resale"
      subtitle="Review and price listings"
      right={<HeaderActions />}
      refreshing={refreshing}
      onRefresh={refresh}
      list={{
        data,
        renderItem: ({ item }) => (
          <ListingCard listing={item} showStatus onPress={() => router.push({ pathname: '/review-listing', params: { id: item._id } })} />
        ),
        ListHeaderComponent: (
          <>
            <Chips options={FILTERS} value={status} onChange={setStatus} />
            <Notice type="error" message={error} />
          </>
        ),
        ListHeaderComponentStyle: { gap: 12 },
        ListEmptyComponent: loading ? <Skeleton /> : !error && <Empty icon="pricetags-outline" title="No listings here" />,
      }}
    />
  )
}
