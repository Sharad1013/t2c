import { STATE_OPTIONS } from '../utils/constants'
import { digitsOnly } from '../utils/validation'
import { Input, Select } from './ui'

export default function AddressFields({ address, onChange }) {
  const set = (key) => (value) => onChange({ ...address, [key]: value })
  return (
    <>
      <Input label="Street address" value={address.street} onChangeText={set('street')} autoComplete="street-address" />
      <Input label="City" value={address.city} onChangeText={set('city')} hint="Pickups are matched to inspectors by city name, so check the spelling." />
      <Select label="State" value={address.state} options={STATE_OPTIONS} onChange={set('state')} placeholder="Select your state" />
      <Input
        label="Pincode"
        value={address.pincode}
        onChangeText={(text) => set('pincode')(digitsOnly(text))}
        keyboardType="number-pad"
        maxLength={6}
      />
    </>
  )
}
