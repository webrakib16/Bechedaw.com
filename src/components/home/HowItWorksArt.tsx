type ArtProps = { className?: string };

const blobPath =
  "M40 150 C14 114 40 62 98 52 C142 28 208 34 238 64 C280 80 294 130 268 156 C246 186 178 194 122 190 C84 192 60 178 40 150 Z";

function Blob({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={id} cx="45%" cy="45%" r="65%">
          <stop offset="0%" stopColor="#fbe2cb" />
          <stop offset="100%" stopColor="#fdf4ec" />
        </radialGradient>
      </defs>
      <path d={blobPath} fill={`url(#${id})`} />
    </>
  );
}

/** Step 1 — laptop showing a simple sign-up screen. */
export function AccountArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 300 210" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="hw1-frame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a423c" />
          <stop offset="100%" stopColor="#28221e" />
        </linearGradient>
        <linearGradient id="hw1-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffaf4" />
          <stop offset="100%" stopColor="#fbeedd" />
        </linearGradient>
        <linearGradient id="hw1-avatar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d6a070" />
          <stop offset="100%" stopColor="#ad6a3b" />
        </linearGradient>
        <linearGradient id="hw1-btn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a65c27" />
          <stop offset="100%" stopColor="#7d4014" />
        </linearGradient>
        <linearGradient id="hw1-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f1ebe5" />
          <stop offset="100%" stopColor="#c7bcb3" />
        </linearGradient>
      </defs>

      <Blob id="hw1-blob" />
      <ellipse cx="150" cy="174" rx="100" ry="8" fill="#8a4210" opacity="0.14" />

      {/* Screen */}
      <rect x="58" y="32" width="184" height="124" rx="11" fill="url(#hw1-frame)" />
      <rect x="68" y="42" width="164" height="102" rx="5" fill="url(#hw1-screen)" />

      {/* Account card */}
      <circle cx="150" cy="66" r="14" fill="url(#hw1-avatar)" />
      <circle cx="150" cy="63" r="4.4" fill="#fff8f0" />
      <path d="M142.5 75 C142.5 70 157.5 70 157.5 75 Z" fill="#fff8f0" />
      <text
        x="150"
        y="94"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="700"
        fill="#7a3d10"
      >
        Account
      </text>
      <rect
        x="110"
        y="100"
        width="80"
        height="9"
        rx="4.5"
        fill="#ffffff"
        stroke="#ead9c7"
      />
      <rect x="122" y="114" width="56" height="16" rx="8" fill="url(#hw1-btn)" />
      <circle cx="146" cy="120" r="2.6" fill="#fff8f0" />
      <path d="M141.5 126.5 C141.5 123 150.5 123 150.5 126.5 Z" fill="#fff8f0" />
      <path
        d="M154 122 H158 M156 120 V124"
        stroke="#fff8f0"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Laptop base */}
      <path
        d="M38 155 H262 Q262 169 244 172 H56 Q38 169 38 155 Z"
        fill="url(#hw1-base)"
      />
      <rect x="132" y="155" width="36" height="5" rx="2.5" fill="#b3a79d" />

      {/* Sparks */}
      <g stroke="#b8692f" strokeWidth="4.5" strokeLinecap="round" fill="none">
        <path d="M232 22 L246 14" />
        <path d="M246 40 L263 37" />
        <path d="M218 12 L220 2" />
      </g>
    </svg>
  );
}

