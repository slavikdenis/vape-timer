import '@fontsource-variable/geist';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import { useEffect, useState } from 'react';
import { Ambient } from './Ambient.tsx';
import { Sheets } from './Sheets.tsx';
import { VariantA } from './VariantA.tsx';
import { VariantB } from './VariantB.tsx';
import { VariantC } from './VariantC.tsx';
import { VariantD } from './VariantD.tsx';
import { VariantE } from './VariantE.tsx';
import { VariantF } from './VariantF.tsx';
import { VariantG } from './VariantG.tsx';
import { VariantH } from './VariantH.tsx';
import { VariantI } from './VariantI.tsx';
import { usePrototype } from './model.ts';
import './prototype.css';
import './mixes.css';

const VARIANTS = [
  { key: 'F', name: 'Lantern', View: VariantF, background: 'Aurora' },
  { key: 'G', name: 'Orbit', View: VariantG, background: 'Off' },
  { key: 'H', name: 'Hearth', View: VariantH, background: 'Embers' },
  { key: 'I', name: 'Ripples', View: VariantI, background: 'Waves' },
  { key: 'A', name: 'Halo', View: VariantA, background: 'Aurora' },
  { key: 'B', name: 'Tide', View: VariantB, background: 'Off' },
  { key: 'C', name: 'Flip', View: VariantC, background: 'Off' },
  { key: 'D', name: 'Breath', View: VariantD, background: 'Aurora' },
  { key: 'E', name: 'Deck', View: VariantE, background: 'Embers' },
] as const;

const indexFromUrl = () => {
  const key = new URLSearchParams(location.search).get('variant')?.toUpperCase();
  return Math.max(
    0,
    VARIANTS.findIndex((one) => one.key === key),
  );
};

export function Prototype() {
  const [index, setIndex] = useState(indexFromUrl);
  const [isFast, setIsFast] = useState(false);
  const { key, name, View, background } = VARIANTS[index];
  const app = usePrototype(isFast ? 5 : 1, background);

  const go = (by: number) => {
    const next = (index + by + VARIANTS.length) % VARIANTS.length;
    history.replaceState(null, '', `?variant=${VARIANTS[next].key}`);
    setIndex(next);
  };

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || app.sheet) return;
      if (event.key === 'ArrowLeft') go(-1);
      if (event.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  return (
    <div
      className="proto"
      data-variant={key}
      data-mix={'FGHI'.includes(key)}
      data-phase={app.timer.phase}
      data-status={app.timer.status}
    >
      <div className="proto-screen">
        <Ambient kind={app.background} />
        <View app={app} />
        <Sheets app={app} />
      </div>
      <nav className="proto-switcher" aria-label="Prototype">
        <button type="button" aria-label="Previous design" onClick={() => go(-1)}>
          ←
        </button>
        <span>
          {key} · {name}
        </span>
        <button type="button" aria-label="Next design" onClick={() => go(1)}>
          →
        </button>
        <button type="button" aria-pressed={isFast} onClick={() => setIsFast(!isFast)}>
          5× speed
        </button>
      </nav>
    </div>
  );
}
