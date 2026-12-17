import React, { useState } from 'react';
import { Mail, Github, Linkedin, MessageCircle, Copy, Check, ArrowUpRight } from 'lucide-react';
import { PROFILE } from '../../data/portfolioData';
import { MeendevLogo } from '../ui/MeendevLogo';

export const SceneContact: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [projectNote, setProjectNote] = useState('');
  const [formError, setFormError] = useState('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      senderName.trim()
        ? `Project inquiry from ${senderName.trim()}`
        : 'Project inquiry via MEENDEV'
    );
    const body = encodeURIComponent(projectNote.trim());
    return `mailto:${PROFILE.contact.email}?subject=${subject}&body=${body}`;
  };

  const buildWhatsAppHref = () => {
    const text = encodeURIComponent(
      `Hello Alameen${senderName.trim() ? `, I am ${senderName.trim()}` : ''}. ${projectNote.trim()}`
    );
    return `https://wa.me/2349132798151?text=${text}`;
  };

  const handleDirectLaunch = (channel: 'email' | 'whatsapp') => {
    if (!projectNote.trim()) {
      setFormError('Write a short message about what you would like to build.');
      return;
    }
    setFormError('');
    const targetUrl = channel === 'email' ? buildMailtoHref() : buildWhatsAppHref();
    window.location.assign(targetUrl);
  };

  return (
    <section
      id="scene-contact"
      data-scene="6"
      className="relative min-h-screen flex flex-col justify-between pt-24 pb-12 px-4 sm:px-8"
    >
      <div className="mx-auto w-full max-w-7xl relative z-10 my-auto">
        <div className="smoked-surface rounded-2xl p-6 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Headline & Direct Channels */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-4">
              <div className="font-mono-tech text-xs tracking-[0.22em] text-[#A7DDE1] uppercase">
                06 · The Final Environment
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#E8E7E2] text-balance">
                HAVE SOMETHING WORTH BUILDING?
              </h2>
              <p className="font-editorial italic text-2xl sm:text-3xl text-[#A7DDE1]">
                Let&apos;s make it real.
              </p>
            </div>

            {/* Direct Verified Contact Channels */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 p-4 rounded-xl border border-white/10 bg-[#090A0F]/85">
                <a
                  href={`mailto:${PROFILE.contact.email}`}
                  className="flex items-center gap-3.5 min-w-0 flex-1 group"
                >
                  <Mail className="w-5 h-5 text-[#A7DDE1] shrink-0" />
                  <div className="min-w-0">
                    <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#9D9DA6]">
                      Email
                    </div>
                    <div className="text-sm sm:text-base font-medium text-[#E8E7E2] group-hover:text-[#A7DDE1] transition-colors truncate">
                      {PROFILE.contact.email}
                    </div>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-white/10 text-xs text-[#E8E7E2] hover:border-[#A7DDE1] transition-colors shrink-0"
                  aria-label="Copy email address"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#A7DDE1]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={PROFILE.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 p-4 rounded-xl border border-white/10 bg-[#090A0F]/85 hover:border-[#A7DDE1]/50 transition-colors group"
              >
                <div className="flex items-center gap-3.5">
                  <MessageCircle className="w-5 h-5 text-[#A7DDE1] shrink-0" />
                  <div>
                    <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#9D9DA6]">
                      WhatsApp
                    </div>
                    <div className="text-sm sm:text-base font-medium text-[#E8E7E2] group-hover:text-[#A7DDE1] transition-colors">
                      {PROFILE.contact.whatsappDisplay}
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#9D9DA6] group-hover:text-[#A7DDE1]" />
              </a>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={PROFILE.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 p-4 rounded-xl border border-white/10 bg-[#090A0F]/85 hover:border-[#7770E8] transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Github className="w-5 h-5 text-[#E8E7E2]" />
                    <div>
                      <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#9D9DA6]">
                        GitHub
                      </div>
                      <div className="text-sm font-medium text-[#E8E7E2] group-hover:text-[#A7DDE1]">
                        Meentv
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#9D9DA6]" />
                </a>

                <a
                  href={PROFILE.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 p-4 rounded-xl border border-white/10 bg-[#090A0F]/85 hover:border-[#7770E8] transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Linkedin className="w-5 h-5 text-[#E8E7E2]" />
                    <div>
                      <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#9D9DA6]">
                        LinkedIn
                      </div>
                      <div className="text-sm font-medium text-[#E8E7E2] group-hover:text-[#A7DDE1]">
                        Alameen Ahmed
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#9D9DA6]" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Functional Message Launcher */}
          <div className="lg:col-span-6 brushed-panel rounded-xl p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="font-display text-xl font-bold text-[#E8E7E2]">
                Start a Conversation
              </h3>
              <p className="mt-1 text-sm text-[#9D9DA6]">
                Draft your note here and open it directly in your email client or WhatsApp.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono-tech text-xs uppercase tracking-[0.16em] text-[#9D9DA6] mb-2"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-lg border border-white/15 bg-[#090A0F] text-sm text-[#E8E7E2] placeholder:text-[#9D9DA6]/60 focus:border-[#A7DDE1] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono-tech text-xs uppercase tracking-[0.16em] text-[#9D9DA6] mb-2"
                >
                  Project Idea or Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={projectNote}
                  onChange={(e) => {
                    setProjectNote(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="Tell me what you want to build..."
                  className="w-full px-4 py-3 rounded-lg border border-white/15 bg-[#090A0F] text-sm text-[#E8E7E2] placeholder:text-[#9D9DA6]/60 focus:border-[#A7DDE1] focus:outline-none resize-none"
                />
              </div>

              {formError && (
                <p className="text-xs text-[#F59E0B]" role="alert">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleDirectLaunch('email')}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E8E7E2] text-[#090A0F] text-sm font-semibold hover:bg-[#A7DDE1] transition-colors whitespace-nowrap"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send via Email</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDirectLaunch('whatsapp')}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border border-[#7770E8] bg-[#7770E8]/15 text-[#E8E7E2] text-sm font-medium hover:bg-[#7770E8]/30 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send via WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet Footer */}
      <footer className="mx-auto w-full max-w-7xl relative z-10 pt-10 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9D9DA6]">
        <div className="flex items-center gap-4">
          <MeendevLogo size="sm" />
          <span>Alameen Ahmed · Ideas Into Reality</span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <a href="#scene-arrival" className="hover:text-[#E8E7E2] transition-colors">
            Top
          </a>
          <a href="#scene-work" className="hover:text-[#E8E7E2] transition-colors">
            Work
          </a>
          <a href="#scene-about" className="hover:text-[#E8E7E2] transition-colors">
            About
          </a>
          <span>© 2026 MEENDEV</span>
        </div>
      </footer>
    </section>
  );
};
