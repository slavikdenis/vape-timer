import type { Background } from '../settings/settings.ts';
import { Aurora } from './Aurora.tsx';
import { Canvas } from './Canvas.tsx';

export function BackgroundView({ kind }: { kind: Background }) {
  if (kind === 'off') return null;
  return kind === 'aurora' ? <Aurora /> : <Canvas key={kind} kind={kind} />;
}
