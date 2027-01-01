import { useRouter } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { getLiveListings, getMyListings } from '../api/resale'
import HeaderActions from '../components/HeaderActions'
import ListingCard from '../components/ListingCard'
import { Skeleton } from '../components/motion'
import { Button, Chips, Empty, Input, Notice, Screen, Select } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useLoad } from '../hooks/useLoad'
import { RESALE_CATEGORIES, TAG_FILTERS } from '../utils/constants'
import { titleCase } from '../utils/formatters'

const VIEWS = [
  { id: 'browse', label: 'Browse' },
  { id: 'mine', label: 'My listings' },
]
const CATEGORY_OPTIONS = [
  { id: 'all', label: 'All categories' },
  ...RESALE_CATEGORIES.map((id) => ({ id, label: titleCase(id) })),
]

// shown to households and inspectors; only households can list items
export default function ResaleScreen() {
  const router = useRouter()
  const { role } = useAuth()
  const [view, setView] = useState('browse')
  const [tag, setTag] = useState('all')
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const mine = view === 'mine'

  const load = useCallback(async () => {
    const items = mine ? (await getMyListings()).allResaleProducts : (await getLiveListings()).products
    return { mine, items }
  }, [mine])
  const { data, error, loading, refreshing, refresh } = useLoad(load)
  const ready = data?.mine === mine // the other view's items may still be in memory

  const listings = useMemo(() => {
    if (!ready) return []
    const words = search.trim().toLowerCase()
    return data.items.filter(
      (item) =>
        (tag === 'all' || item.tag === tag) &&
        (category === 'all' || item.aiAnalysis?.category === category) &&
        [item.name, item.brand, item.description].some((text) => text?.toLowerCase().includes(words))
    )
  }, [data, ready, tag, category, search])

  return (
    <Screen
      title="Resale Store"
      subtitle="Buy or rent pre-loved items"
      right={<HeaderActions />}
      refreshing={refreshing}
      onRefresh={refresh}
      list={{
        data: listings,
        renderItem: ({ item }) => (
          <ListingCard listing={item} showStatus={mine} onPress={() => router.push(`/resale/${item._id}`)} />
        ),
        ListHeaderComponent: (
          <>
            {role === 'user' && (
              <>
                <Button title="List an item" icon="add" onPress={() => router.push('/resale/new')} />
                <Chips options={VIEWS} value={view} onChange={setView} />
              </>
            )}
            <Input placeholder="Search items" value={search} onChangeText={setSearch} accessibilityLabel="Search items" />
            <Chips options={TAG_FILTERS} value={tag} onChange={setTag} />
            <Select value={category} options={CATEGORY_OPTIONS} onChange={setCategory} placeholder="Category" />
            <Notice type="error" message={error} />
          </>
        ),
        ListHeaderComponentStyle: { gap: 12 },
        ListEmptyComponent:
          loading || (!ready && !error) ? (
            <Skeleton />
          ) : !error && (
            <Empty
              icon="pricetags-outline"
              title={mine ? 'You have no listings here' : 'No items found'}
              message={mine ? 'List something you no longer need.' : 'Try another filter, or check back soon.'}
            />
          ),
      }}
    />
  )
}
