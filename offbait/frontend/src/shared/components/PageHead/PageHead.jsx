import styles from './PageHead.module.css'

/** A page title with its main action beside it. */
export default function PageHead({ title, children }) {
  return (
    <div className={styles.head}>
      <h1>{title}</h1>
      {children}
    </div>
  )
}
