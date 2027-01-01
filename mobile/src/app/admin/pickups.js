import { useCallback, useState } from 'react'
import { getInspectors, getPickups } from '../../api/admin'
import HeaderActions from '../../components/HeaderActions'
import PickupCard from '../../components/PickupCard'
import { Skeleton } from '../../components/motion'
import { Chips, Empty, Notice, Screen, Select } from '../../components/ui'
import { useLoad } from '../../hooks/useLoad'
import { PICKUP_STATUS, STATE_OPTIONS } from '../../utils/constants'

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  ...Object.entries(PICKUP_STATUS).map(([id, { label }]) => ({ id, label })),
]
const STATES = [{ id: 'all', label: 'All states' }, ...STATE_OPTIONS]

export default function AdminPickups() {
  const [status, setStatus] = useState('all')
  const [state, setState] = useState('all')
  const [inspectorId, setInspectorId] = useState('all')

  const load = useCallback(async () => {
    const [pickups, inspectors] = await Promise.all([getPickups({ status, state, inspectorId }), getInspectors()])
    return {
      pickups: (pickups.pickups || []).reverse(),
      inspectors: [
        { id: 'all', label: 'All inspectors' },
        ...inspectors.inspectors.map((inspector) => ({ id: inspector._id, label: inspector.fullName })),
      ],
    }
  }, [status, state, inspectorId])
  const { data, error, loading, refreshing, refresh } = useLoad(load)

  return (
    <Screen
      title="Pickups"
      subtitle={data ? `${data.pickups.length} shown` : undefined}
      right={<HeaderActions />}
      refreshing={refreshing}
      onRefresh={refresh}
      list={{
        data: data?.pickups,
        renderItem: ({ item }) => <PickupCard pickup={item} />,
        ListHeaderComponent: (
          <>
            <Chips options={STATUS_FILTERS} value={status} onChange={setStatus} />
            <Select value={state} options={STATES} onChange={setState} placeholder="State" />
            <Select value={inspectorId} options={data?.inspectors || [{ id: 'all', label: 'All inspectors' }]} onChange={setInspectorId} placeholder="Inspector" />
            <Notice type="error" message={error} />
          </>
        ),
        ListHeaderComponentStyle: { gap: 12 },
        ListEmptyComponent: loading ? <Skeleton /> : !error && <Empty icon="cube-outline" title="No pickups match these filters" />,
      }}
    />
  )
}
