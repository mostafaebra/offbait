import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import PageState from '../../shared/components/PageState/PageState'
import { useAsync } from '../../shared/hooks/useAsync'
import { useTitle } from '../../shared/hooks/useTitle'
import AddressList from './components/AddressList/AddressList'
import NameForm from './components/NameForm/NameForm'
import { loadProfile } from './resources/api'

export default function ProfilePage() {
  useTitle('Profile')
  const { data, error, reload } = useAsync(loadProfile, 'profile')
  const [profile, setProfile] = useState(null)
  useEffect(() => setProfile(data), [data])
  if (!profile) return <PageState error={error} onRetry={reload} />
  return (
    <div className="container narrow stack" style={{ paddingBlock: '18px 48px' }}>
      <p className="label"><Link to="/account">My account</Link> / Profile</p>
      <h1>Profile &amp; addresses</h1>
      <NameForm user={profile.user} />
      <AddressList addresses={profile.addresses} onChange={setProfile} />
    </div>
  )
}
