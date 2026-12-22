import React, { useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Copy } from '../lib/i18n';

interface PWAInstallButtonProps {
  copy: Copy;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ copy }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#0D6E6E] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#084D4D] active:scale-[0.98]"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{copy.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#D5DCE0] bg-white px-3 py-1.5 text-xs font-semibold text-[#11161D] transition-colors hover:bg-[#ECEFF1]"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.installApp}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#11161D]/55 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-base font-semibold text-[#11161D]">{copy.iosInstallTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={copy.close}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#4B5563] hover:bg-[#F4F6F7]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#374151]">
                <li className="flex items-start gap-2.5">
                  <Share2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0D6E6E]" aria-hidden="true" />
                  <span>{copy.iosInstallStep1}</span>
                </li>
                <li>{copy.iosInstallStep2}</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 min-h-[44px] w-full rounded-xl bg-[#11161D] text-sm font-semibold text-white transition-colors hover:bg-[#232B35]"
              >
                {copy.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
