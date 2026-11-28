import React, { useState } from 'react';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { AnimatedHeading, Eyebrow } from './ui/SectionHeading';

const SERVICE_OPTIONS = [
  'Oil Boiler',
  'Gas Boiler',
  'General Plumbing',
  'Leak Detection',
  'Power Flushing',
  'Bathroom Renovation',
  'Heat Pump',
  'Commercial',
  'Other',
];

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  service?: string;
  message?: string;
}

export const QuotationSection: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(SERVICE_OPTIONS[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 7) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    if (!service.trim()) {
      nextErrors.service = 'Please select a service.';
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = 'Please include a short description of the job.';
    }
    return nextErrors;
  };

  // TODO: Connect Formspree / EmailJS later when backend form handling is configured
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const subject = `Free Quotation Request — ${service} (${name.trim()})`;
    const bodyLines = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Phone: ${phone.trim()}`,
      `Service: ${service}`,
      '',
      'Details:',
      message.trim(),
    ];

    const mailtoUrl = `mailto:info@rsmltd.ie?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

    window.location.href = mailtoUrl;
  };

  return (
    <div className="panel-glow-wrap cv-section">
      <section className="quote-panel rv" id="quote">
        <div className="quote-grid">
          {/* Left Column */}
          <div>
            <Eyebrow label="Free Quotation" />
            <AnimatedHeading
              lines={[
                ['Tell', 'Us', 'What'],
                ['You', 'Need.'],
              ]}
              highlightWord="Need."
              sectionNum="08"
            />
            <p className="quote-lead">
              Send us your details and we will come back to you with a clear quotation [CONFIRM
              PROCESS]. Available for residential and industrial work across the Midlands and
              nationwide.
            </p>

            <div className="quote-contact-list">
              <a className="quote-contact-item" href="tel:+353870991415">
                <span className="quote-contact-icon" aria-hidden="true">
                  <Phone size={22} strokeWidth={1.75} />
                </span>
                <span className="tabular-nums">087 099 1415</span>
              </a>

              <a className="quote-contact-item" href="tel:+353876031075">
                <span className="quote-contact-icon" aria-hidden="true">
                  <Phone size={22} strokeWidth={1.75} />
                </span>
                <span className="tabular-nums">087 603 1075</span>
              </a>

              <a className="quote-contact-item" href="mailto:info@rsmltd.ie">
                <span className="quote-contact-icon" aria-hidden="true">
                  <Mail size={22} strokeWidth={1.75} />
                </span>
                <span>info@rsmltd.ie</span>
              </a>
            </div>
          </div>

          {/* Right Column: White Form Card */}
          <div className="quote-form-card premium-card stagger-item">
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="quote-name">Name</label>
                  <input
                    id="quote-name"
                    name="name"
                    type="text"
                    required
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>

                <div className="form-field">
                  <label htmlFor="quote-email">Email</label>
                  <input
                    id="quote-email"
                    name="email"
                    type="email"
                    required
                    placeholder="you@example.ie"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>

                <div className="form-field">
                  <label htmlFor="quote-phone">Phone</label>
                  <input
                    id="quote-phone"
                    name="phone"
                    type="tel"
                    required
                    placeholder="087 000 0000"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    aria-invalid={Boolean(errors.phone)}
                  />
                  {errors.phone && <span className="field-error">{errors.phone}</span>}
                </div>

                <div className="form-field">
                  <label htmlFor="quote-service">Service</label>
                  <select
                    id="quote-service"
                    name="service"
                    required
                    value={service}
                    onChange={(e) => {
                      setService(e.target.value);
                      if (errors.service) setErrors((prev) => ({ ...prev, service: undefined }));
                    }}
                    aria-invalid={Boolean(errors.service)}
                  >
                    {SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.service && <span className="field-error">{errors.service}</span>}
                </div>

                <div className="form-field full">
                  <label htmlFor="quote-message">Message</label>
                  <textarea
                    id="quote-message"
                    name="message"
                    rows={4}
                    required
                    placeholder="Tell us about the work needed, property type, and location..."
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    aria-invalid={Boolean(errors.message)}
                  />
                  {errors.message && <span className="field-error">{errors.message}</span>}
                </div>
              </div>

              <div className="form-submit-row">
                <button type="submit" className="pill" data-magnetic="true">
                  Send Request{' '}
                  <i>
                    <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  </i>
                </button>
                <span className="mailto-note">Opens your email app</span>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
