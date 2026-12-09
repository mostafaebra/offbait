import Accordion from '../../../../shared/components/Accordion/Accordion'

export default function ProductInfo({ product }) {
  return (
    <div>
      {product.details.length > 0 && (
        <Accordion title="Product details" defaultOpen>
          <ul>{product.details.map((line, i) => <li key={i}>{line}</li>)}</ul>
        </Accordion>
      )}
      {product.size_fit && <Accordion title="Size & fit"><p>{product.size_fit}</p></Accordion>}
      {product.care && <Accordion title="Care"><p>{product.care}</p></Accordion>}
    </div>
  )
}
