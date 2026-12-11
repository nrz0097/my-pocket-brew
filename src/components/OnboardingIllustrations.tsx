export function IllustrationDialIn() {
  return (
    <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="gradDialIn" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.03" />
        </radialGradient>
        <linearGradient id="streamGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C26017" />
          <stop offset="100%" stopColor="#F29C4B" />
        </linearGradient>
      </defs>

      {/* Background Aura */}
      <circle cx="120" cy="120" r="105" fill="url(#gradDialIn)" />

      {/* Portafilter Handle */}
      <rect x="25" y="78" width="55" height="14" rx="7" fill="var(--text-muted)" opacity="0.8" />
      <path d="M80 77 L95 72 L95 98 L80 93 Z" fill="var(--text-muted)" opacity="0.9" />

      {/* Portafilter Basket Head */}
      <path
        d="M90 70 H150 C154 70 156 73 154 77 L142 108 C140 112 136 115 131 115 H109 C104 115 100 112 98 108 L86 77 C84 73 86 70 90 70 Z"
        fill="var(--surface-2)"
        stroke="var(--border)"
        strokeWidth="3"
      />
      <rect x="86" y="65" width="68" height="8" rx="4" fill="var(--text)" />

      {/* Double Spout */}
      <path d="M112 115 L108 126 H116 L118 115 Z" fill="var(--text)" />
      <path d="M128 115 L124 126 H132 L130 115 Z" fill="var(--text)" />

      {/* Espresso Flow Streams */}
      <line x1="112" y1="126" x2="114" y2="152" stroke="url(#streamGrad)" strokeWidth="4" strokeLinecap="round" />
      <line x1="128" y1="126" x2="126" y2="152" stroke="url(#streamGrad)" strokeWidth="4" strokeLinecap="round" />

      {/* Espresso Cup */}
      <path
        d="M96 150 H144 V170 C144 183 133 194 120 194 C107 194 96 183 96 170 V150 Z"
        fill="var(--surface)"
        stroke="var(--border)"
        strokeWidth="3"
      />
      {/* Cup Handle */}
      <path
        d="M144 156 C155 156 162 163 162 172 C162 181 155 186 144 186"
        fill="none"
        stroke="var(--border)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Crema layer */}
      <ellipse cx="120" cy="154" rx="22" ry="4" fill="#F29C4B" opacity="0.9" />

      {/* Floating Badge: Stopwatch / Ratio */}
      <g transform="translate(142, 60)">
        <rect x="0" y="0" width="76" height="34" rx="17" fill="var(--surface)" stroke="var(--border)" strokeWidth="2" />
        <circle cx="17" cy="17" r="9" fill="var(--accent)" opacity="0.2" />
        <circle cx="17" cy="17" r="5" fill="var(--accent)" />
        <text
          x="34"
          y="22"
          fill="var(--text)"
          fontSize="13"
          fontWeight="800"
          fontFamily="system-ui, sans-serif"
        >
          28s
        </text>
      </g>
    </svg>
  )
}

export function IllustrationPourOver() {
  return (
    <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="gradPour" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0.05" />
        </radialGradient>
      </defs>

      {/* Background Aura */}
      <circle cx="120" cy="120" r="105" fill="url(#gradPour)" />

      {/* Gooseneck Spout (Pours into dripper) */}
      <path
        d="M45 50 C70 50 85 70 95 102"
        fill="none"
        stroke="var(--text)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="95" cy="102" r="4" fill="var(--text)" />

      {/* Water Stream */}
      <path
        d="M95 106 Q100 120 108 135"
        fill="none"
        stroke="#38bdf8"
        strokeWidth="3"
        strokeDasharray="4 3"
        strokeLinecap="round"
      />

      {/* V60 Dripper */}
      <polygon
        points="70,120 170,120 135,170 105,170"
        fill="var(--surface)"
        stroke="var(--border)"
        strokeWidth="3"
      />
      {/* Dripper Base Ring */}
      <rect x="90" y="170" width="60" height="8" rx="4" fill="var(--surface-2)" stroke="var(--border)" strokeWidth="2" />

      {/* Dripper Ribs */}
      <line x1="85" y1="124" x2="112" y2="166" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
      <line x1="120" y1="124" x2="120" y2="166" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
      <line x1="155" y1="124" x2="128" y2="166" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />

      {/* Server Glass Pitcher below */}
      <path
        d="M98 178 L90 205 C88 212 94 218 102 218 H138 C146 218 152 212 150 205 L142 178 Z"
        fill="var(--surface)"
        stroke="var(--border)"
        strokeWidth="3"
        opacity="0.8"
      />
      {/* Brew Liquid in Server */}
      <path
        d="M94 200 L91 207 C90 211 93 214 98 214 H142 C147 214 150 211 149 207 L146 200 Z"
        fill="#C26017"
        opacity="0.85"
      />

      {/* Floating Recipe Badge */}
      <g transform="translate(142, 65)">
        <rect x="0" y="0" width="76" height="34" rx="17" fill="var(--surface)" stroke="var(--border)" strokeWidth="2" />
        <circle cx="17" cy="17" r="5" fill="#eab308" />
        <text
          x="32"
          y="22"
          fill="var(--text)"
          fontSize="12"
          fontWeight="800"
          fontFamily="system-ui, sans-serif"
        >
          1:15
        </text>
      </g>
    </svg>
  )
}

