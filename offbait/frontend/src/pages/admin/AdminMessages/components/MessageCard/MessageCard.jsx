import { formatDate } from '../../../../../shared/lib/format'
import styles from './MessageCard.module.css'

export default function MessageCard({ message }) {
  const address = encodeURIComponent(message.email).replace('%40', '@')
  const reply = `mailto:${address}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`
  return (
    <article className="card stack">
      <div className={styles.head}>
        <strong>{message.subject}</strong>
        <span className="muted">{formatDate(message.created_at)}</span>
      </div>
      <p className={styles.from}>{message.full_name} · {message.email}</p>
      <p className={styles.body}>{message.message}</p>
      <a href={reply} className={`textLink ${styles.reply}`}>Reply by email</a>
    </article>
  )
}
