import React from 'react';
import { Copy } from '../lib/i18n';

interface GuidePanelProps {
  copy: Copy;
}

export const GuidePanel: React.FC<GuidePanelProps> = ({ copy }) => {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-base font-semibold text-[#11161D]">{copy.guideTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{copy.guideIntro}</p>
      </div>

      {/* Honest technical clarification */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white p-4">
        <h3 className="text-sm font-semibold text-[#11161D]">{copy.guideHonestTitle}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">{copy.guideHonestBody}</p>
      </div>

      {/* Step-by-step instructions */}
      <div className="flex flex-col divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white px-4">
        {copy.guidePoints.map((pt) => (
          <div key={pt.title} className="py-4">
            <h3 className="text-sm font-semibold text-[#11161D]">{pt.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-[#4B5563]">{pt.body}</p>
          </div>
        ))}
      </div>

      {/* Android Print Apps comparison */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-[#11161D]">{copy.guideAppsTitle}</h3>
        <div className="flex flex-col gap-2.5">
          {copy.guideApps.map((app) => (
            <div key={app.name} className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
              <div className="font-mono text-sm font-semibold text-[#0D6E6E]" dir="ltr">
                {app.name}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">{app.tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
