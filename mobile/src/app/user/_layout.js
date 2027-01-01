import TabsLayout from '../../components/TabsLayout'

export default function UserTabs() {
  return (
    <TabsLayout
      tabs={[
        { name: 'index', title: 'Home', icon: 'home' },
        { name: 'history', title: 'Pickups', icon: 'time' },
        { name: 'schedule', title: 'Schedule', icon: 'add-circle' },
        { name: 'store', title: 'EcoStore', icon: 'bag-handle' },
        { name: 'resale', title: 'Resale', icon: 'pricetags' },
      ]}
    />
  )
}
