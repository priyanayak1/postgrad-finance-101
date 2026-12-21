import './cat.css'

export type CatMood = 'idle' | 'happy' | 'sad' | 'party' | 'sleep'

/**
 * Hand-coded line cat (~12 SVG primitives, ink stroke). Not AI-generated.
 * Dances via CSS keyframes in cat.css; all motion is disabled under prefers-reduced-motion.
 * Pass a changing `beat` to retrigger the one-shot animations (hop / tilt / spin).
 */
export function LineCat({ mood = 'idle', size = 84, beat = 0, label }: { mood?: CatMood; size?: number; beat?: number; label?: string }) {
  const closed = mood === 'happy' || mood === 'party' || mood === 'sleep'
  return (
    <svg
      key={`${mood}-${beat}`}
      className={`linecat linecat-${mood}`}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label={label ?? `Cat mascot, ${mood === 'idle' ? 'bobbing along' : mood}`}
    >
      <g className="cat-all" fill="none" stroke="#2E3A2F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {/* tail */}
        <path className="cat-tail" d="M66 84 C84 84 88 70 82 60 C79 55 84 50 88 53" />
        {/* body */}
        <path d="M36 88 C30 76 32 60 42 54 L58 54 C68 60 70 76 64 88 Z" fill="#F7F3EA" />
        {/* paws */}
        <path d="M42 88 C42 84 48 84 48 88 M52 88 C52 84 58 84 58 88" />
        <g className="cat-head">
          {/* head with ears as one outline */}
          <path d="M33 44 C31 30 33 22 34 16 L43 25 C47 24 53 24 57 25 L66 16 C67 22 69 30 67 44 C64 54 36 54 33 44 Z" fill="#F7F3EA" />
          {/* inner ears */}
          <path d="M36.5 21 L41 25.5 M63.5 21 L59 25.5" stroke="#D99A9E" strokeWidth="2" />
          {/* cheeks */}
          <circle cx="39" cy="42" r="2.6" fill="#D99A9E" stroke="none" opacity="0.7" />
          <circle cx="61" cy="42" r="2.6" fill="#D99A9E" stroke="none" opacity="0.7" />
          {/* eyes */}
          {closed ? (
            <path d="M40 35 Q43 32 46 35 M54 35 Q57 32 60 35" />
          ) : mood === 'sad' ? (
            <path d="M40 34 Q43 37 46 34 M54 34 Q57 37 60 34" />
          ) : (
            <g className="cat-eyes">
              <circle cx="43" cy="35" r="1.6" fill="#2E3A2F" />
              <circle cx="57" cy="35" r="1.6" fill="#2E3A2F" />
            </g>
          )}
          {/* nose + mouth */}
          <path d="M48.5 39.5 L51.5 39.5 L50 41.2 Z M50 41.2 Q48 44 46 42.5 M50 41.2 Q52 44 54 42.5" strokeWidth="1.6" />
          {/* whiskers */}
          <path d="M37 39 L27 37 M37 42 L28 43 M63 39 L73 37 M63 42 L72 43" strokeWidth="1.1" />
        </g>
        {mood === 'sleep' && (
          <text x="70" y="20" fontFamily="var(--serif)" fontStyle="italic" fontSize="12" fill="#2E3A2F" stroke="none" className="cat-z">
            z
          </text>
        )}
      </g>
    </svg>
  )
}