export function IllustrationRecipeBar() {
  return (
    <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="gradRecipe" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.03" />
        </radialGradient>
      </defs>

      {/* Background Aura */}
      <circle cx="120" cy="120" r="105" fill="url(#gradRecipe)" />

      {/* Beverage Glass Tumbler */}
      <path
        d="M85 70 L96 195 C97 203 103 208 111 208 H129 C137 208 143 203 144 195 L155 70 Z"
        fill="var(--surface)"
        stroke="var(--border)"
        strokeWidth="3"
      />

      {/* Drink Layers */}
      {/* Syrup Bottom Layer */}
      <path
        d="M97 185 L98 196 C98 202 103 205 109 205 H131 C137 205 142 202 142 196 L143 185 Z"
        fill="#b45309"
      />
      {/* Milk Middle Layer */}
      <polygon points="93,135 147,135 143,185 97,185" fill="#f8fafc" opacity="0.9" />
      {/* Coffee / Matcha Top Layer */}
      <polygon points="87,90 153,90 147,135 93,135" fill="#78350f" opacity="0.85" />

      {/* Floating Ice Cubes */}
      <rect x="105" y="98" width="18" height="18" rx="4" fill="#ffffff" opacity="0.6" stroke="#e2e8f0" strokeWidth="1.5" />
      <rect x="120" y="118" width="16" height="16" rx="4" fill="#ffffff" opacity="0.5" stroke="#e2e8f0" strokeWidth="1.5" />

      {/* Straw */}
      <line x1="135" y1="45" x2="115" y2="190" stroke="#f43f5e" strokeWidth="4" strokeLinecap="round" />

      {/* Measurement Callout Badge */}
      <g transform="translate(138, 55)">
        <rect x="0" y="0" width="82" height="34" rx="17" fill="var(--surface)" stroke="var(--border)" strokeWidth="2" />
        <text
          x="12"
          y="22"
          fill="var(--accent)"
          fontSize="12"
          fontWeight="800"
          fontFamily="system-ui, sans-serif"
        >
          16 oz • Ice
        </text>
      </g>
    </svg>
  )
}

export function IllustrationOfflinePrinter() {
  return (
    <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="gradPrint" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.03" />
        </radialGradient>
      </defs>

      {/* Background Aura */}
      <circle cx="120" cy="120" r="105" fill="url(#gradPrint)" />

      {/* Paper Receipt Ejecting from top */}
      <path
        d="M92 60 H148 V125 H92 Z"
        fill="#f8fafc"
        stroke="var(--border)"
        strokeWidth="2"
      />
      {/* Receipt Details Lines */}
      <line x1="100" y1="72" x2="140" y2="72" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="100" y1="84" x2="132" y2="84" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="100" y1="96" x2="138" y2="96" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="100" y1="108" x2="124" y2="108" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      {/* Jagged / Tear Edge */}
      <path d="M92 60 L97 55 L102 60 L107 55 L112 60 L117 55 L122 60 L127 55 L132 60 L137 55 L142 60 L148 55 V60 Z" fill="#e2e8f0" />

      {/* Thermal Printer Body */}
      <rect
        x="65"
        y="120"
        width="110"
        height="76"
        rx="14"
        fill="var(--surface-2)"
        stroke="var(--border)"
        strokeWidth="3"
      />
      {/* Paper Exit Slot */}
      <rect x="85" y="122" width="70" height="6" rx="3" fill="var(--text)" />

      {/* Status LED Lights */}
      <circle cx="85" cy="160" r="4" fill="#22c55e" />
      <circle cx="98" cy="160" r="4" fill="#3b82f6" />

      {/* Power / Feed Button */}
      <rect x="135" y="152" width="26" height="16" rx="4" fill="var(--border)" />

      {/* Bluetooth Signal Waves */}
      <g transform="translate(160, 95)">
        <path
          d="M6 0 L12 6 L6 12 V0 Z M6 12 L12 18 L6 24 V12 Z M0 6 L12 18 M0 18 L12 6"
          stroke="var(--accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}

