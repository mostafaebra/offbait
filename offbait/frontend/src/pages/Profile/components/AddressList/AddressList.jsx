import { useState } from 'react'
import { toApiError } from '../../../../shared/api/errors'
import Button from '../../../../shared/components/Button/Button'
import ErrorAlert from '../../../../shared/components/ErrorAlert/ErrorAlert'
import { deleteAddress } from '../../resources/api'
import AddressForm from '../AddressForm/AddressForm'
import styles from './AddressList.module.css'

export default function AddressList({ addresses, onChange }) {
  const [editing, setEditing] = useState(null) // null | 'new' | address
  const [error, setError] = useState(null)

  const remove = async (id) => {
    if (!window.confirm('Delete this address?')) return
    setError(null)
    try {
      onChange(await deleteAddress(id))
    } catch (caught) {
      setError(toApiError(caught))
    }
  }
  const saved = (profile) => {
    setEditing(null)
    onChange(profile)
  }

  return (
    <div className="stack">
      <h2>Addresses</h2>
      <ErrorAlert error={error} />
      {addresses.map((a) => (
        <article key={a.id} className="card">
          {a.is_default && <p className="label">Default</p>}
          <address className={styles.address}>{a.full_name}<br />{a.street}<br />{a.city}, {a.country}<br />{a.phone}</address>
          <div className={styles.actions}>
            <button type="button" className="textLink" onClick={() => setEditing(a)}>Edit</button>
            <button type="button" className="textLink" onClick={() => remove(a.id)}>Delete</button>
          </div>
        </article>
      ))}
      {!addresses.length && <p className="muted">No address saved yet.</p>}
      {editing ? (
        <AddressForm key={editing.id ?? 'new'} address={editing === 'new' ? null : editing} onSaved={saved} onCancel={() => setEditing(null)} />
      ) : <Button variant="secondary" onClick={() => setEditing('new')}>Add address</Button>}
    </div>
  )
}
