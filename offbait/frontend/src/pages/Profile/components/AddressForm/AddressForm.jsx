import Button from '../../../../shared/components/Button/Button'
import ErrorAlert from '../../../../shared/components/ErrorAlert/ErrorAlert'
import TextField from '../../../../shared/components/TextField/TextField'
import { useForm } from '../../../../shared/hooks/useForm'
import { saveAddress } from '../../resources/api'

const EMPTY = { full_name: '', phone: '', street: '', city: '', country: 'Egypt', is_default: false }

export default function AddressForm({ address, onSaved, onCancel }) {
  const form = useForm(address ?? EMPTY, async (values) => onSaved(await saveAddress(values)))
  const isDefault = form.field('is_default')
  return (
    <form className="card stack" onSubmit={form.submit} noValidate>
      <h3>{address ? 'Edit address' : 'New address'}</h3>
      <TextField label="Full name" autoComplete="name" maxLength={120} {...form.field('full_name')} />
      <TextField label="Phone" type="tel" autoComplete="tel" maxLength={20} {...form.field('phone')} />
      <TextField label="Street address" autoComplete="street-address" maxLength={200} {...form.field('street')} />
      <TextField label="City" autoComplete="address-level2" maxLength={120} {...form.field('city')} />
      <TextField label="Country" autoComplete="country-name" maxLength={120} {...form.field('country')} />
      <label><input type="checkbox" name="is_default" checked={isDefault.value} onChange={isDefault.onChange} /> Use as my default</label>
      <ErrorAlert error={form.error} />
      <Button type="submit" loading={form.busy}>Save address</Button>
      <Button variant="secondary" onClick={onCancel}>Cancel</Button>
    </form>
  )
}
