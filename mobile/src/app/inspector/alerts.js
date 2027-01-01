import { useState } from 'react'
import { Text, View } from 'react-native'
import HeaderActions from '../../components/HeaderActions'
import { Badge, Button, Card, Empty, Notice, Screen, styles as ui, ViewMore } from '../../components/ui'
import { useNotifications } from '../../context/NotificationsContext'
import { useViewMore } from '../../hooks/useViewMore'
import { colors, tint } from '../../theme'
import { PICKUP_STATUS } from '../../utils/constants'
import { formatDateTime } from '../../utils/formatters'

export default function Alerts() {
  const { items, unreadCount, error, refresh, markRead } = useNotifications()
  const { shown, remaining, viewMore } = useViewMore(items)
  const [refreshing, setRefreshing] = useState(false)
  const [marking, setMarking] = useState(false)
  const [actionError, setActionError] = useState('')

  const pullRefresh = async () => {
    setRefreshing(true)
    await refresh()
    setRefreshing(false)
  }

  const markAll = async () => {
    setMarking(true)
    setActionError('')
    try {
      await markRead()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setMarking(false)
    }
  }

  return (
    <Screen
      title="Alerts"
      subtitle={unreadCount ? `${unreadCount} new` : 'You are all caught up'}
      right={<HeaderActions />}
      refreshing={refreshing}
      onRefresh={pullRefresh}
      list={{
        data: shown,
        renderItem: ({ item }) => (
          <Card style={!item.isRead && { borderColor: tint(colors.green, 0.5) }}>
            <Text style={item.isRead ? ui.body : ui.title}>{item.message}</Text>
            <View style={ui.rowBetween}>
              <Text style={ui.hint}>{formatDateTime(item.createdAt)}</Text>
              {item.pickup ? <Badge {...PICKUP_STATUS[item.pickup.status]} /> : <Badge label="Cancelled" />}
            </View>
          </Card>
        ),
        ListHeaderComponent: (
          <>
            <Notice type="error" message={actionError || error} />
            {unreadCount > 0 && (
              <>
                <Button title="Mark all as read" variant="secondary" loading={marking} onPress={markAll} />
                <Text style={ui.hint}>Open requests you mark as read also leave your home screen.</Text>
              </>
            )}
          </>
        ),
        ListHeaderComponentStyle: { gap: 12 },
        ListFooterComponent: <ViewMore remaining={remaining} onPress={viewMore} />,
        ListEmptyComponent: !error && <Empty icon="notifications-outline" title="No alerts yet" message="New pickup requests in your city will show up here." />,
      }}
    />
  )
}
