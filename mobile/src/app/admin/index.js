import { Image } from 'expo-image'
import { useCallback, useMemo, useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { getInspectors, setInspectorStatus } from '../../api/admin'
import HeaderActions from '../../components/HeaderActions'
import { Skeleton } from '../../components/motion'
import { Badge, Button, Card, Chips, Empty, InfoRow, Loading, Notice, Screen, Select, styles as ui } from '../../components/ui'
import { useLoad } from '../../hooks/useLoad'
import { colors } from '../../theme'
import { INSPECTOR_STATUS } from '../../utils/constants'
import { confirmAction } from '../../utils/dialogs'
import { formatAddress, formatDate, formatInr, vehicleLabel } from '../../utils/formatters'

const STATUSES = Object.entries(INSPECTOR_STATUS).map(([id, { label }]) => ({ id, label }))
const FILTERS = [{ id: 'all', label: 'All' }, ...STATUSES]
const NEXT_STATUSES = STATUSES.filter((status) => status.id !== 'pending') // the backend doesn't allow going back to pending

const getDocuments = (inspector) =>
  [
    ['Aadhaar front', inspector.kyc?.aadhaar?.frontImage],
    ['Aadhaar back', inspector.kyc?.aadhaar?.backImage],
    ['PAN card', inspector.kyc?.pan?.image],
    ['Registration', inspector.vehicle?.rcImage],
  ].filter(([, uri]) => uri)

function InspectorCard({ inspector, open, onToggle, onStatus, onDocument, updating }) {
  const documents = getDocuments(inspector)
  return (
    <Card>
      <View style={ui.rowBetween}>
        <Text style={[ui.title, ui.flex]}>{inspector.fullName}</Text>
        <Badge {...(INSPECTOR_STATUS[inspector.status] || INSPECTOR_STATUS.pending)} />
      </View>
      <Text style={ui.muted}>
        {inspector.address?.city || '—'} · {vehicleLabel(inspector.vehicle?.type)} · applied {formatDate(inspector.createdAt)}
      </Text>

      {open && (
        <>
          <InfoRow label="Email" value={inspector.email} />
          <InfoRow label="Phone" value={inspector.phone} />
          <InfoRow label="Date of birth" value={formatDate(inspector.dateOfBirth)} />
          <InfoRow label="Address" value={formatAddress(inspector.address)} />
          <InfoRow label="Aadhaar" value={inspector.kyc?.aadhaar?.number || 'Not given'} />
          <InfoRow label="PAN" value={inspector.kyc?.pan?.number || 'Not given'} />
          <InfoRow label="Vehicle number" value={inspector.vehicle?.registrationNumber || 'Not given'} />
          <InfoRow label="Delivered pickups" value={inspector.stats?.completedPickups || 0} />
          <InfoRow label="Earnings recorded" value={formatInr(inspector.stats?.totalEarnings || 0)} />
          {documents.length > 0 ? (
            <View style={ui.rowWrap}>
              {documents.map(([label, uri]) => (
                <Pressable key={label} onPress={() => onDocument({ label, uri })} accessibilityRole="button" accessibilityLabel={`Open ${label}`}>
                  <Image transition={250} source={{ uri }} style={styles.document} contentFit="cover" />
                  <Text style={ui.hint}>{label}</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <Text style={ui.hint}>No document photos uploaded.</Text>
          )}
          {updating ? (
            <Loading label="Updating status…" />
          ) : (
            <Select label="Change status" value={inspector.status} options={NEXT_STATUSES} placeholder="Choose a status" onChange={(status) => onStatus(inspector, status)} />
          )}
        </>
      )}
      <Button title={open ? 'Hide details' : 'Review'} variant="secondary" onPress={onToggle} />
    </Card>
  )
}

export default function AdminInspectors() {
  const [filter, setFilter] = useState('all')
  const [openId, setOpenId] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)
  const [document, setDocument] = useState(null)
  const [message, setMessage] = useState('')
  const load = useCallback(async () => (await getInspectors()).inspectors.reverse(), [])
  const { data, setData, error, setError, loading, refreshing, refresh } = useLoad(load)

  const inspectors = useMemo(
    () => (data || []).filter((inspector) => filter === 'all' || inspector.status === filter),
    [data, filter]
  )

  const changeStatus = async (inspector, status) => {
    if (status === inspector.status) return
    const { label } = INSPECTOR_STATUS[status]
    const confirmed = await confirmAction({
      title: `Change to ${label}?`,
      message: `${inspector.fullName}'s status will change from ${INSPECTOR_STATUS[inspector.status].label} to ${label}.`,
      confirmLabel: 'Change',
      destructive: ['rejected', 'suspended'].includes(status),
    })
    if (!confirmed) return

    setUpdatingId(inspector._id)
    setError('')
    try {
      const { updatedInspectorStatus } = await setInspectorStatus(inspector._id, status)
      setData((prev) => prev.map((item) => (item._id === inspector._id ? updatedInspectorStatus : item)))
      setMessage(`${inspector.fullName} is now ${label.toLowerCase()}.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <>
      <Screen
        title="Inspectors"
        subtitle="Review applications"
        right={<HeaderActions />}
        refreshing={refreshing}
        onRefresh={refresh}
        list={{
          data: inspectors,
          extraData: [openId, updatingId],
          renderItem: ({ item }) => (
            <InspectorCard
              inspector={item}
              open={openId === item._id}
              updating={updatingId === item._id}
              onToggle={() => setOpenId(openId === item._id ? null : item._id)}
              onStatus={changeStatus}
              onDocument={setDocument}
            />
          ),
          ListHeaderComponent: (
            <>
              <Chips options={FILTERS} value={filter} onChange={setFilter} />
              <Notice type="success" message={message} onClose={() => setMessage('')} />
              <Notice type="error" message={error} />
            </>
          ),
          ListHeaderComponentStyle: { gap: 12 },
          ListEmptyComponent: loading ? <Skeleton /> : !error && <Empty icon="shield-checkmark-outline" title="No inspectors here" />,
        }}
      />
      <Modal visible={!!document} transparent animationType="fade" onRequestClose={() => setDocument(null)}>
        <Pressable style={styles.viewer} onPress={() => setDocument(null)} accessibilityLabel="Close document">
          {document && <Image transition={250} source={{ uri: document.uri }} style={styles.full} contentFit="contain" accessibilityLabel={document.label} />}
          <Text style={ui.body}>{document?.label} · tap to close</Text>
        </Pressable>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  document: { width: 96, height: 68, borderRadius: 10, backgroundColor: colors.raised },
  viewer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 16, backgroundColor: 'rgba(0,0,0,0.94)' },
  full: { width: '100%', height: '80%' },
})
