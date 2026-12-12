import Hero from './components/Hero/Hero'
import Nav from './components/Nav/Nav'

export default function App() {
  return (
    <div id="top">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
      </main>
    </div>
  )
}
