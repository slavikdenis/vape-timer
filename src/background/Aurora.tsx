import { ShaderAurora } from '../prototype/ShaderAurora.tsx';
import { useVariant } from '../prototype/variants.ts';
import { AuroraNow } from './AuroraNow.tsx';

export function Aurora() {
  const variant = useVariant();
  return variant === 0 ? <AuroraNow /> : <ShaderAurora variant={variant} />;
}
