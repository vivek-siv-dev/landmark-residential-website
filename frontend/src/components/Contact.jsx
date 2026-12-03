import { useState } from 'react';
import { sendEnquiry } from '../api';

const EMPTY = { name: '', email: '', phone: '', message: '', website: '' };
const first = (v) => (Array.isArray(v) ? v[0] : v);

export default function Contact({ s }) {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ state: 'idle', message: '', fields: {} });

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setStatus({ state: 'sending', message: '', fields: {} });
    try {
      const res = await sendEnquiry(form);
      setForm(EMPTY);
      setStatus({ state: 'done', message: res.detail, fields: {} });
    } catch (err) {
      const hasFields = Object.keys(err.fields || {}).some((k) => k !== 'detail');
      setStatus({
        state: 'error',
        message: hasFields ? 'Please fix the highlighted fields.' : err.message,
        fields: err.fields || {},
      });
    }
  }

  const fieldError = (name) => first(status.fields[name]);
  const input = (name, props) => (
    <div className="field">
      <input
        name={name}
        value={form[name]}
        onChange={update}
        aria-label={props.placeholder}
        aria-invalid={Boolean(fieldError(name))}
        {...props}
      />
      {fieldError(name) && <span className="err">{fieldError(name)}</span>}
    </div>
  );

  return (
    <section className="contact" id="contact">
      <div className="container contact-grid">
        <div className="reveal left">
          <div className="section-heading">
            <div className="eyebrow">Get in touch</div>
            <h2>{s.contact_title}</h2>
            <p>{s.contact_text}</p>
          </div>
          <div className="contact-details">
            <p><strong>Company:</strong> Landmark Residential Construction</p>
            <p><strong>Location:</strong> {s.office_location || 'Add your office location'}</p>
            <p><strong>Phone:</strong> {s.phone || 'Add your contact number'}</p>
            <p><strong>Email:</strong> {s.email || 'Add your business email'}</p>
          </div>
        </div>

        <form className="reveal right" onSubmit={submit} noValidate>
          {input('name', { type: 'text', placeholder: 'Your name', autoComplete: 'name', required: true })}
          {input('email', { type: 'email', placeholder: 'Email address', autoComplete: 'email', required: true })}
          {input('phone', { type: 'tel', placeholder: 'Phone number (optional)', autoComplete: 'tel' })}
          <div className="field">
            <textarea
              name="message"
              value={form.message}
              onChange={update}
              placeholder="Tell us about your project"
              aria-label="Tell us about your project"
              aria-invalid={Boolean(fieldError('message'))}
              required
            />
            {fieldError('message') && <span className="err">{fieldError('message')}</span>}
          </div>
          {/* Honeypot: hidden from people, filled in by bots */}
          <input className="hp" name="website" value={form.website} onChange={update} tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button className="btn" type="submit" disabled={status.state === 'sending'}>
            {status.state === 'sending' ? 'Sending…' : 'Send Enquiry'}
          </button>
          <p className={`form-message ${status.state}`} aria-live="polite">{status.message}</p>
        </form>
      </div>
    </section>
  );
}
