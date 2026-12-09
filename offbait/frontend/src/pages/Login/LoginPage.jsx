import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../app/providers/AuthProvider'
import Icon from '../../shared/components/Icon/Icon'
import { useTitle } from '../../shared/hooks/useTitle'
import CodeStep from './components/CodeStep/CodeStep'
import EmailStep from './components/EmailStep/EmailStep'
import styles from './LoginPage.module.css'

export default function LoginPage() {
  useTitle('Sign in')
  const [step, setStep] = useState({ name: 'email', email: '' })
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? '/account'

  if (user) return <Navigate to={from} replace />

  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <button type="button" className={`label ${styles.back}`} onClick={() => (location.key === 'default' ? navigate('/') : navigate(-1))}>
          <Icon name="arrowLeft" size={16} /> Back
        </button>
        <img className={styles.logo} src="/images/brand/logo.webp" alt="OFF BAIT" width="110" height="73" />
        {step.name === 'email'
          ? <EmailStep initial={step.email} onSent={(email) => setStep({ name: 'code', email })} />
          : <CodeStep email={step.email} onBack={() => setStep({ ...step, name: 'email' })} onSignedIn={setUser} />}
        <img className={styles.cat} src="/images/brand/cat-front.webp" alt="" width="52" height="87" />
      </div>
    </div>
  )
}
