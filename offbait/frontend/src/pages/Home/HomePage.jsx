import BrandValues from '../../shared/components/BrandValues/BrandValues'
import Wave from '../../shared/components/Wave/Wave'
import { useTitle } from '../../shared/hooks/useTitle'
import FeaturedCollection from './components/FeaturedCollection/FeaturedCollection'
import Hero from './components/Hero/Hero'
import Story from './components/Story/Story'

export default function HomePage() {
  useTitle()
  return (
    <>
      <Hero />
      <FeaturedCollection />
      <Story />
      <div style={{ background: 'var(--salt)' }}><Wave color="beige" /></div>
      <BrandValues />
    </>
  )
}
