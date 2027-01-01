import TabsLayout from '../../components/TabsLayout'
import { useNotifications } from '../../context/NotificationsContext'

export default function InspectorTabs() {
  const { unreadCount } = useNotifications()
  return (
    <TabsLayout
      tabs={[
        { name: 'index', title: 'Home', icon: 'home' },
        { name: 'alerts', title: 'Alerts', icon: 'notifications', badge: unreadCount },
        { name: 'store', title: 'EcoStore', icon: 'bag-handle' },
        { name: 'resale', title: 'Resale', icon: 'pricetags' },
        { name: 'profile', title: 'Profile', icon: 'person' },
      ]}
    />
  )
}
