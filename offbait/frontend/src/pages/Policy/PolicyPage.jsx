import { useParams } from 'react-router'
import { useTitle } from '../../shared/hooks/useTitle'
import NotFoundPage from '../NotFound/NotFoundPage'
import PolicyText from './components/PolicyText/PolicyText'
import { POLICIES } from './resources/policies'

export default function PolicyPage() {
  const { policy } = useParams()
  const [title, text] = Object.hasOwn(POLICIES, policy) ? POLICIES[policy] : []
  useTitle(title)
  if (!title) return <NotFoundPage />
  return <PolicyText title={title} text={text} />
}
