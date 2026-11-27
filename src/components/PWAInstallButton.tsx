import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        className={`inline-flex items-center gap-2 rounded-lg bg-[#1E3A8A] font-medium text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap shrink-0 dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD] ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
        }`}
      >
        <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Install App</span>
      </button>
    );
  }

  // iOS Safari or desktop manual install guidance
  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap shrink-0 dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F] ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
        }`}
      >
        <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{isIOS ? 'Install on iOS' : 'Offline Install Guide'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-6 shadow-xl dark:border-[#332E27] dark:bg-[#1E1C19]">
            <div className="flex items-start justify-between gap-4">
              <h3
                id="pwa-install-guide-title"
                className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
              >
                {isIOS ? 'Install Tikun Korim on iPhone / iPad' : 'Install for Offline Synagogue Use'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="rounded-md p-1 text-[#696054] hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                <li>
                  <strong className="text-[#1C1917] dark:text-[#F2ECE1]">1.</strong> Tap the{' '}
                  <strong className="text-[#1C1917] dark:text-[#F2ECE1]">Share</strong> button in Safari&apos;s toolbar.
                </li>
                <li>
                  <strong className="text-[#1C1917] dark:text-[#F2ECE1]">2.</strong> Scroll down and select{' '}
                  <strong className="text-[#1C1917] dark:text-[#F2ECE1]">Add to Home Screen</strong>.
                </li>
                <li>
                  <strong className="text-[#1C1917] dark:text-[#F2ECE1]">3.</strong> Open Tikun Korim from your home screen—all cached parshiyot and synthesized trope audio work completely offline.
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                <li>
                  <strong className="text-[#1C1917] dark:text-[#F2ECE1]">1.</strong> In Chrome, Edge, or Brave, click the{' '}
                  <strong className="text-[#1C1917] dark:text-[#F2ECE1]">Install icon</strong> in the browser address bar (or open the browser menu and select{' '}
                  <strong className="text-[#1C1917] dark:text-[#F2ECE1]">Install Tikun Korim</strong>).
                </li>
                <li>
                  <strong className="text-[#1C1917] dark:text-[#F2ECE1]">2.</strong> Before heading to shul, download any weekly parshiyot you need in the Library tab—they stay saved offline on this device.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full rounded-lg bg-[#1E3A8A] py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#172E6E] dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
