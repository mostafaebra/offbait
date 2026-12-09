import Icon from '../Icon/Icon'
import Sheet from '../Sheet/Sheet'
import styles from './SizeGuideSheet.module.css'

const COLUMNS = [['chest', 'Chest'], ['length', 'Length'], ['shoulder', 'Shoulder'], ['sleeve', 'Sleeve']]
const HOW = [['Chest', 'Armpit to armpit, laid flat'], ['Length', 'Top of shoulder to hem'],
  ['Shoulder', 'Seam to seam across the back'], ['Sleeve', 'Shoulder seam to cuff']]

export default function SizeGuideSheet({ product, sizes, onClose }) {
  return (
    <Sheet title="Size guide" onClose={onClose}>
      <div className="stack">
        <p>{product.name} · measured flat. Compare with a tee you already own.</p>
        <div className={styles.scroll}>
          <table className={styles.table}>
            <thead><tr><th>Size</th>{COLUMNS.map(([k, label]) => <th key={k}>{label}</th>)}</tr></thead>
            <tbody>
              {sizes.map((size) => (
                <tr key={size}>
                  <th scope="row">{size}</th>
                  {/* "—" until real measurements exist: no guessed numbers. */}
                  {COLUMNS.map(([k]) => <td key={k}>{product.size_chart?.[size]?.[k] ?? '—'}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.unit}><Icon name="ruler" size={16} /> All measurements are in centimeters.</p>
        <dl className={styles.how}>
          {HOW.map(([term, text]) => <div key={term}><dt className="label">{term}</dt><dd>{text}</dd></div>)}
        </dl>
      </div>
    </Sheet>
  )
}
