import type { ReactNode } from 'react';
import type { Profile } from '../profiles/profiles.ts';
import { Sheet } from '../ui/Sheet.tsx';
import { FireIcon, WindIcon } from '../ui/icons.tsx';

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="my-5 text-ink/80">
    <h3 className="mb-1.5 text-lg font-medium text-ink">{title}</h3>
    {children}
  </section>
);

type AboutSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  hasAurora: boolean;
  profile: Profile;
};

export const AboutSheet = ({ isOpen, onClose, hasAurora, profile }: AboutSheetProps) => (
  <Sheet title="About" isOpen={isOpen} onClose={onClose} hasAurora={hasAurora}>
    <p className="mt-2 mb-6 text-xl/7.5">
      Vape Timer keeps the rhythm of your session, so you know when to wait and when to inhale without
      counting.
    </p>

    <Section title="How it works">
      <ul className="my-3 space-y-3">
        <li className="flex gap-3">
          <FireIcon className="mt-0.5 size-6 shrink-0 text-heat" />
          <p>
            <strong className="font-medium text-ink">Heating.</strong> The orange ring empties while your
            material warms up. {profile.heatingTime} seconds in {profile.name}.
          </p>
        </li>
        <li className="flex gap-3">
          <WindIcon className="mt-0.5 size-6 shrink-0 text-blaze" />
          <p>
            <strong className="font-medium text-ink">Inhale.</strong> The green ring empties while you breathe
            in, slowly. {profile.blazeTime} seconds in {profile.name}.
          </p>
        </li>
      </ul>
      <p>The two take turns until you stop. Tap the ring to start, pause and continue.</p>
    </Section>

    <Section title="Profiles">
      <p>
        Pick a profile with the button at the top. The runs step up the heat over a session: a cooler first
        one for the taste, a hotter last one for what is left. Set the temperature on your vaporizer and stay
        below 230°, where material starts to burn.
      </p>
      <p className="mt-2">
        Every device heats differently, so save your own times too. You can copy your profiles as text to
        share them or move them to another device.
      </p>
    </Section>

    <Section title="Hands free">
      <p>
        The app can keep your screen on, vibrate when it is time to inhale and stop by itself after a while.
        Choose a moving background in settings, or turn it off.
      </p>
    </Section>

    <Section title="Always at hand">
      <p>Install it from the menu of your browser. It works without a connection.</p>
    </Section>

    <Section title="Privacy">
      <p>
        No account, no cookies, no ads. Profiles and settings stay on your device. Visits are counted
        anonymously, to see how many people use the app and where they find it.
      </p>
    </Section>
  </Sheet>
);
