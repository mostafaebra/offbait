import Icon from '../../shared/components/Icon/Icon'
import SocialLinks from '../../shared/components/SocialLinks/SocialLinks'
import { STORE } from '../../shared/config/store'
import { useTitle } from '../../shared/hooks/useTitle'
import ContactForm from './components/ContactForm/ContactForm'

export default function ContactPage() {
  useTitle('Contact')
  return (
    <div className="container narrow stack" style={{ paddingBlock: '18px 40px' }}>
      <p className="label">Contact</p>
      <h1>Get in touch.</h1>
      <p>Questions about an order, sizing or a collab? Send us a message and we’ll reply by email.</p>
      <p style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 600 }}><Icon name="mail" size={18} /> {STORE.supportEmail}</p>
      <SocialLinks />
      <ContactForm />
    </div>
  )
}
