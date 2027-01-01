import TabsLayout from '../../components/TabsLayout'

export default function AdminTabs() {
  return (
    <TabsLayout
      tabs={[
        { name: 'index', title: 'Inspectors', icon: 'shield-checkmark' },
        { name: 'users', title: 'Users', icon: 'people' },
        { name: 'pickups', title: 'Pickups', icon: 'cube' },
        { name: 'products', title: 'EcoStore', icon: 'bag-handle' },
        { name: 'listings', title: 'Resale', icon: 'pricetags' },
      ]}
    />
  )
}
