import React, { useState } from 'react';
import { Sliders, ChevronUp, ChevronDown } from 'lucide-react';
import { DEMO_PRESETS, DemoPresetId } from '../services/mockData';

interface DemoControlBarProps {
  activePreset: DemoPresetId;
  onSelectPreset: (id: DemoPresetId) => void;
}

export default function DemoControlBar({
  activePreset,
  onSelectPreset,
}: DemoControlBarProps) {
  const [expanded, setExpanded] = useState(false);
  const current = DEMO_PRESETS.find((p) => p.id === activePreset) ?? DEMO_PRESETS[2];

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {expanded && (
        <div className="parchment-card mb-2 w-72 sm:w-80 rounded-2xl p-3.5">
          <div className="border-b-2 border-[#987054]/30 pb-2 mb-2">
            <p className="font-serif text-sm font-extrabold text-[#2A160B]">
              Demo Control Bar
            </p>
            <p className="text-[11px] font-semibold text-[#4A2C2A]">
              Switch hackathon presentation states instantly
            </p>
          </div>
          <div className="space-y-1.5">
            {DEMO_PRESETS.map((preset) => {
              const isSelected = preset.id === activePreset;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onSelectPreset(preset.id);
                    setExpanded(false);
                  }}
                  className={`w-full rounded-xl border-2 p-2 text-left transition-all ${
                    isSelected
                      ? 'border-[#2A160B] bg-[#FFD166]/45 shadow-sm'
                      : 'border-[#987054]/25 bg-white/75 hover:bg-amber-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-pixel text-xs font-bold text-[#2A160B]">
                      {preset.label}
                    </span>
                    {isSelected && (
                      <span className="rounded-full bg-[#2D6A4F] px-2 py-0.5 text-[9px] font-extrabold text-white">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#4A2C2A]">
                    {preset.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="wood-sign inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[#F8F7F1] hover:brightness-110 transition-all"
      >
        <Sliders className="h-3.5 w-3.5 text-[#FFD166]" />
        <span className="font-pixel text-[#FFD166]">Demo:</span>
        <span>{current.shortLabel}</span>
        {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}
