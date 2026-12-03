import React from 'react';
import { DeviceMode } from '../types/fsm';
import { Wifi, Battery, Signal } from 'lucide-react';

interface MobileDeviceFrameProps {
  deviceMode: DeviceMode;
  children: React.ReactNode;
}

export const MobileDeviceFrame: React.FC<MobileDeviceFrameProps> = ({ deviceMode, children }) => {
  if (deviceMode === 'DESKTOP') {
    return <>{children}</>;
  }

  const isIos = deviceMode === 'MOBILE_IOS';

  return (
    <div className="py-6 flex flex-col items-center justify-center">
      {/* Device Shell Label */}
      <div className="mb-4 text-center">
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
          {isIos ? 'Apple iPhone 16 Pro · iOS 18 (Capacitor Native Shell)' : 'Google Pixel 9 Pro · Android 15 (Capacitor Native Shell)'}
        </div>
        <div className="text-[11px] text-slate-400">
          Testing native touch targets, camera plugins, and offline sync queue
        </div>
      </div>

      {/* Hardware Chassis */}
      <div
        className={`relative shadow-2xl transition-all ${
          isIos
            ? 'w-[390px] h-[830px] rounded-[52px] bg-slate-900 border-[10px] border-slate-800 ring-1 ring-slate-700/50'
            : 'w-[400px] h-[840px] rounded-[44px] bg-slate-950 border-[10px] border-slate-900 ring-1 ring-slate-800'
        }`}
      >
        {/* Dynamic Island (iOS) or Camera Hole (Android) */}
        {isIos ? (
          <div className="absolute top-2.5 left-1/2 transform -translate-x-1/2 w-28 h-7 bg-black rounded-full z-40 flex items-center justify-end pr-2.5 gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-900/90 border border-slate-800"></div>
          </div>
        ) : (
          <div className="absolute top-3 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-black rounded-full z-40 ring-1 ring-slate-800"></div>
        )}

        {/* Mobile Status Bar */}
        <div className="absolute top-0 inset-x-0 h-10 px-8 flex items-center justify-between text-white text-[11px] font-mono z-30 select-none">
          <span>09:41</span>
          <div className="flex items-center gap-1.5 opacity-90">
            <Signal className="w-3 h-3" />
            <Wifi className="w-3 h-3" />
            <Battery className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Screen Viewport with internal scroll */}
        <div className="w-full h-full pt-10 pb-8 overflow-y-auto rounded-[40px] bg-slate-50">
          {children}
        </div>

        {/* Home Navigation Indicator (Bottom bar) */}
        <div className="absolute bottom-1.5 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-white/40 rounded-full z-40"></div>
      </div>
    </div>
  );
};
