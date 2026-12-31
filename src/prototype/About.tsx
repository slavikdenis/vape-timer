import type { ReactNode } from 'react';
import { FireIcon, WindIcon } from '../ui/icons.tsx';
import type { Profile } from './model.ts';

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="my-5 text-ink/80">
    <h3 className="mb-1.5 text-lg font-medium text-ink">{title}</h3>
    {children}
  </section>
);

export const About = ({ profile }: { profile: Profile }) => (
  <>
    <p className="mt-4 mb-6 text-xl/7.5">
      Vape Timer keeps the rhythm of your session, so you know when to wait and when to inhale without
      counting.
    </p>

    <Section title="How it works">
      <ul className="my-3 space-y-3">
        <li className="flex gap-3">
          <FireIcon className="mt-0.5 size-6 shrink-0" style={{ color: 'var(--heat)' }} />
          <p>
            <strong className="font-medium text-ink">Heating.</strong> The orange ring empties while your
            material warms up. {profile.heat} seconds in {profile.name}.
          </p>
        </li>
        <li className="flex gap-3">
          <WindIcon className="mt-0.5 size-6 shrink-0" style={{ color: 'var(--blaze)' }} />
          <p>
            <strong className="font-medium text-ink">Inhale.</strong> The green ring empties while you breathe
            in, slowly. {profile.blaze} seconds in {profile.name}.
          </p>
        </li>
      </ul>
      <p>The two take turns until you stop. Tap the ring to start, pause and continue.</p>
    </Section>

    <Section title="Profiles">
      <p>
        Every device heats differently. Pick a profile with the button at the top, or save your own times. You
        can copy your profiles as text to share them or move them to another device.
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
  </>
);
