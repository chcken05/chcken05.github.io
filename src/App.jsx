import Contact from './components/Contact/Contact'
import Footer from './components/Footer/Footer'
import Hero from './components/Hero/Hero'
import HowIBuild from './components/HowIBuild/HowIBuild'
import Nav from './components/Nav/Nav'
import Skills from './components/Skills/Skills'
import Work from './components/Work/Work'

export default function App() {
  return (
    <div id="top">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Work />
        <HowIBuild />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
