
import { motion } from 'motion/react'
import { contacts } from '../../data/contacts'

const E = [0.16, 1, 0.3, 1]

function ContactIcon({ type }) {
  if (type === 'whatsapp') {
    return (
      <svg viewBox="0 0 32 32" width="23" height="23" fill="currentColor" aria-hidden="true">
        <path d="M16 3.2A12.6 12.6 0 0 0 5.2 22.3L3.5 28.5l6.4-1.7A12.7 12.7 0 1 0 16 3.2Zm0 23.1a10.4 10.4 0 0 1-5.3-1.5l-.4-.2-3.8 1 1-3.7-.2-.4A10.4 10.4 0 1 1 16 26.3Zm5.7-7.8c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.6-.1-.2-.7-1.7-.9-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.6s1.1 3 1.2 3.2c.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.3-.6-.4Z" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 7 9-7" />
    </svg>
  )
}

function ContactRow({ label, value, href, type, index }) {
  return (
    <motion.a
      className="f-row f-link"
      href={href}
      target={type === 'whatsapp' ? '_blank' : undefined}
      rel={type === 'whatsapp' ? 'noopener noreferrer' : undefined}
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.8, ease: E, delay: index * 0.15 }}
    >
      <motion.i
        className="div"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: E, delay: index * 0.15 }}
      />

      <span className="f-icon">
        <ContactIcon type={type} />
      </span>

      <span className="cap f-label">{label}</span>
      <span className="f-val">{value}</span>
      <span className="f-arrow" aria-hidden="true">↗</span>
    </motion.a>
  )
}

export default function MusicFooter() {
  const whatsappDigits = contacts.whatsapp.replace(/\D/g, '')

  return (
    <section id="contact" className="contact" aria-label="Contact">
      <div id="footer" className="footer">
        <div className="f-main">
          <motion.p
            className="cap"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            NO FORMALITIES. JUST SAY HI.
          </motion.p>

          <motion.h2
            className="d-l"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 1, ease: E }}
          >
            Got something in mind? Let's talk.
          </motion.h2>

          <ul className="f-rows">
            <li>
              <ContactRow
                index={0}
                type="whatsapp"
                label="WhatsApp"
                value={contacts.whatsapp}
                href={`https://wa.me/${whatsappDigits}`}
              />
            </li>

            <li>
              <ContactRow
                index={1}
                type="email"
                label="Email"
                value={contacts.email}
                href={`mailto:${contacts.email}`}
              />
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
