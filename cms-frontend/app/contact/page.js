'use client';

import { useState } from 'react';
import Link from 'next/link';
import { getApiOrigin } from '../../lib/runtime-url';

const PhoneIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.12 1.18 2 2 0 012.1 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.16 6.16l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
  </svg>
);

const EmailIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
);

const MapPinIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

const ClockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [status, setStatus] = useState('idle');

  const API = getApiOrigin();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      setStatus('error');
      return;
    }
    setStatus('loading');

    try {
      const res = await fetch(`${API}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          inquiry_type: 'contact'
        }),
      });

      const data = await res.json();
      if (data.success) {
        setStatus('success');
        setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const contactDetails = [
    {
      icon: <MapPinIcon />,
      title: 'Our Office',
      lines: ['Megatex Protective Fabrics Pvt. Ltd.', 'Indapur, Pune, Maharashtra, India']
    },
    {
      icon: <PhoneIcon />,
      title: 'Phone Number',
      lines: ['+91 9860067776', '+91 9850996776']
    },
    {
      icon: <EmailIcon />,
      title: 'Email Address',
      lines: ['info@megatexindia.com', 'sales@megatexindia.com']
    },
    {
      icon: <ClockIcon />,
      title: 'Business Hours',
      lines: ['Mon - Sat: 9:00 AM - 7:00 PM', 'Sunday: Closed']
    }
  ];

  return (
    <main>
      <section className="contact-banner">
        <img
          src="/admin/img/contactus2.png"
          alt="Contact banner"
          className="h-auto w-full object-cover"
        />
      </section>

      <section className="contact-page" style={{ padding: '0 0 100px' }}>
        <div
          className="contact-page__wrap"
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            padding: '0 24px',
            marginTop: '-60px',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div
            className="contact-page__grid"
            style={{
              display: 'grid',
              gridTemplateColumns: '1.15fr 0.85fr',
              gap: '36px',
              alignItems: 'start',
            }}
          >
            <div
              className="contact-form-card"
              data-reveal="left"
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '24px',
                padding: '40px 36px',
                boxShadow: '0 25px 60px rgba(15, 23, 42, 0.12)',
              }}
            >
              <div style={{ marginBottom: '10px' }}>
                <p
                  style={{
                    color: '#1fb56a',
                    fontSize: '12px',
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    margin: '0 0 8px',
                  }}
                >
                  Contact Us
                </p>
                <h2
                  style={{
                    fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)',
                    fontWeight: 800,
                    color: 'var(--ink)',
                    margin: '0 0 6px',
                    letterSpacing: '-0.02em',
                    lineHeight: 1.15,
                  }}
                >
                  Send us a message
                </h2>
                <p
                  style={{
                    color: '#64748b',
                    fontSize: '15px',
                    lineHeight: 1.7,
                    margin: 0,
                  }}
                >
                  Fill in the form below and we'll get back to you within 24 hours.
                </p>
              </div>

              <form onSubmit={handleSubmit} style={{ marginTop: '28px' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: '16px',
                    marginBottom: '16px',
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: 'block',
                        marginBottom: '6px',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#374151',
                      }}
                    >
                      Your Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder="John Doe"
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '1.5px solid #e2e8f0',
                        borderRadius: '12px',
                        fontSize: '15px',
                        color: '#0f172a',
                        background: '#f8fafc',
                        transition: 'border-color 0.2s',
                        outline: 'none',
                      }}
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        display: 'block',
                        marginBottom: '6px',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#374151',
                      }}
                    >
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="john@example.com"
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '1.5px solid #e2e8f0',
                        borderRadius: '12px',
                        fontSize: '15px',
                        color: '#0f172a',
                        background: '#f8fafc',
                        transition: 'border-color 0.2s',
                        outline: 'none',
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label
                    style={{
                      display: 'block',
                      marginBottom: '6px',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#374151',
                    }}
                  >
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      border: '1.5px solid #e2e8f0',
                      borderRadius: '12px',
                      fontSize: '15px',
                      color: '#0f172a',
                      background: '#f8fafc',
                      transition: 'border-color 0.2s',
                      outline: 'none',
                    }}
                  />
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label
                    style={{
                      display: 'block',
                      marginBottom: '6px',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#374151',
                    }}
                  >
                    Subject *
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    placeholder="How can we help?"
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      border: '1.5px solid #e2e8f0',
                      borderRadius: '12px',
                      fontSize: '15px',
                      color: '#0f172a',
                      background: '#f8fafc',
                      transition: 'border-color 0.2s',
                      outline: 'none',
                    }}
                  />
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label
                    style={{
                      display: 'block',
                      marginBottom: '6px',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#374151',
                    }}
                  >
                    Your Message *
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows="5"
                    placeholder="Tell us about your requirements..."
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      border: '1.5px solid #e2e8f0',
                      borderRadius: '12px',
                      fontSize: '15px',
                      color: '#0f172a',
                      background: '#f8fafc',
                      transition: 'border-color 0.2s',
                      outline: 'none',
                      resize: 'vertical',
                      minHeight: '130px',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '16px 36px',
                    background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
                    color: '#ffffff',
                    fontSize: '15px',
                    fontWeight: 700,
                    border: 'none',
                    borderRadius: '12px',
                    cursor: status === 'loading' ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 12px 28px rgba(30, 64, 175, 0.32)',
                  }}
                >
                  {status === 'loading' ? (
                    'Sending...'
                  ) : status === 'success' ? (
                    <>
                      <CheckIcon />
                      Message Sent!
                    </>
                  ) : (
                    'Send Message'
                  )}
                </button>

                {status === 'error' && (
                  <p
                    style={{
                      marginTop: '12px',
                      color: '#11244c',
                      fontSize: '13px',
                    }}
                  >
                    Something went wrong. Please try again.
                  </p>
                )}
              </form>
            </div>

            <div
              className="contact-details"
              data-reveal="right"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              {contactDetails.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '16px',
                    padding: '24px',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '16px',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '52px',
                      height: '52px',
                      borderRadius: '999px',
                      background: 'rgba(31, 181, 106, 0.12)',
                      color: '#1fb56a',
                      flexShrink: 0,
                    }}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <h4
                      style={{
                        margin: '0 0 6px',
                        fontSize: '15px',
                        fontWeight: 700,
                        color: 'var(--ink)',
                      }}
                    >
                      {item.title}
                    </h4>
                    {item.lines.map((line, i) => (
                      <p
                        key={i}
                        style={{
                          margin: i === 0 ? '0' : '4px 0 0',
                          color: '#64748b',
                          fontSize: '14px',
                          lineHeight: 1.65,
                        }}
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              ))}

              <div
                style={{
                  height: '220px',
                  background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
                  borderRadius: '16px',
                  border: '1px dashed #cbd5e1',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#64748b',
                }}
              >
                <MapPinIcon />
                <p style={{ marginTop: '12px', fontSize: '14px', fontWeight: 500 }}>
                  Interactive Map
                </p>
                <p style={{ margin: '4px 0 0', fontSize: '13px' }}>
                  Indapur, Pune, Maharashtra
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className="contact-info-banner"
        data-reveal="up"
        style={{
          background: 'linear-gradient(135deg, #f0f9ff 0%, #dbeafe 100%)',
          borderTop: '1px solid rgba(30, 64, 175, 0.12)',
          borderBottom: '1px solid rgba(30, 64, 175, 0.12)',
          padding: '56px 0 60px',
        }}
      >
        <div
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            padding: '0 24px',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              color: '#1fb56a',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              margin: '0 0 14px',
            }}
          >
            Quick Response
          </p>
          <h2
            style={{
              fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)',
              fontWeight: 800,
              color: 'var(--ink)',
              margin: '0 0 16px',
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
            }}
          >
            Call us directly for immediate assistance
          </h2>
          <p
            style={{
              color: '#64748b',
              fontSize: '15px',
              lineHeight: 1.8,
              margin: '0 0 24px',
              maxWidth: '560px',
              margin: '0 auto 32px',
            }}
          >
            Our support team is available Monday to Saturday, 9 AM to 7 PM. Get instant answers to your queries.
          </p>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '18px',
              flexWrap: 'wrap',
            }}
          >
            {[
              { icon: <PhoneIcon />, text: '+91 9860067776', href: 'tel:+919860067776' },
              { icon: <EmailIcon />, text: 'info@megatexindia.com', href: 'mailto:info@megatexindia.com' },
            ].map((item, idx) => (
              <a
                key={idx}
                href={item.href}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '16px 28px',
                  borderRadius: '12px',
                  background: '#ffffff',
                  border: '1.5px solid #e2e8f0',
                  color: 'var(--ink)',
                  fontSize: '15px',
                  fontWeight: 600,
                  textDecoration: 'none',
                  transition: 'all 0.25s ease',
                  boxShadow: '0 6px 20px rgba(15, 23, 42, 0.06)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#1fb56a';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 12px 28px rgba(30, 64, 175, 0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#e2e8f0';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(15, 23, 42, 0.06)';
                }}
              >
                {item.icon}
                <span>{item.text}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <style jsx>{`
        .contact-banner::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 0;
          right: 0;
          height: 1px;
          background: '#1fb56a';
          opacity: 0.3;
        }

        .contact-form-card input:focus,
        .contact-form-card textarea:focus {
          border-color: #1fb56a !important;
          background: #ffffff;
          box-shadow: 0 0 0 3px #1fb56a;
        }

        .contact-form-card button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 16px 32px rgba(30, 64, 175, 0.24);
        }

        @media (max-width: 1024px) {
          .contact-page__grid {
            grid-template-columns: 1fr !important;
            gap: 28px !important;
          }
        }

        @media (max-width: 640px) {
          .contact-banner {
            padding: 120px 0 80px !important;
            border-radius: 0 0 32px 32px !important;
          }

          .contact-form-card,
          .contact-details > div {
            padding: 24px 20px !important;
          }

          .contact-details {
            gap: 12px !important;
          }
        }
      `}</style>
    </main>
  );
}