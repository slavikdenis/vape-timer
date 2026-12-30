import type { ReactNode } from 'react';
import type { Settings } from '../settings/settings.ts';
import { Sheet } from '../ui/Sheet.tsx';
import { FireIcon, WindIcon } from '../ui/icons.tsx';

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="my-4 text-ink/80">
    <h3 className="mb-2 text-xl/7.5 font-medium text-ink">{title}</h3>
    {children}
  </section>
);

type AboutSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
};

export const AboutSheet = ({ isOpen, onClose, settings }: AboutSheetProps) => (
  <Sheet title="About" isOpen={isOpen} onClose={onClose}>
    <Section title="Why a timer">
      <p>
        Material needs time to heat up, and it is easy to lose count. Vape Timer counts for you and shows when
        to wait and when to inhale.
      </p>
    </Section>

    <Section title="The two phases">
      <ul className="space-y-3">
        <li className="flex gap-3">
          <FireIcon className="mt-0.5 size-6 shrink-0 text-heat" />
          <p>
            <strong className="text-ink">Heating</strong>, {settings.heatingTime} seconds. Wait while the
            material heats up.
          </p>
        </li>
        <li className="flex gap-3">
          <WindIcon className="mt-0.5 size-6 shrink-0 text-brand" />
          <p>
            <strong className="text-ink">Blaze</strong>, {settings.blazeTime} seconds. Inhale, slowly and for
            longer.
          </p>
        </li>
      </ul>
      <p className="mt-3">They take turns until you pause or reset the timer.</p>
    </Section>

    <Section title="Make it yours">
      <p>
        In settings you can change both times and let Auto Stop end the session after a while. The app can
        also keep your screen on, and vibrate when it is time to inhale.
      </p>
    </Section>

    <Section title="No tracking">
      <p>
        No account, no analytics, no cookies. Your settings stay on this device, and the app works offline.
        You can install it from the menu of your browser.
      </p>
    </Section>
  </Sheet>
);
