import { Link } from 'react-router'
import Icon from '../../shared/components/Icon/Icon'
import OrderCard from '../../shared/components/OrderCard/OrderCard'
import PageState from '../../shared/components/PageState/PageState'
import { useAsync } from '../../shared/hooks/useAsync'
import { useTitle } from '../../shared/hooks/useTitle'
import AccountMenu from './components/AccountMenu/AccountMenu'
import DefaultAddress from './components/DefaultAddress/DefaultAddress'
import { loadOverview } from './resources/api'
import styles from './AccountPage.module.css'

export default function AccountPage() {
  useTitle('My account')
  const { data, error, reload } = useAsync(loadOverview, 'overview')
  if (!data) return <PageState error={error} onRetry={reload} />
  return (
    <div className={`container narrow stack ${styles.page}`}>
      <header>
        <p className="label">My account</p>
        <h1>Hey, {data.user.first_name || 'there'}.</h1>
        <p className="muted">{data.user.email}</p>
      </header>
      <AccountMenu />
      <div className={styles.head}>
        <h2>Recent orders</h2>
        <Link to="/account/orders" className="label">All <Icon name="arrowRight" size={14} /></Link>
      </div>
      {data.recent_orders.length
        ? data.recent_orders.map((order) => <OrderCard key={order.number} order={order} />)
        : <p>No orders yet — your first catch is waiting.</p>}
      <DefaultAddress address={data.default_address} />
    </div>
  )
}
