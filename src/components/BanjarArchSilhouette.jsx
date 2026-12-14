import React from 'react';

export function BanjarArchSilhouette({ className = '' }) {
  return (
    <svg
      viewBox="0 0 260 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="banjarArchFade" x1="130" y1="0" x2="130" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="22%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="88%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.45" />
        </linearGradient>
        <mask id="banjarArchMask">
          <rect x="0" y="0" width="260" height="220" fill="url(#banjarArchFade)" />
        </mask>
      </defs>

      <g mask="url(#banjarArchMask)">
        {/* Soft curved architectural sweep behind the arch (pure white low opacity) */}
        <path
          d="M0 118C52 64 148 26 260 12V220H0V118Z"
          fill="#FFFFFF"
          fillOpacity="0.035"
        />
        <path
          d="M0 148C78 120 172 110 260 126V220H0V148Z"
          fill="#FFFFFF"
          fillOpacity="0.03"
        />

        {/* Subtle tree canopy treeline behind the welcome arch */}
        <path
          d="M0 186V154C6 150 13 151 18 156C22 146 34 145 41 153C49 144 62 146 68 156C75 151 86 154 91 163C97 157 107 159 112 167C117 161 124 152 130 138C136 152 143 161 148 167C154 159 164 157 170 163C175 154 186 151 193 156C199 146 212 144 220 153C227 145 239 146 243 156C248 151 255 150 260 154V186H0Z"
          fill="#FFFFFF"
          fillOpacity="0.055"
        />

        {/* Perspective road leading smoothly under the arch */}
        <path
          d="M68 220L116 184H144L192 220H68Z"
          fill="#FFFFFF"
          fillOpacity="0.05"
        />
        <path
          d="M128.5 186H131.5L133.5 220H126.5L128.5 186Z"
          fill="#FFFFFF"
          fillOpacity="0.09"
          strokeDasharray="6 6"
        />
        <line
          x1="0"
          y1="186"
          x2="260"
          y2="186"
          stroke="#FFFFFF"
          strokeOpacity="0.09"
          strokeWidth="1"
        />

        {/* ==================== PARABOLIC STEEL TRUSS ARCH ==================== */}
        <g stroke="#FFFFFF" strokeOpacity="0.22" strokeLinecap="round" strokeLinejoin="round">
          {/* Upper & lower parabolic arch chords */}
          <path d="M58 118Q130 78 202 118" strokeWidth="2" />
          <path d="M58 128Q130 88 202 128" strokeWidth="1.6" />

          {/* Diagonal steel Warren truss bracing (left half) */}
          <path
            d="M62 125L70 112L78 119L86 105L94 112L101 100"
            strokeWidth="1"
            strokeOpacity="0.18"
          />
          {/* Diagonal steel Warren truss bracing (right half) */}
          <path
            d="M198 125L190 112L182 119L174 105L166 112L159 100"
            strokeWidth="1"
            strokeOpacity="0.18"
          />
          {/* Inner pillar-to-arch lattice rails */}
          <path d="M52 108H62M52 114H62M52 120H62M52 126H62M57 106V128" strokeWidth="0.9" strokeOpacity="0.17" />
          <path d="M198 108H208M198 114H208M198 120H208M198 126H208M203 106V128" strokeWidth="0.9" strokeOpacity="0.17" />
        </g>

        {/* ==================== CENTER CROWN & SIGNBOARD ==================== */}
        <g>
          {/* Ornamental upper steel truss crown + 3 slender finials (cleanly behind signboards) */}
          <g stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1">
            <line x1="100" y1="68" x2="100" y2="88" />
            <line x1="130" y1="64" x2="130" y2="84" />
            <line x1="160" y1="68" x2="160" y2="88" />
            <line x1="97" y1="76" x2="163" y2="76" />
            <line x1="97" y1="81" x2="163" y2="81" />
            <line x1="108" y1="76" x2="108" y2="84" />
            <line x1="118" y1="76" x2="118" y2="84" />
            <line x1="142" y1="76" x2="142" y2="84" />
            <line x1="152" y1="76" x2="152" y2="84" />
          </g>

          {/* Opaque sidebar-navy occlusion backing so both signboards sit cleanly IN FRONT of the arch & crown lines */}
          <rect x="104" y="84" width="52" height="7.5" rx="1.2" fill="#0D213A" />
          <rect x="98" y="93" width="64" height="14.5" rx="1.6" fill="#0D213A" />

          {/* Upper small signboard bar ("SELAMAT DATANG") in front */}
          <rect
            x="104"
            y="84"
            width="52"
            height="7.5"
            rx="1.2"
            fill="#FFFFFF"
            fillOpacity="0.16"
            stroke="#FFFFFF"
            strokeOpacity="0.28"
            strokeWidth="0.9"
          />
          <line x1="111" y1="87.8" x2="149" y2="87.8" stroke="#FFFFFF" strokeOpacity="0.38" strokeWidth="1.4" strokeLinecap="round" />

          {/* Main signboard ("KOTA BANJAR") cleanly in front of arch */}
          <rect
            x="98"
            y="93"
            width="64"
            height="14.5"
            rx="1.6"
            fill="#FFFFFF"
            fillOpacity="0.18"
            stroke="#FFFFFF"
            strokeOpacity="0.34"
            strokeWidth="1"
          />
          <text
            x="130"
            y="102.8"
            textAnchor="middle"
            fill="#FFFFFF"
            fillOpacity="0.62"
            fontSize="7.2"
            fontWeight="700"
            letterSpacing="0.8"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            KOTA BANJAR
          </text>
        </g>

        {/* ==================== LEFT MONUMENTAL PILLAR ==================== */}
        <g>
          {/* Swept curved winged roof canopy (outer left raised) */}
          <path
            d="M14 68L49 52L51 60L45 72H18L14 68Z"
            fill="#FFFFFF"
            fillOpacity="0.2"
          />
          <path
            d="M14 68C25 65 37 59 49 52"
            stroke="#FFFFFF"
            strokeOpacity="0.32"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Louver gable lines */}
          <line x1="25" y1="67" x2="43" y2="67" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1" />
          <line x1="28" y1="70" x2="43" y2="70" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1" />

          {/* Upper pavilion box */}
          <rect x="17" y="73" width="32" height="23" rx="1" fill="#FFFFFF" fillOpacity="0.14" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1" />
          <rect x="21" y="76.5" width="24" height="16" rx="0.8" fill="#FFFFFF" fillOpacity="0.06" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="0.8" />
          {/* Kota Banjar Shield Crest silhouette */}
          <path
            d="M29 79.5H37V84.5C37 87.3 33 89.4 33 89.4C33 89.4 29 87.3 29 84.5V79.5Z"
            fill="#FFFFFF"
            fillOpacity="0.26"
          />

          {/* Horizontal trim */}
          <rect x="15" y="96" width="36" height="3.2" rx="0.8" fill="#FFFFFF" fillOpacity="0.22" />

          {/* Middle recessed Kujang panel */}
          <rect x="21" y="99.2" width="24" height="24" fill="#FFFFFF" fillOpacity="0.13" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="0.9" />
          {/* Stylized Kujang / Flame emblem */}
          <path
            d="M34.5 104C31.2 106.5 31 110 33.4 112.4C34.8 113.8 34.2 116.5 31.8 118.4C35.2 117.4 37.2 114.2 35.8 110.8C34.8 108.4 35.2 106 34.5 104Z"
            fill="#FFFFFF"
            fillOpacity="0.34"
          />

          {/* Three stepped circular cornice rings */}
          <rect x="13" y="123.5" width="40" height="3.4" rx="1.4" fill="#FFFFFF" fillOpacity="0.23" />
          <rect x="15.5" y="128" width="35" height="3.2" rx="1.2" fill="#FFFFFF" fillOpacity="0.2" />
          <rect x="18" y="132.2" width="30" height="3" rx="1" fill="#FFFFFF" fillOpacity="0.18" />

          {/* Fluted lower column drum */}
          <rect x="20" y="135.5" width="26" height="44" fill="#FFFFFF" fillOpacity="0.15" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="0.9" />
          <line x1="25.5" y1="136" x2="25.5" y2="179" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" />
          <line x1="33" y1="136" x2="33" y2="179" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" />
          <line x1="40.5" y1="136" x2="40.5" y2="179" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" />
          <line x1="20" y1="147" x2="46" y2="147" stroke="#FFFFFF" strokeOpacity="0.15" strokeWidth="0.8" />
          <line x1="20" y1="163" x2="46" y2="163" stroke="#FFFFFF" strokeOpacity="0.15" strokeWidth="0.8" />

          {/* Stepped Plinth Base */}
          <rect x="15" y="179.5" width="36" height="6.5" rx="1" fill="#FFFFFF" fillOpacity="0.22" />
          <rect x="10" y="186" width="46" height="5" rx="1" fill="#FFFFFF" fillOpacity="0.14" />
        </g>

        {/* ==================== RIGHT MONUMENTAL PILLAR ==================== */}
        <g>
          {/* Swept curved winged roof canopy (mirrored outer right raised) */}
          <path
            d="M246 68L211 52L209 60L215 72H242L246 68Z"
            fill="#FFFFFF"
            fillOpacity="0.2"
          />
          <path
            d="M246 68C235 65 223 59 211 52"
            stroke="#FFFFFF"
            strokeOpacity="0.32"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Louver gable lines */}
          <line x1="217" y1="67" x2="235" y2="67" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1" />
          <line x1="217" y1="70" x2="232" y2="70" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1" />

          {/* Upper pavilion box */}
          <rect x="211" y="73" width="32" height="23" rx="1" fill="#FFFFFF" fillOpacity="0.14" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1" />
          <rect x="215" y="76.5" width="24" height="16" rx="0.8" fill="#FFFFFF" fillOpacity="0.06" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="0.8" />
          {/* Kota Banjar Shield Crest silhouette */}
          <path
            d="M223 79.5H231V84.5C231 87.3 227 89.4 227 89.4C227 89.4 223 87.3 223 84.5V79.5Z"
            fill="#FFFFFF"
            fillOpacity="0.26"
          />

          {/* Horizontal trim */}
          <rect x="209" y="96" width="36" height="3.2" rx="0.8" fill="#FFFFFF" fillOpacity="0.22" />

          {/* Middle recessed Kujang panel */}
          <rect x="215" y="99.2" width="24" height="24" fill="#FFFFFF" fillOpacity="0.13" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="0.9" />
          {/* Stylized Kujang / Flame emblem (mirrored) */}
          <path
            d="M225.5 104C228.8 106.5 229 110 226.6 112.4C225.2 113.8 225.8 116.5 228.2 118.4C224.8 117.4 222.8 114.2 224.2 110.8C225.2 108.4 224.8 106 225.5 104Z"
            fill="#FFFFFF"
            fillOpacity="0.34"
          />

          {/* Three stepped circular cornice rings */}
          <rect x="207" y="123.5" width="40" height="3.4" rx="1.4" fill="#FFFFFF" fillOpacity="0.23" />
          <rect x="209.5" y="128" width="35" height="3.2" rx="1.2" fill="#FFFFFF" fillOpacity="0.2" />
          <rect x="212" y="132.2" width="30" height="3" rx="1" fill="#FFFFFF" fillOpacity="0.18" />

          {/* Fluted lower column drum */}
          <rect x="214" y="135.5" width="26" height="44" fill="#FFFFFF" fillOpacity="0.15" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="0.9" />
          <line x1="219.5" y1="136" x2="219.5" y2="179" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" />
          <line x1="227" y1="136" x2="227" y2="179" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" />
          <line x1="234.5" y1="136" x2="234.5" y2="179" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" />
          <line x1="214" y1="147" x2="240" y2="147" stroke="#FFFFFF" strokeOpacity="0.15" strokeWidth="0.8" />
          <line x1="214" y1="163" x2="240" y2="163" stroke="#FFFFFF" strokeOpacity="0.15" strokeWidth="0.8" />

          {/* Stepped Plinth Base */}
          <rect x="209" y="179.5" width="36" height="6.5" rx="1" fill="#FFFFFF" fillOpacity="0.22" />
          <rect x="204" y="186" width="46" height="5" rx="1" fill="#FFFFFF" fillOpacity="0.14" />
        </g>
      </g>
    </svg>
  );
}

export default BanjarArchSilhouette;
