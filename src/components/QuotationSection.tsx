import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { AnimatedHeading, Eyebrow } from './ui/SectionHeading';
import { useSiteConfig } from '../context/SiteConfigContext';
import { buildMailtoHref, buildTelHref } from '../lib/ohConfig';

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  service?: string;
  message?: string;
}

export const QuotationSection: React.FC = () => {
  const { details } = useSiteConfig();
  const { quote, whatWeDo } = details;

  const serviceOptions = whatWeDo.services.map((s) => s.trim()).filter(Boolean);
  const effectiveOptions =
    serviceOptions.length > 0 ? [...serviceOptions, 'Other'] : ['General Enquiry'];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(effectiveOptions[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!effectiveOptions.includes(service)) {
      setService(effectiveOptions[0]);
    }
  }, [effectiveOptions, service]);

  const phone1Tel = buildTelHref(undefined, quote.phone1);
  const phone2Tel = buildTelHref(undefined, quote.phone2);
  const quoteEmail = quote.email.trim();
  const quoteMailto = buildMailtoHref(quoteEmail);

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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const targetEmail = quoteEmail || details.footer.contactEmail.trim() || details.findUs.email.trim();
    if (!buildMailtoHref(targetEmail)) {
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

    const mailtoUrl = `mailto:${targetEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

    window.location.href = mailtoUrl;
  };

  return (
    <div className="panel-glow-wrap cv-section">
      <section className="quote-panel rv" id="quote">
        <div className="quote-grid">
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
            {quote.intro.trim() && <p className="quote-lead">{quote.intro}</p>}

            {(phone1Tel || phone2Tel || quoteMailto) && (
              <div className="quote-contact-list">
                {quote.phone1.trim() && phone1Tel && (
                  <a className="quote-contact-item" href={phone1Tel}>
                    <span className="quote-contact-icon" aria-hidden="true">
                      <Phone size={22} strokeWidth={1.75} />
                    </span>
                    <span className="tabular-nums">{quote.phone1.trim()}</span>
                  </a>
                )}

                {quote.phone2.trim() && phone2Tel && (
                  <a className="quote-contact-item" href={phone2Tel}>
                    <span className="quote-contact-icon" aria-hidden="true">
                      <Phone size={22} strokeWidth={1.75} />
                    </span>
                    <span className="tabular-nums">{quote.phone2.trim()}</span>
                  </a>
                )}

                {quoteEmail && quoteMailto && (
                  <a className="quote-contact-item" href={quoteMailto}>
                    <span className="quote-contact-icon" aria-hidden="true">
                      <Mail size={22} strokeWidth={1.75} />
                    </span>
                    <span>{quoteEmail}</span>
                  </a>
                )}
              </div>
            )}
          </div>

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
                    placeholder="you@example.com"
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
                    placeholder="Your phone number"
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
                    {effectiveOptions.map((opt) => (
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
