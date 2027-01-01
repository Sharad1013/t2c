import { useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
import { ActivityIndicator, Switch, Text, View } from 'react-native'
import { toggleAvailability } from '../../api/inspector'
import { acceptPickup, getInspectorPickups } from '../../api/pickups'
import HeaderActions from '../../components/HeaderActions'
import { Appear, Skeleton } from '../../components/motion'
import { Badge, Button, Card, Notice, Screen, SectionTitle, StatCard, styles as ui, ViewMore } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationsContext'
import { useLoad } from '../../hooks/useLoad'
import { useViewMore } from '../../hooks/useViewMore'
import { colors, tint } from '../../theme'
import { INSPECTOR_STATUS, PICKUP_STATUS } from '../../utils/constants'
import { formatAddress, formatDate, formatDateTime, formatInr, vehicleLabel, wasteLabel } from '../../utils/formatters'

const STATUS_MESSAGES = {
  pending: 'Your application is waiting for review. Pull down to check for updates.',
  under_review: 'Our team is checking your documents.',
  rejected: 'Your application was not approved. Contact support for more details.',
  suspended: 'Your account is suspended. Contact support to resolve this.',
}

const wasteNames = (pickup) => pickup.wasteTypes?.map(wasteLabel).join(', ')

function PickupSummary({ pickup }) {
  return (
    <>
      <Text style={ui.title}>{wasteNames(pickup)}</Text>
      <Text style={ui.body}>{formatAddress(pickup.address)}</Text>
      {!!pickup.notes && <Text style={ui.muted}>Note: {pickup.notes}</Text>}
      {!!pickup.aiAnalysis?.estimatedWeightKg && (
        <Text style={ui.muted}>AI estimate: about {pickup.aiAnalysis.estimatedWeightKg} kg</Text>
      )}
    </>
  )
}

const lastChange = (pickup) => new Date(pickup.updatedAt || pickup.createdAt)

export default function InspectorHome() {
  const router = useRouter()
  const { user: inspector, setUser, refreshUser } = useAuth()
  const { items, refresh: refreshAlerts, markRead } = useNotifications()
  const [busy, setBusy] = useState('') // 'toggle', or the id of the alert being handled
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    const [pickups] = await Promise.all([getInspectorPickups(inspector._id), refreshUser(), refreshAlerts()])
    return {
      collecting: pickups.currentAssignedPickups?.[0],
      delivering: pickups.currentPickedUpPickups || [],
      past: [...(pickups.otherPickups || [])].sort((a, b) => lastChange(b) - lastChange(a)),
    }
  }, [inspector._id, refreshUser, refreshAlerts])
  const { data, error, setError, loading, refreshing, refresh, reload } = useLoad(load)
  const past = useViewMore(data?.past || [])

  const status = INSPECTOR_STATUS[inspector.status] || INSPECTOR_STATUS.pending
  const approved = inspector.status === 'approved'
  const online = approved && inspector.isAvailable
  const stats = inspector.stats || {}
  // alerts stay after another inspector takes the job, so only show the ones still open
  const requests = items.filter((item) => !item.isRead && item.pickup?.status === 'pending')

  const run = async (name, action) => {
    setBusy(name)
    setError('')
    setMessage('')
    try {
      await action()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  const toggle = () =>
    run('toggle', async () => {
      setUser((await toggleAvailability()).inspector)
    })

  const accept = (item) =>
    run(item._id, async () => {
      try {
        await acceptPickup(item.pickup._id)
        setMessage('Pickup accepted. Go to the address, then tap "Confirm pickup".')
        await markRead([item._id]).catch(() => {}) // the pickup is already ours
      } finally {
        await reload() // also removes the request when someone else was faster
      }
    })

  const openCheck = (pickup, mode) => {
    setMessage('')
    router.push({ pathname: '/pickup-check', params: { id: pickup._id, mode } })
  }

  return (
    <Screen
      title={`Hi, ${inspector.fullName?.split(' ')[0]}!`}
      subtitle="Inspector portal"
      right={<HeaderActions />}
      refreshing={refreshing}
      onRefresh={refresh}
    >
      <Notice type="success" message={message} onClose={() => setMessage('')} />
      <Notice type="error" message={error} onClose={() => setError('')} />

      <Card style={{ borderColor: tint(status.color, 0.35) }}>
        <Badge {...status} />
        {approved ? (
          <View style={ui.rowBetween}>
            <View style={ui.flex}>
              <Text style={ui.title}>{online ? "You're online" : "You're offline"}</Text>
              <Text style={ui.muted}>{online ? 'New requests appear below.' : 'Go online to see pickup requests.'}</Text>
            </View>
            {busy === 'toggle' ? (
              <ActivityIndicator color={colors.green} />
            ) : (
              <Switch
                value={online}
                onValueChange={toggle}
                accessibilityLabel="Online"
                trackColor={{ true: colors.greenButton, false: '#475569' }}
                thumbColor="#fff"
              />
            )}
          </View>
        ) : (
          <>
            <Text style={ui.body}>{STATUS_MESSAGES[inspector.status]}</Text>
            {!!inspector.rejectionReason && <Text style={ui.muted}>Reason: {inspector.rejectionReason}</Text>}
            <Button title="Contact support" icon="headset" variant="secondary" onPress={() => router.push('/support')} />
          </>
        )}
      </Card>

      {loading && <Skeleton />}

      {data?.collecting && (
        <>
          <SectionTitle>Current pickup</SectionTitle>
          <Card style={{ borderColor: tint(colors.blue, 0.5) }}>
            <PickupSummary pickup={data.collecting} />
            <Button title="Confirm pickup" icon="camera-outline" onPress={() => openCheck(data.collecting, 'collect')} />
          </Card>
        </>
      )}

      {data?.delivering.length > 0 && (
        <>
          <SectionTitle>To deliver</SectionTitle>
          {data.delivering.map((pickup) => (
            <Card key={pickup._id} style={{ borderColor: tint(colors.green, 0.5) }}>
              <PickupSummary pickup={pickup} />
              <Button title="Complete delivery" icon="checkmark-done" onPress={() => openCheck(pickup, 'deliver')} />
            </Card>
          ))}
        </>
      )}

      {online && data && (
        <>
          <SectionTitle>Pickup requests</SectionTitle>
          {requests.length === 0 ? (
            <Card>
              <Text style={ui.muted}>No open requests in {inspector.address?.city || 'your city'} right now.</Text>
            </Card>
          ) : (
            requests.map((item) => (
              <Card key={item._id}>
                <PickupSummary pickup={item.pickup} />
                <Text style={ui.hint}>Requested {formatDateTime(item.createdAt)}</Text>
                {data.collecting ? (
                  <Text style={ui.muted}>Finish your current pickup before accepting this one.</Text>
                ) : (
                  <View style={ui.row}>
                    <Button
                      title="Skip"
                      variant="secondary"
                      disabled={!!busy}
                      onPress={() => run(item._id, () => markRead([item._id]))}
                    />
                    <Button
                      title="Accept"
                      style={ui.flex}
                      disabled={!!busy}
                      loading={busy === item._id}
                      onPress={() => accept(item)}
                    />
                  </View>
                )}
              </Card>
            ))
          )}
        </>
      )}

      <SectionTitle>Your work</SectionTitle>
      <View style={ui.statGrid}>
        <StatCard icon="cube-outline" label="Pickups" value={stats.totalPickups || 0} note={`${stats.completedPickups || 0} delivered`} color={colors.blue} />
        <StatCard icon="wallet-outline" label="Earnings" value={stats.totalEarnings || 0} format={formatInr} note="Recorded so far" color={colors.coin} />
        <StatCard icon="star-outline" label="Rating" value={stats.rating ? stats.rating.toFixed(1) : '—'} note={`${stats.totalRatings || 0} reviews`} />
        <StatCard icon="bicycle-outline" label="Vehicle" value={vehicleLabel(inspector.vehicle?.type)} note={inspector.vehicle?.registrationNumber || 'No number added'} color={colors.purple} />
      </View>

      {past.shown.length > 0 && (
        <>
          <SectionTitle>Past pickups</SectionTitle>
          {past.shown.map((pickup, index) => (
            <Appear key={pickup._id} index={index}>
              <Card>
                <View style={ui.rowBetween}>
                  <Text style={[ui.title, ui.flex]}>{wasteNames(pickup)}</Text>
                  <Badge {...PICKUP_STATUS[pickup.status]} />
                </View>
                <Text style={ui.muted}>
                  {pickup.address?.city} · {formatDate(pickup.deliveredAt || pickup.createdAt)}
                </Text>
              </Card>
            </Appear>
          ))}
          <ViewMore remaining={past.remaining} onPress={past.viewMore} />
        </>
      )}
    </Screen>
  )
}
