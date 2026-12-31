import { useEffect, useState } from 'react';
import { AboutSheet } from './about/AboutSheet.tsx';
import { BackgroundView } from './background/BackgroundView.tsx';
import { useLeaveWarning } from './device/useLeaveWarning.ts';
import { useWakeLock } from './device/useWakeLock.ts';
import { VIBRATION, vibrate } from './device/vibration.ts';
import { ProfilesSheet } from './profiles/ProfilesSheet.tsx';
import { roundSeconds } from './profiles/profiles.ts';
import { useProfiles } from './profiles/useProfiles.ts';
import { Switcher } from './prototype/Switcher.tsx';
import { UpdatePrompt } from './pwa/UpdatePrompt.tsx';
import { SettingsSheet } from './settings/SettingsSheet.tsx';
import { autoStopSeconds } from './settings/settings.ts';
import { useSettings } from './settings/useSettings.ts';
import { Halo } from './timer/Halo.tsx';
import { phaseAt } from './timer/phases.ts';
import { useTimer } from './timer/useTimer.ts';
import { ConfirmDialog } from './ui/ConfirmDialog.tsx';
import { Toast } from './ui/Toast.tsx';
import { CloverIcon, SettingsIcon } from './ui/icons.tsx';

const AUTO_STOP_MESSAGE_MS = 3000;

export function App() {
  const [settings, changeSettings] = useSettings();
  const profiles = useProfiles();
  const profile = profiles.selected;
  const round = roundSeconds(profile);
  const [openSheet, setOpenSheet] = useState<'about' | 'profiles' | 'settings' | null>(null);
  /** Counts how often the profiles were opened: each time they start at the list again. */
  const [profilesVisit, setProfilesVisit] = useState(0);
  const [didAutoStop, setDidAutoStop] = useState(false);
  const [changeToConfirm, setChangeToConfirm] = useState<(() => void) | null>(null);

  const timer = useTimer({
    stopAfterMs: settings.autoStopTimer ? autoStopSeconds(settings.autoStopTime, round) * 1000 : Infinity,
    onAutoStop: () => {
      setDidAutoStop(true);
      if (settings.vibrations) vibrate(VIBRATION.autoStop);
    },
  });
  const current = phaseAt(timer.elapsedMs, {
    heatingMs: profile.heatingTime * 1000,
    blazeMs: profile.blazeTime * 1000,
  });
  const isIdle = timer.status === 'IDLE';
  const isRunning = timer.status === 'RUNNING';
  const hasAurora = settings.background === 'aurora';
  const closeSheet = () => setOpenSheet(null);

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
    <main data-phase={current.phase} className="screen">
      <BackgroundView kind={settings.background} />
      <Switcher />

      <button
        type="button"
        aria-label={`Profile: ${profile.name}`}
        onClick={() => {
          setProfilesVisit(profilesVisit + 1);
          setOpenSheet('profiles');
        }}
        className="pill max-w-full gap-2.5 px-4.5 font-medium"
      >
        <span className="truncate">{profile.name}</span>
        {profile.temperature !== undefined && <span>{profile.temperature}°</span>}
        <span className="text-ink/60 tabular-nums">
          {profile.heatingTime} / {profile.blazeTime}
        </span>
      </button>

      <Halo
        status={timer.status}
        elapsedMs={timer.elapsedMs}
        current={current}
        onStart={timer.start}
        onPause={timer.pause}
      />

      <nav className="flex w-full items-center justify-between">
        <button
          type="button"
          aria-label="About Vape Timer"
          onClick={() => setOpenSheet('about')}
          className="corner-button"
        >
          <CloverIcon className="size-6" />
        </button>
        {!isIdle && (
          <button type="button" aria-label="Reset timer" onClick={timer.reset} className="pill px-6">
            Reset
          </button>
        )}
        <button
          type="button"
          aria-label="Open settings"
          onClick={() => setOpenSheet('settings')}
          className="corner-button"
        >
          <SettingsIcon className="size-6" />
        </button>
      </nav>

      <AboutSheet
        isOpen={openSheet === 'about'}
        onClose={closeSheet}
        hasAurora={hasAurora}
        profile={profile}
      />
      <ProfilesSheet
        key={profilesVisit}
        isOpen={openSheet === 'profiles'}
        onClose={closeSheet}
        hasAurora={hasAurora}
        profiles={profiles}
        onTimesChange={(change) => {
          if (isIdle) change();
          else setChangeToConfirm(() => change);
        }}
      />
      <SettingsSheet
        isOpen={openSheet === 'settings'}
        onClose={closeSheet}
        settings={settings}
        onChange={changeSettings}
        round={round}
      />

      <ConfirmDialog
        isOpen={changeToConfirm !== null}
        title="End this session?"
        text="Changing the profile resets the timer."
        cancelLabel="Keep going"
        confirmLabel="End session"
        onCancel={() => setChangeToConfirm(null)}
        onConfirm={() => {
          timer.reset();
          changeToConfirm?.();
          setChangeToConfirm(null);
        }}
      />

      {didAutoStop && (
        <Toast title="Timer stopped" onClose={() => setDidAutoStop(false)}>
          Auto Stop ended the session.
        </Toast>
      )}
      <UpdatePrompt isTimerIdle={isIdle} />
    </main>
  );
}
