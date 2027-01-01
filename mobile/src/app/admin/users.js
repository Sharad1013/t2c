import { useCallback, useMemo, useState } from 'react'
import { Text, View } from 'react-native'
import { deleteUser, getUsers } from '../../api/admin'
import HeaderActions from '../../components/HeaderActions'
import { Skeleton } from '../../components/motion'
import { Badge, Button, Card, Empty, InfoRow, Input, Notice, Screen, styles as ui } from '../../components/ui'
import { useLoad } from '../../hooks/useLoad'
import { colors } from '../../theme'
import { confirmAction } from '../../utils/dialogs'
import { formatAddress, formatDate, fullName } from '../../utils/formatters'

export default function AdminUsers() {
  const [search, setSearch] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [message, setMessage] = useState('')
  const load = useCallback(async () => (await getUsers()).users.reverse(), [])
  const { data, setData, error, setError, loading, refreshing, refresh } = useLoad(load)

  const users = useMemo(() => {
    const words = search.trim().toLowerCase()
    return (data || []).filter((user) =>
      [fullName(user), user.email, user.phone, user.address?.city].some((text) => text?.toLowerCase().includes(words))
    )
  }, [data, search])

  const remove = async (user) => {
    const confirmed = await confirmAction({
      title: 'Delete this user?',
      message: `${fullName(user)} (${user.email}) will be permanently deleted. This can't be undone.`,
      confirmLabel: 'Delete',
      destructive: true,
    })
    if (!confirmed) return
    setDeletingId(user._id)
    setError('')
    try {
      await deleteUser(user._id)
      setData((prev) => prev.filter((item) => item._id !== user._id))
      setMessage(`${fullName(user)} was deleted.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <Screen
      title="Users"
      subtitle={data ? `${data.length} accounts` : undefined}
      right={<HeaderActions />}
      refreshing={refreshing}
      onRefresh={refresh}
      list={{
        data: users,
        extraData: deletingId,
        renderItem: ({ item }) => (
          <Card>
            <View style={ui.rowBetween}>
              <Text style={[ui.title, ui.flex]}>{fullName(item)}</Text>
              {item.role === 'admin' && <Badge label="Admin" color={colors.purple} />}
            </View>
            <Text style={ui.muted}>
              {item.email} · {item.phone}
            </Text>
            <Text style={ui.muted}>{formatAddress(item.address)}</Text>
            <InfoRow label="Coins" value={item.trashCoins} />
            <InfoRow label="Pickups" value={item.totalPickups} />
            <InfoRow label="Joined" value={formatDate(item.createdAt)} />
            {item.role !== 'admin' && (
              <Button title="Delete user" icon="trash-outline" variant="secondary" loading={deletingId === item._id} onPress={() => remove(item)} />
            )}
          </Card>
        ),
        ListHeaderComponent: (
          <>
            <Input placeholder="Search name, email, phone or city" value={search} onChangeText={setSearch} autoCapitalize="none" accessibilityLabel="Search users" />
            <Notice type="success" message={message} onClose={() => setMessage('')} />
            <Notice type="error" message={error} />
          </>
        ),
        ListHeaderComponentStyle: { gap: 12 },
        ListEmptyComponent: loading ? <Skeleton /> : !error && <Empty icon="people-outline" title="No users found" />,
      }}
    />
  )
}
