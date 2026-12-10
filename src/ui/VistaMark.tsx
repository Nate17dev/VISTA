/** The VISTA mark: a hexagonal shield with a V at its centre. */
export function VistaMark({ size = 22, muted = false }: { size?: number; muted?: boolean }): JSX.Element {
  const stroke = muted ? 'rgb(var(--c-line-solid))' : 'rgb(var(--c-accent))';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M16 2.5 27.5 9v14L16 29.5 4.5 23V9L16 2.5Z" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" fill={muted ? 'none' : 'rgb(var(--c-accent) / 0.08)'} />
      <path d="M10.6 11.2 16 21.4l5.4-10.2" stroke={muted ? 'rgb(var(--c-ink-faint))' : 'rgb(var(--c-ink))'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
