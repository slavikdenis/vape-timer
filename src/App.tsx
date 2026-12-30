import { useEffect, useState } from 'react';
import { AboutSheet } from './about/AboutSheet.tsx';
import { useLeaveWarning } from './device/useLeaveWarning.ts';
import { useWakeLock } from './device/useWakeLock.ts';
import { VIBRATION, vibrate } from './device/vibration.ts';
import { UpdatePrompt } from './pwa/UpdatePrompt.tsx';
import { SettingsSheet } from './settings/SettingsSheet.tsx';
import { useSettings } from './settings/useSettings.ts';
import { TimerFace } from './timer/TimerFace.tsx';
import { phaseAt } from './timer/phases.ts';
import { useTimer } from './timer/useTimer.ts';
import { CircleButton } from './ui/CircleButton.tsx';
import { Toast } from './ui/Toast.tsx';
import { QuestionIcon, SettingsIcon } from './ui/icons.tsx';

const AUTO_STOP_MESSAGE_MS = 3000;

export function App() {
  const [settings, changeSettings] = useSettings();
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [didAutoStop, setDidAutoStop] = useState(false);

  const timer = useTimer({
    stopAfterMs: settings.autoStopTimer ? settings.autoStopTime * 1000 : Infinity,
    onAutoStop: () => {
      setDidAutoStop(true);
      if (settings.vibrations) vibrate(VIBRATION.autoStop);
    },
  });
  const current = phaseAt(timer.elapsedMs, {
    heatingMs: settings.heatingTime * 1000,
    blazeMs: settings.blazeTime * 1000,
  });
  const isRunning = timer.status === 'RUNNING';

  useWakeLock(isRunning && settings.screenWakeLock);
  useLeaveWarning(isRunning);

  useEffect(() => {
    if (current.phase === 'BLAZE' && settings.vibrations) vibrate(VIBRATION.blazeStarts);
  }, [current.phase, settings.vibrations]);

  useEffect(() => {
    if (!didAutoStop) return;
    const timeout = setTimeout(() => setDidAutoStop(false), AUTO_STOP_MESSAGE_MS);
    return () => clearTimeout(timeout);
  }, [didAutoStop]);

  return (
    <main className="grid h-dvh place-items-center">
      <TimerFace
        status={timer.status}
        elapsedMs={timer.elapsedMs}
        current={current}
        onStart={timer.start}
        onPause={timer.pause}
        onReset={timer.reset}
      />

      <CircleButton
        aria-label="About Vape Timer"
        onClick={() => setIsAboutOpen(true)}
        className="absolute bottom-5 left-5 size-13.5 border-3 border-muted"
      >
        <QuestionIcon className="size-8.5" />
      </CircleButton>
      <CircleButton
        aria-label="Open settings"
        onClick={() => setIsSettingsOpen(true)}
        className="absolute right-5 bottom-5 size-13.5 border-3 border-muted"
      >
        <SettingsIcon className="size-6" />
      </CircleButton>

      <AboutSheet isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} settings={settings} />
      <SettingsSheet
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onChange={changeSettings}
        timerStatus={timer.status}
        onResetTimer={timer.reset}
      />

      {didAutoStop && (
        <Toast title="Timer stopped" onClose={() => setDidAutoStop(false)}>
          Timer has been automatically stopped via Auto Stop timer.
        </Toast>
      )}
      <UpdatePrompt isTimerIdle={timer.status === 'IDLE'} />
    </main>
  );
}
