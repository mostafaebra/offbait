import { Link } from 'react-router'
import Accordion from '../../shared/components/Accordion/Accordion'
import Button from '../../shared/components/Button/Button'
import Icon from '../../shared/components/Icon/Icon'
import { useTitle } from '../../shared/hooks/useTitle'
import Facts from './components/Facts/Facts'
import { POLICY_LINKS, SECTIONS } from './resources/content'
import styles from './ShippingPage.module.css'

export default function ShippingPage() {
  useTitle('Shipping & returns')
  return (
    <div className="container narrow stack" style={{ paddingBlock: '18px 40px' }}>
      <p className="label">Help</p>
      <h1>Shipping &amp; returns</h1>
      <p>Everything about getting your order to you — and what to do if it doesn’t fit.</p>
      <Facts />
      <div>
        {SECTIONS.map(([title, text], i) => <Accordion key={title} title={title} defaultOpen={i === 0}><p>{text}</p></Accordion>)}
      </div>
      <p className="label">Store policies</p>
      <nav>
        {POLICY_LINKS.map(([slug, text]) => (
          <Link key={slug} to={`/policies/${slug}`} className={styles.policy}>{text}<Icon name="arrowRight" size={16} /></Link>
        ))}
      </nav>
      <section className={styles.ask}>
        <p><strong>Still have a question?</strong></p>
        <Button to="/contact" variant="onDark">Contact us</Button>
      </section>
    </div>
  )
}