/** Step 2 — open box filled with headphones, books, a camera and a leafy sprig. */
export function BoxArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 300 210" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="hw2-box" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ecbb8b" />
          <stop offset="100%" stopColor="#cd9159" />
        </linearGradient>
        <linearGradient id="hw2-flap-left" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6d6b1" />
          <stop offset="100%" stopColor="#e0b17f" />
        </linearGradient>
        <linearGradient id="hw2-flap-right" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eec79b" />
          <stop offset="100%" stopColor="#d49d68" />
        </linearGradient>
        <linearGradient id="hw2-cup" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#473e39" />
          <stop offset="100%" stopColor="#1c1613" />
        </linearGradient>
      </defs>

      <Blob id="hw2-blob" />
      <ellipse cx="152" cy="189" rx="98" ry="7" fill="#8a4210" opacity="0.14" />

      {/* Back of the open box */}
      <path d="M78 126 L92 100 H208 L222 126 Z" fill="#d69d68" />

      {/* Leafy sprig */}
      <path
        d="M206 88 C214 74 224 58 232 42"
        stroke="#6f8f5e"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="212" cy="78" rx="12" ry="5" transform="rotate(-48 212 78)" fill="#93b77b" />
      <ellipse cx="224" cy="64" rx="12" ry="5" transform="rotate(-40 224 64)" fill="#7da069" />
      <ellipse cx="232" cy="42" rx="11" ry="5" transform="rotate(-62 232 42)" fill="#93b77b" />
      <ellipse cx="238" cy="56" rx="10" ry="4.5" transform="rotate(10 238 56)" fill="#6f8f5e" />

      {/* Headphones */}
      <path
        d="M88 100 C78 70 102 52 130 54 C142 56 148 64 150 76"
        stroke="#2f2825"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="150" cy="98" rx="15" ry="21" fill="url(#hw2-cup)" />
      <ellipse cx="147" cy="98" rx="8" ry="13" fill="#5b4e47" />
      <ellipse cx="88" cy="118" rx="17" ry="24" fill="url(#hw2-cup)" />
      <ellipse cx="91" cy="118" rx="9" ry="15" fill="#5b4e47" />

      {/* Books */}
      <rect x="144" y="94" width="70" height="14" rx="2.5" fill="#7f9d84" />
      <rect x="150" y="98" width="58" height="6" rx="1" fill="#fff4e6" />
      <rect x="150" y="108" width="68" height="14" rx="2.5" fill="#b4533c" />
      <rect x="156" y="112" width="56" height="6" rx="1" fill="#fff4e6" />

      {/* Camera */}
      <rect x="182" y="60" width="18" height="9" rx="2.5" fill="#2c2622" />
      <rect x="168" y="66" width="46" height="28" rx="6" fill="#3a332e" />
      <circle cx="191" cy="80" r="10.5" fill="#221c19" stroke="#e2bc92" strokeWidth="2.2" />
      <circle cx="191" cy="80" r="5.5" fill="#50453e" />
      <circle cx="188.5" cy="77.5" r="1.8" fill="#a8988a" />
      <circle cx="206" cy="72" r="2" fill="#e0b070" />

      {/* Box front */}
      <path
        d="M64 124 H236 L228 182 Q227 188 220 188 H80 Q73 188 72 182 Z"
        fill="url(#hw2-box)"
      />
      <line x1="150" y1="124" x2="150" y2="188" stroke="#b97f4d" strokeWidth="1.5" opacity="0.45" />
      <rect x="142" y="124" width="16" height="26" fill="#b98659" opacity="0.8" />

      {/* Open flaps */}
      <path
        d="M64 124 L20 102 Q13 99 16 108 L36 142 L74 134 Z"
        fill="url(#hw2-flap-left)"
      />
      <path
        d="M236 124 L280 102 Q287 99 284 108 L264 142 L226 134 Z"
        fill="url(#hw2-flap-right)"
      />
    </svg>
  );
}

