// Five drawn faces, one per mood level. Same line weight and colour as the rest of the app,
// where emoji look different on every phone.
const mouths = ['', 'M8.5 17c1.8-2.4 5.2-2.4 7 0', 'M8.8 16.4c1.7-1.2 4.7-1.2 6.4 0', 'M9 15.8h6', 'M8.6 15c1.8 1.7 5 1.7 6.8 0', 'M8 14.2c1.5 4 6.500 4 8 0z'];

export default function MoodFace({ level, className }: { level: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d={mouths[level] || mouths[3]} fill={level === 5 ? 'currentColor' : 'none'} />
      {level === 1 ? <path d="M7.6 10c.8.7 1.800.7 2.600 0M13.800 10c.8.7 1.800.7 2.600 0" /> : <path strokeWidth="2.4" d="M9 9.800v.1M15 9.800v.1" />}
    </svg>
  );
}
