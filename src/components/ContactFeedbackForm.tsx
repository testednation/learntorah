import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, Send, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { AppSettings, TorahReading } from '../types/torah';
import { getScrollFontLabel } from '../utils/hebrewParser';

export const FEEDBACK_EMAIL = 'ishapcha770@gmail.com';

type FeedbackCategory =
  | 'Feature Request'
  | 'Torah Text / Nikud Note'
  | 'Cantillation / Trope'
  | 'Bug Report'
  | 'General Feedback';

interface ContactFeedbackFormProps {
  activeReading?: TorahReading;
  settings?: AppSettings;
  compact?: boolean;
}

export const ContactFeedbackForm: React.FC<ContactFeedbackFormProps> = ({
  activeReading,
  settings,
  compact = false,
}) => {
  const { t } = useI18n();
  const [category, setCategory] = useState<FeedbackCategory>('General Feedback');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [includeContext, setIncludeContext] = useState(true);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedBody, setCopiedBody] = useState(false);

  const buildEmailPayload = () => {
    const cleanSubject = subject.trim()
      ? `[Tikun Korim · ${category}] ${subject.trim()}`
      : `[Tikun Korim · ${category}] User Feedback`;

    const lines: string[] = [];
    if (senderName.trim()) lines.push(`From: ${senderName.trim()}`);
    if (senderEmail.trim()) lines.push(`Reply-To: ${senderEmail.trim()}`);
    lines.push(`Category: ${category}`);
    lines.push('');
    lines.push(message.trim());

    if (includeContext && (activeReading || settings)) {
      lines.push('');
      lines.push('--- App Context ---');
      if (activeReading) {
        lines.push(`Reading: ${activeReading.title} (${activeReading.sefariaRef || activeReading.id})`);
      }
      if (settings) {
        lines.push(
          `Script: ${getScrollFontLabel(settings.scrollFont)} | Layout: ${settings.layoutMode} | Language: ${settings.language} | Bet/Vet: ${
            settings.highlightBegedkefet ? 'On' : 'Off'
          } | Aliyot: ${settings.showAliyot ? 'On' : 'Off'}`
        );
      }
    }

    return {
      subject: cleanSubject,
      body: lines.join('\n'),
    };
  };

  const payload = buildEmailPayload();
  const mailtoHref = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(
    payload.subject
  )}&body=${encodeURIComponent(payload.body)}`;
  const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    FEEDBACK_EMAIL
  )}&su=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(payload.body)}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const link = document.createElement('a');
    link.href = mailtoHref;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setSubmittedNotice(true);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(FEEDBACK_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${FEEDBACK_EMAIL}\nSubject: ${payload.subject}\n\n${payload.body}`
      );
      setCopiedBody(true);
      window.setTimeout(() => setCopiedBody(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-4 py-3 text-xs dark:border-[#332E27] dark:bg-[#141311]">
        <div className="flex items-center gap-2 text-[#1C1917] dark:text-[#F2ECE1]">
          <Mail className="h-4 w-4 shrink-0 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
          <span>
            {t.feedback.directEmail}{' '}
            <a
              href={`mailto:${FEEDBACK_EMAIL}`}
              dir="ltr"
              className="font-mono-tabular font-semibold text-[#1E3A8A] underline-offset-2 hover:underline dark:text-[#60A5FA]"
            >
              {FEEDBACK_EMAIL}
            </a>
          </span>
        </div>
        <button
          type="button"
          onClick={() => void handleCopyEmail()}
          className="inline-flex items-center gap-1 rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1]"
        >
          {copiedEmail ? (
            <>
              <Check className="h-3 w-3 text-[#166534] dark:text-[#4ADE80]" aria-hidden="true" />
              <span>{t.feedback.copied}</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" aria-hidden="true" />
              <span>{t.feedback.copyEmail}</span>
            </>
          )}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className={`grid grid-cols-1 gap-3 ${compact ? '' : 'sm:grid-cols-3'}`}>
          <div>
            <label
              htmlFor="fb-category"
              className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
            >
              {t.feedback.topic}
            </label>
            <select
              id="fb-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
              className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs font-medium text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
            >
              <option value="General Feedback">{t.feedback.topics.general}</option>
              <option value="Feature Request">{t.feedback.topics.feature}</option>
              <option value="Torah Text / Nikud Note">{t.feedback.topics.nikud}</option>
              <option value="Cantillation / Trope">{t.feedback.topics.trope}</option>
              <option value="Bug Report">{t.feedback.topics.bug}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="fb-name"
              className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
            >
              {t.feedback.yourName}
            </label>
            <input
              id="fb-name"
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Moshe"
              className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
            />
          </div>

          <div>
            <label
              htmlFor="fb-email"
              className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
            >
              {t.feedback.yourEmail}
            </label>
            <input
              id="fb-email"
              type="email"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="fb-subject"
            className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
          >
            {t.feedback.subject}
          </label>
          <input
            id="fb-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={t.feedback.subjectPlaceholder}
            className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
          />
        </div>

        <div>
          <label
            htmlFor="fb-message"
            className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
          >
            {t.feedback.message} <span className="text-[#991B1B] dark:text-[#FCA5A5]">*</span>
          </label>
          <textarea
            id="fb-message"
            required
            rows={4}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (submittedNotice) setSubmittedNotice(false);
            }}
            placeholder={t.feedback.messagePlaceholder}
            className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
          />
        </div>

        {(activeReading || settings) && (
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[#696054] dark:text-[#A69C8E]">
            <input
              type="checkbox"
              checked={includeContext}
              onChange={(e) => setIncludeContext(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-[#E4DCCB] accent-[#1E3A8A]"
            />
            <span>{t.feedback.includeContext}</span>
          </label>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="submit"
            disabled={!message.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] disabled:opacity-45 whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.feedback.sendEmail}</span>
          </button>

          <a
            href={gmailHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!message.trim()}
            onClick={(e) => {
              if (!message.trim()) e.preventDefault();
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F] ${
              !message.trim() ? 'pointer-events-none opacity-45' : ''
            }`}
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.feedback.composeGmail}</span>
          </a>

          <button
            type="button"
            disabled={!message.trim()}
            onClick={() => void handleCopyMessage()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs font-medium text-[#696054] transition-colors hover:text-[#1C1917] disabled:opacity-45 whitespace-nowrap dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]"
          >
            {copiedBody ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#166534] dark:text-[#4ADE80]" aria-hidden="true" />
                <span>{t.feedback.copiedMessage}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.feedback.copyMessage}</span>
              </>
            )}
          </button>
        </div>

        {submittedNotice && (
          <p className="rounded-lg border border-[#166534]/30 bg-[#166534]/8 px-3.5 py-2 text-xs text-[#166534] dark:border-[#4ADE80]/30 dark:bg-[#166534]/20 dark:text-[#86EFAC]">
            {t.feedback.sentNotice}
          </p>
        )}
      </form>
    </div>
  );
};

interface ContactFeedbackModalProps {
  isOpen: boolean;
  activeReading?: TorahReading;
  settings?: AppSettings;
  onClose: () => void;
}

export const ContactFeedbackModal: React.FC<ContactFeedbackModalProps> = ({
  isOpen,
  activeReading,
  settings,
  onClose,
}) => {
  const { t } = useI18n();
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-feedback-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] shadow-2xl dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="flex items-center justify-between border-b border-[#E4DCCB] bg-[#FAF7F0] px-6 py-4 dark:border-[#332E27] dark:bg-[#141311]">
          <div>
            <h2
              id="contact-feedback-modal-title"
              className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
            >
              {t.feedback.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
              {t.feedback.subtitle}{' '}
              <span dir="ltr" className="font-mono-tabular">
                {FEEDBACK_EMAIL}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.feedback.closeAria}
            className="rounded-lg p-2 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          <ContactFeedbackForm activeReading={activeReading} settings={settings} compact />
        </div>
      </div>
    </div>
  );
};
