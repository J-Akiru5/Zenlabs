'use client';

import { useState } from 'react';
import { ArrowRight, CheckCircle2, Calendar } from 'lucide-react';

interface ConsultationFormProps {
  topic?: string;
  onTopicChange?: (topic: string) => void;
  variant?: 'corporate' | 'platform';
  contactEmail?: string;
  contactCity?: string;
  responseHours?: number;
}

const FOCUS_TRACKS = [
  { id: 'automation', label: 'MSME Automation' },
  { id: 'ai', label: 'Enterprise ERP & AI' },
  { id: 'ventures', label: 'Venture Studio' },
  { id: 'academy', label: 'Academy Training' },
];

export function ConsultationForm({
  topic: controlledTopic,
  onTopicChange,
  variant = 'corporate',
  contactEmail = 'zeno@zenlabs.me',
  contactCity = 'Iloilo City',
  responseHours = 24,
}: ConsultationFormProps) {
  const responseLabel =
    responseHours === 24
      ? 'one business day'
      : `${responseHours} hour${responseHours === 1 ? '' : 's'}`;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [internalTopic, setInternalTopic] = useState('strategy');
  const [focusTrack, setFocusTrack] = useState('automation');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const topic = controlledTopic ?? internalTopic;
  const setTopic = (nextTopic: string) => {
    setInternalTopic(nextTopic);
    onTopicChange?.(nextTopic);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!emailPattern.test(trimmedEmail)) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (variant === 'corporate' && !message.trim()) {
      setError('Please share a brief note about how we can help.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: trimmedEmail,
          organization: organization.trim() || undefined,
          topic: variant === 'corporate' ? topic : undefined,
          focusTrack: variant === 'platform' ? focusTrack : undefined,
          message: message.trim() || undefined,
          variant,
          source: 'website',
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        const details = payload?.details as Record<string, string> | undefined;
        const firstDetail = details ? Object.values(details)[0] : undefined;
        setError(
          firstDetail ?? payload?.error ?? `Something went wrong. Please email ${contactEmail}.`
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setOrganization('');
    setMessage('');
    setError(null);
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="flex flex-col gap-4 py-6" role="status" aria-live="polite">
        <div className="w-12 h-12 rounded bg-sky-light flex items-center justify-center text-secondary">
          <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
        </div>
        <h3 className="font-display text-2xl font-bold text-primary">
          Conversation Request Received
        </h3>
        <p className="font-body text-base text-on-surface-variant leading-relaxed">
          Thank you, <span className="font-semibold text-primary">{name}</span>. Our venture studio
          team in {contactCity} will review your inquiry and reply to{' '}
          <span className="font-semibold text-primary">{email}</span> within {responseLabel}.
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="self-start inline-flex items-center gap-2 border border-outline bg-surface hover:bg-surface-dim text-primary px-4 py-2.5 rounded font-body text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {variant === 'platform' && (
        <div className="flex flex-col gap-2">
          <span className="font-body text-xs font-semibold text-on-surface-variant">
            Primary focus area
          </span>
          <div className="grid grid-cols-2 gap-2">
            {FOCUS_TRACKS.map((track) => {
              const active = focusTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setFocusTrack(track.id)}
                  className={`px-3 py-2.5 rounded font-body text-xs sm:text-sm font-semibold text-center transition-colors duration-150 whitespace-nowrap ${
                    active
                      ? 'bg-secondary text-on-secondary'
                      : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {track.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`contact-name-${variant}`} className="font-body text-sm font-semibold text-primary">
            Full Name
          </label>
          <input
            id={`contact-name-${variant}`}
            name="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Maria Santos"
            className="w-full bg-surface border border-border focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 rounded px-3.5 py-2.5 font-body text-sm text-on-surface placeholder:text-text-muted"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`contact-email-${variant}`} className="font-body text-sm font-semibold text-primary">
            Work Email
          </label>
          <input
            id={`contact-email-${variant}`}
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="maria@organization.ph"
            className="w-full bg-surface border border-border focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 rounded px-3.5 py-2.5 font-body text-sm text-on-surface placeholder:text-text-muted"
          />
        </div>
      </div>

      <div className={`grid grid-cols-1 ${variant === 'corporate' ? 'sm:grid-cols-2' : ''} gap-5`}>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`contact-org-${variant}`} className="font-body text-sm font-semibold text-primary">
            {variant === 'platform' ? 'Organization & Location' : 'Organization / Company'}
          </label>
          <input
            id={`contact-org-${variant}`}
            name="organization"
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder={
              variant === 'platform'
                ? `Company Name, ${contactCity}`
                : 'Company, LGU, or Institution'
            }
            className="w-full bg-surface border border-border focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 rounded px-3.5 py-2.5 font-body text-sm text-on-surface placeholder:text-text-muted"
          />
        </div>

        {variant === 'corporate' && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="contact-topic" className="font-body text-sm font-semibold text-primary">
              Area of Interest
            </label>
            <select
              id="contact-topic"
              name="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full bg-surface border border-border focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 rounded px-3.5 py-2.5 font-body text-sm text-on-surface"
            >
              <option value="strategy">Business Strategy &amp; Advisory</option>
              <option value="automation">Digital Transformation &amp; Automation</option>
              <option value="ai">Artificial Intelligence &amp; Data Intelligence</option>
              <option value="change">Change Management &amp; Training</option>
              <option value="ventures">Venture Partnership (Zenterra / Buildwise AI / ZenCare)</option>
              <option value="edtech">EdTech Partnership (FrontLearners / TEACHAID)</option>
            </select>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`contact-message-${variant}`} className="font-body text-sm font-semibold text-primary">
          How can we help?
        </label>
        <textarea
          id={`contact-message-${variant}`}
          name="message"
          rows={variant === 'platform' ? 3 : 4}
          required={variant === 'corporate'}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your business challenge, goals, or timeline..."
          className="w-full bg-surface border border-border focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 rounded px-3.5 py-2.5 font-body text-sm text-on-surface placeholder:text-text-muted resize-none"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        {variant === 'corporate' ? (
          <span className="font-body text-sm text-on-surface-variant">
            We start by understanding your problem, not selling technology.
          </span>
        ) : null}

        <div className={`flex flex-wrap items-center gap-3 ${variant === 'platform' ? 'w-full' : ''}`}>
          <button
            type="submit"
            disabled={submitting}
            className={`${
              variant === 'platform' ? 'flex-1 justify-center' : ''
            } inline-flex items-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed text-on-primary px-6 py-3 rounded font-body text-sm font-semibold transition-colors duration-150 whitespace-nowrap`}
          >
            <span>{submitting ? 'Sendingâ€¦' : 'Start a Conversation'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          {variant === 'platform' && (
            <a
              href={`mailto:${contactEmail}?subject=Strategic%20Briefing%20Request`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-surface-container hover:bg-surface-container-high text-primary font-body text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
            >
              <span>Schedule 30-Min Call</span>
              <Calendar className="w-4 h-4 text-secondary" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </form>
  );
}

