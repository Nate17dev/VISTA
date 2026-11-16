import { useId } from 'react';

/** The VISTA mark: an aperture with a chevron at its centre. */
export function VistaMark({ size = 22, muted = false }: { size?: number; muted?: boolean }): JSX.Element {
  const id = `vm-${useId().replace(/:/g, '')}`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={id} x1="8" y1="6" x2="24" y2="27" gradientUnits="userSpaceOnUse">
          <stop stopColor={muted ? '#7d7d88' : '#ffb089'} />
          <stop offset="1" stopColor={muted ? '#3a3a42' : '#e2551a'} />
        </linearGradient>
      </defs>
      <path d="M8.2 7.5h3.2L16 21.2l4.6-13.7h3.2L17.4 26h-2.8L8.2 7.5Z" fill={`url(#${id})`} />
      <path
        d="M4.6 10.2a13 13 0 0 0 0 11.6M27.4 10.2a13 13 0 0 1 0 11.6"
        stroke={muted ? '#3a3a42' : '#f0682a'}
        strokeOpacity="0.55"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}