/** Step 3 — shield with a padlock. */
export function ShieldArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 300 210" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="hw3-outer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffbf5" />
          <stop offset="100%" stopColor="#f9e9d7" />
        </linearGradient>
        <linearGradient id="hw3-inner" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bd7037" />
          <stop offset="100%" stopColor="#8a4a1c" />
        </linearGradient>
        <linearGradient id="hw3-lock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffbf6" />
          <stop offset="100%" stopColor="#efdcc7" />
        </linearGradient>
      </defs>

      <Blob id="hw3-blob" />
      <ellipse cx="150" cy="200" rx="80" ry="6" fill="#8a4210" opacity="0.14" />

      {/* Shield */}
      <path
        d="M150 28 L240 62 V126 C240 164 200 190 150 204 C100 190 60 164 60 126 V62 Z"
        fill="url(#hw3-outer)"
        stroke="#f5e0ca"
        strokeWidth="2"
      />
      <path
        d="M150 44 L226 74 V125 C226 157 190 179 150 191 C110 179 74 157 74 125 V74 Z"
        fill="url(#hw3-inner)"
      />
      <path
        d="M150 44 L226 74 V125 C226 157 190 179 150 191 Z"
        fill="#6f3507"
        opacity="0.28"
      />
      <path
        d="M150 44 L226 74 V125 C226 157 190 179 150 191 C110 179 74 157 74 125 V74 Z"
        fill="none"
        stroke="#e0a870"
        strokeWidth="2"
        opacity="0.45"
      />

      {/* Padlock */}
      <path
        d="M131 118 V106 C131 90 169 90 169 106 V118"
        stroke="#fff6ea"
        strokeWidth="11"
        strokeLinecap="round"
        fill="none"
      />
      <rect x="119" y="113" width="62" height="52" rx="10" fill="url(#hw3-lock)" />
      <circle cx="150" cy="134" r="6.5" fill="#8a4a1f" />
      <rect x="146.7" y="136" width="6.6" height="16" rx="3.3" fill="#8a4a1f" />

      {/* Sparks */}
      <g stroke="#b8692f" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M236 52 L250 44" />
        <path d="M246 72 L264 70" />
        <path d="M222 36 L228 24" />
      </g>
    </svg>
  );
}

/** Step 4 — delivered box with a check badge and a five-star review bubble. */
export function ReviewArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 300 210" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="hw4-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f4cfa4" />
          <stop offset="100%" stopColor="#e8b985" />
        </linearGradient>
        <linearGradient id="hw4-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#efc393" />
          <stop offset="100%" stopColor="#d8a06a" />
        </linearGradient>
        <linearGradient id="hw4-star" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#da8a3a" />
          <stop offset="100%" stopColor="#ae5c1d" />
        </linearGradient>
      </defs>

      <Blob id="hw4-blob" />
      <ellipse cx="160" cy="191" rx="88" ry="7" fill="#8a4210" opacity="0.14" />

      {/* Review bubble */}
      <path
        d="M188 58 L176 84 L206 62 Z"
        fill="#fffaf3"
        stroke="#b86a35"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <rect
        x="138"
        y="18"
        width="140"
        height="46"
        rx="14"
        fill="#fffaf3"
        stroke="#b86a35"
        strokeWidth="2.5"
      />
      <g fill="url(#hw4-star)">
        {[158, 183, 208, 233, 258].map((cx) => (
          <path
            key={cx}
            d="M12 2 L15.09 8.26 L22 9.27 L17 14.14 L18.18 21.02 L12 17.77 L5.82 21.02 L7 14.14 L2 9.27 L8.91 8.26 Z"
            transform={`translate(${cx - 10.56} 30.44) scale(0.88)`}
          />
        ))}
      </g>

      {/* Box */}
      <path d="M92 116 L118 92 H252 L226 116 Z" fill="url(#hw4-top)" />
      <path
        d="M92 116 H226 V180 Q226 187 219 187 H99 Q92 187 92 180 Z"
        fill="url(#hw4-front)"
      />
      <path
        d="M226 116 L252 92 V158 Q252 164 247 167 L226 180 Z"
        fill="#c58b57"
      />
      <path d="M160 116 L186 92 H206 L180 116 Z" fill="#b5845a" opacity="0.85" />
      <rect x="160" y="116" width="20" height="34" fill="#b5845a" opacity="0.85" />

      {/* Check badge */}
      <circle cx="200" cy="155" r="22" fill="#fffaf3" stroke="#f3e3d2" strokeWidth="1.5" />
      <path
        d="M190 155 L197 162 L211 146"
        stroke="#a9571f"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Sparks */}
      <g stroke="#c07a45" strokeWidth="4.5" strokeLinecap="round" fill="none">
        <path d="M74 84 L62 76" />
        <path d="M86 70 L80 56" />
        <path d="M60 100 L46 98" />
      </g>
    </svg>
  );
}
