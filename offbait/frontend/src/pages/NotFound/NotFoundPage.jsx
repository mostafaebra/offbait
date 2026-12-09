import Button from '../../shared/components/Button/Button'
import ErrorAlert from '../../shared/components/ErrorAlert/ErrorAlert'
import { useTitle } from '../../shared/hooks/useTitle'
import LostCat from './components/LostCat/LostCat'
import { NOT_FOUND } from './resources/texts'

export default function NotFoundPage() {
  useTitle('Page not found')
  return (
    <div className="container narrow stack" style={{ paddingBlock: '48px 72px', alignItems: 'center', textAlign: 'center' }}>
      <LostCat />
      <ErrorAlert error={NOT_FOUND} />
      <Button to="/shop" arrow>Back to the collection</Button>
    </div>
  )
}
