import { Airport } from './Airport.tsx';
import { Restaurant } from './Restaurant.tsx';
import { Street } from './Street.tsx';
import { SIZE } from './ink.ts';

const DRAWN: Record<string, () => React.JSX.Element> = { restaurante: Restaurant, calle: Street, aeropuerto: Airport };

export default function Flat({ id }: { id: string }) {
  const Drawing = DRAWN[id]!;
  return <svg viewBox={`0 0 ${SIZE.width} ${SIZE.height}`} aria-hidden="true" className="block size-full"><Drawing /></svg>;
}
