const SIZE = 170;
const STROKE = 8;
const RADIUS = SIZE / 2 - STROKE;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type ProgressRingProps = { fraction: number; className: string };

export const ProgressRing = ({ fraction, className }: ProgressRingProps) => (
  <svg
    aria-hidden
    width={SIZE}
    height={SIZE}
    fill="none"
    strokeWidth={STROKE}
    strokeLinecap="round"
    className="-rotate-90"
  >
    <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} className="stroke-muted/10" />
    <circle
      cx={SIZE / 2}
      cy={SIZE / 2}
      r={RADIUS}
      strokeDasharray={CIRCUMFERENCE}
      strokeDashoffset={(1 - fraction) * CIRCUMFERENCE}
      className={className}
    />
  </svg>
);
