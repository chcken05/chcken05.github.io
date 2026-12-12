import { contact } from '../../data/content'
import { useReveal } from '../../hooks/useReveal'
import SectionHeader from '../SectionHeader/SectionHeader'
import ContactForm from './ContactForm'
import DirectLinks from './DirectLinks'
import styles from './Contact.module.css'

// Without a Web3Forms key the form is hidden and only the direct links (email first) are shown.
const accessKey = (import.meta.env.VITE_WEB3FORMS_KEY || '').trim()

export default function Contact() {
  const [ref, reveal] = useReveal()

  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-heading">
      <div className="container">
        <SectionHeader
          id="contact-heading"
          label={contact.label}
          heading={contact.heading}
          intro={contact.text}
        />

        <div ref={ref} className={`${accessKey ? styles.columns : styles.single} ${reveal}`}>
          {accessKey && <ContactForm accessKey={accessKey} />}
          <DirectLinks />
        </div>
      </div>
    </section>
  )
}
