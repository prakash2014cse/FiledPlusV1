import React, { useState } from 'react';
import { DeviceMode } from '../types/fsm';
import { Wifi, Battery, Signal, Smartphone, Monitor, Columns, ShieldCheck, Navigation } from 'lucide-react';

interface MobileDeviceFrameProps {
  deviceMode: DeviceMode;
  onChangeDeviceMode?: (mode: DeviceMode) => void;
  children: React.ReactNode;
}

export const MobileDeviceFrame: React.FC<MobileDeviceFrameProps> = ({
  deviceMode,
  onChangeDeviceMode,
  children
}) => {
  const [sideBySideCompare, setSideBySideCompare] = useState(false);

  if (deviceMode === 'DESKTOP') {
    return <>{children}</>;
  }

  const isIOS = deviceMode === 'MOBILE_IOS';

  const renderPhoneChassis = (platform: 'IOS' | 'ANDROID', keyPrefix: string) => {
    const isApple = platform === 'IOS';
    return (
      <div
        key={keyPrefix}
        className={`relative w-full max-w-[425px] bg-white shadow-2xl border-[11px] transition-all duration-300 overflow-hidden flex flex-col ${
          isApple
            ? 'rounded-[50px] border-slate-900 ring-4 ring-slate-300'
            : 'rounded-[34px] border-zinc-900 ring-4 ring-zinc-300'
        }`}
        style={{ minHeight: '830px', maxHeight: '890px' }}
      >
        {/* Top Hardware Bezel / Dynamic Island or Punch-Hole Camera */}
        <div
          className={`px-6 pt-3 pb-2 flex items-center justify-between text-xs font-semibold select-none ${
            isApple ? 'bg-slate-900 text-white' : 'bg-zinc-900 text-zinc-100'
          }`}
        >
          <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
            <span>09:41</span>
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-white/15 text-sky-300 font-sans">
              {isApple ? 'iOS 18' : 'Android 15'}
            </span>
          </div>

          {isApple ? (
            <div className="w-28 h-5 bg-black rounded-full mx-auto flex items-center justify-between px-2.5 border border-white/10">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[8px] text-emerald-300 font-mono">FaceID</span>
              </div>
              <div className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-700" />
            </div>
          ) : (
            <div className="flex items-center gap-1.5 bg-black/60 px-2.5 py-0.5 rounded-full border border-white/10">
              <div className="w-3 h-3 bg-black rounded-full border border-zinc-600" />
              <span className="text-[8px] text-emerald-300 font-mono flex items-center gap-0.5">
                <Navigation className="w-2.5 h-2.5" /> GPS Service
              </span>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <Signal className="w-3.5 h-3.5" />
            <Wifi className="w-3.5 h-3.5" />
            <Battery className="w-4 h-4 text-emerald-400" />
          </div>
        </div>

        {/* Platform Native Runtime Banner */}
        <div
          className={`px-3 py-1 text-[10px] font-semibold flex items-center justify-between border-b ${
            isApple
              ? 'bg-slate-800 text-sky-200 border-slate-700'
              : 'bg-zinc-800 text-emerald-200 border-zinc-700'
          }`}
        >
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" />
            {isApple
              ? 'Apple iPhone 16 Pro · SwiftUI + Capacitor SQLite'
              : 'Google Pixel 9 Pro · Jetpack Compose + Room SQLite'}
          </span>
          <span className="font-mono text-[9px] text-white/80">v2.4.0 (RAK-Z01)</span>
        </div>

        {/* Scrollable Screen Viewport */}
        <div className="flex-1 overflow-y-auto bg-slate-50 flex flex-col relative">
          {children}
        </div>

        {/* Bottom Home Indicator / Navigation Bar */}
        <div
          className={`py-2.5 flex justify-center items-center ${
            isApple ? 'bg-white border-t border-slate-200' : 'bg-zinc-900'
          }`}
        >
          {isApple ? (
            <div className="w-32 h-1.5 bg-slate-900 rounded-full opacity-80" />
          ) : (
            <div className="flex items-center gap-14 text-zinc-400">
              <div className="w-3 h-3 border-l-2 border-b-2 border-zinc-400 rotate-45" />
              <div className="w-3.5 h-3.5 rounded-full border-2 border-zinc-400" />
              <div className="w-3 h-3 border-2 border-zinc-400 rounded-xs" />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center py-4 px-2 bg-slate-200/75 min-h-[calc(100vh-4rem)] space-y-4">
      {/* Top Multi-Platform App Studio Switcher Bar */}
      <div className="w-full max-w-5xl bg-white border border-slate-300 rounded-xl px-4 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#283891] text-white flex items-center justify-center">
            <Smartphone className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-[#283891]">
              FieldPlus Grid — Native iOS &amp; Android Mobile App Studio
            </div>
            <div className="text-[11px] text-slate-500">
              Test Technician Partner App, Customer Self-Service App &amp; Supervisor Dispatch App in real time
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onChangeDeviceMode && (
            <>
              <button
                onClick={() => {
                  setSideBySideCompare(false);
                  onChangeDeviceMode('MOBILE_IOS');
                }}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer border ${
                  isIOS && !sideBySideCompare
                    ? 'bg-[#283891] text-white border-[#283891]'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>iOS (iPhone 16 Pro)</span>
              </button>
              <button
                onClick={() => {
                  setSideBySideCompare(false);
                  onChangeDeviceMode('MOBILE_ANDROID');
                }}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer border ${
                  !isIOS && !sideBySideCompare
                    ? 'bg-[#283891] text-white border-[#283891]'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Android (Pixel 9 Pro)</span>
              </button>
            </>
          )}

          <button
            onClick={() => setSideBySideCompare(!sideBySideCompare)}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer border ${
              sideBySideCompare
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>{sideBySideCompare ? 'Single Device View' : 'Side-by-Side iOS + Android'}</span>
          </button>

          {onChangeDeviceMode && (
            <button
              onClick={() => onChangeDeviceMode('DESKTOP')}
              className="px-3 py-1.5 rounded-lg font-bold bg-slate-800 hover:bg-slate-900 text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Back to Web Portal</span>
            </button>
          )}
        </div>
      </div>

      {/* Render Single Device or Dual Side-by-Side iOS + Android Frames */}
      {sideBySideCompare ? (
        <div className="w-full max-w-6xl grid grid-cols-1 xl:grid-cols-2 gap-8 justify-items-center">
          <div className="flex flex-col items-center space-y-2 w-full">
            <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-bold">
              iOS 18 App — iPhone 16 Pro (SwiftUI / Capacitor)
            </span>
            {renderPhoneChassis('IOS', 'ios-frame')}
          </div>
          <div className="flex flex-col items-center space-y-2 w-full">
            <span className="px-3 py-1 rounded-full bg-zinc-900 text-emerald-300 text-xs font-bold">
              Android 15 App — Google Pixel 9 Pro (Jetpack Compose / Capacitor)
            </span>
            {renderPhoneChassis('ANDROID', 'android-frame')}
          </div>
        </div>
      ) : (
        renderPhoneChassis(isIOS ? 'IOS' : 'ANDROID', 'single-frame')
      )}
    </div>
  );
};
