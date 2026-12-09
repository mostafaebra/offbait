import { useParams } from 'react-router'
import ProductEditor from './components/ProductEditor/ProductEditor'

/** Both "new product" and "edit product". */
export default function AdminProductEditPage() {
  const { id } = useParams()
  return <ProductEditor key={id ?? 'new'} id={id ? Number(id) : null} />
}
