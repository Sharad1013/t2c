import { useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { cancelPickup, getPickupHistory } from '../../api/pickups'
import HeaderActions from '../../components/HeaderActions'
import PickupCard from '../../components/PickupCard'
import { Skeleton } from '../../components/motion'
import { Button, Chips, Empty, Notice, Screen } from '../../components/ui'
import { useLoad } from '../../hooks/useLoad'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'done', label: 'Completed' },
]
const isDone = (pickup) => ['picked_up', 'delivered', 'cancelled'].includes(pickup.status)

export default function History() {
  const router = useRouter()
  const { created } = useLocalSearchParams()
  const [filter, setFilter] = useState('all')
  const [message, setMessage] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  const load = useCallback(async () => (await getPickupHistory()).pickups.reverse(), [])
  const { data, setData, error, setError, loading, refreshing, refresh } = useLoad(load)

  useEffect(() => {
    if (created) setMessage('Pickup requested. Inspectors in your city have been alerted.')
  }, [created])

  const pickups = useMemo(
    () => (data || []).filter((pickup) => filter === 'all' || isDone(pickup) === (filter === 'done')),
    [data, filter]
  )

  // there are only 10 seconds to cancel, so this does not ask again
  const cancel = async (pickup) => {
    setCancellingId(pickup._id)
    try {
      await cancelPickup(pickup._id)
      setData((prev) => prev.filter((item) => item._id !== pickup._id))
      setMessage('Pickup cancelled.')
    } catch (err) {
      setError(err.message)
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <Screen
      title="Your pickups"
      right={<HeaderActions />}
      refreshing={refreshing}
      onRefresh={refresh}
      list={{
        data: pickups,
        renderItem: ({ item }) => <PickupCard pickup={item} onCancel={cancel} cancelling={cancellingId === item._id} />,
        ListHeaderComponent: (
          <>
            <Chips options={FILTERS} value={filter} onChange={setFilter} />
            <Notice type="success" message={message} onClose={() => setMessage('')} />
            <Notice type="error" message={error} />
          </>
        ),
        ListHeaderComponentStyle: { gap: 12 },
        ListEmptyComponent: loading ? (
          <Skeleton />
        ) : !error && (
          <Empty
            icon="cube-outline"
            title="No pickups here"
            message="Your requests will show up here."
            action={<Button title="Schedule a pickup" onPress={() => router.navigate('/user/schedule')} />}
          />
        ),
      }}
    />
  )
}
