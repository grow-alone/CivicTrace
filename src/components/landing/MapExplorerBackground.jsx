import React from 'react';

export const MapExplorerBackground = () => (
  <div className="ct-map-bg" aria-hidden="true">
    <div className="ct-map-glow ct-map-glow--top" />
    <div className="ct-map-glow ct-map-glow--left" />
    <div className="ct-map-grid" />

    <svg className="ct-map-rings" viewBox="0 0 720 720" fill="none">
      <circle cx="520" cy="220" r="150" stroke="#1677F2" strokeOpacity="0.1" strokeWidth="1.5" />
      <circle
        cx="520"
        cy="220"
        r="235"
        stroke="#1677F2"
        strokeOpacity="0.08"
        strokeWidth="1.5"
        strokeDasharray="2 10"
        strokeLinecap="round"
      />
      <circle cx="520" cy="220" r="330" stroke="#1677F2" strokeOpacity="0.06" strokeWidth="1.5" />
      <circle cx="118" cy="566" r="172" stroke="#0866E8" strokeOpacity="0.08" strokeWidth="1.5" />
      <circle
        cx="118"
        cy="566"
        r="252"
        stroke="#0866E8"
        strokeOpacity="0.05"
        strokeWidth="1.5"
        strokeDasharray="3 12"
        strokeLinecap="round"
      />
    </svg>

    <svg className="ct-map-routes" viewBox="0 0 520 420" fill="none">
      <path
        d="M20 360C96 300 108 208 206 176C316 140 402 190 486 118"
        stroke="#1677F2"
        strokeOpacity="0.16"
        strokeWidth="2"
        strokeDasharray="6 10"
        strokeLinecap="round"
      />
      <path
        d="M8 148C86 128 138 206 214 222C302 240 344 322 484 300"
        stroke="#0866E8"
        strokeOpacity="0.12"
        strokeWidth="2"
        strokeDasharray="6 10"
        strokeLinecap="round"
      />
      <circle cx="206" cy="176" r="4" fill="#FFFFFF" stroke="#1677F2" strokeOpacity="0.3" strokeWidth="2" />
      <circle cx="214" cy="222" r="4" fill="#FFFFFF" stroke="#0866E8" strokeOpacity="0.24" strokeWidth="2" />
      <circle cx="486" cy="118" r="3.5" fill="#FFFFFF" stroke="#1677F2" strokeOpacity="0.26" strokeWidth="2" />
    </svg>

    <svg className="ct-map-waves" viewBox="0 0 1440 600" preserveAspectRatio="none" fill="none">
      <defs>
        <linearGradient id="ct-map-wave-a" x1="60" y1="260" x2="1380" y2="540" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="0.48" stopColor="#DCEBFF" stopOpacity="0.88" />
          <stop offset="1" stopColor="#BFD9FA" stopOpacity="0.62" />
        </linearGradient>
        <linearGradient id="ct-map-wave-b" x1="120" y1="360" x2="1320" y2="600" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F4F9FF" stopOpacity="0.7" />
          <stop offset="0.52" stopColor="#CFE4FF" stopOpacity="0.82" />
          <stop offset="1" stopColor="#B8D4F6" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="ct-map-wave-c" x1="240" y1="440" x2="1240" y2="600" gradientUnits="userSpaceOnUse">
          <stop stopColor="#EAF3FF" stopOpacity="0.5" />
          <stop offset="0.5" stopColor="#C3DBF8" stopOpacity="0.72" />
          <stop offset="1" stopColor="#AFCEF4" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      <path
        d="M0 330C220 250 420 390 720 330C1020 270 1220 380 1440 300V600H0V330Z"
        fill="url(#ct-map-wave-a)"
      />
      <path
        d="M0 410C250 340 470 470 760 410C1050 350 1240 450 1440 380V600H0V410Z"
        fill="url(#ct-map-wave-b)"
      />
      <path
        d="M0 490C260 430 500 540 780 480C1060 420 1260 510 1440 450V600H0V490Z"
        fill="url(#ct-map-wave-c)"
      />

      <path
        d="M0 334C230 254 430 392 720 334C1010 276 1220 384 1440 304"
        stroke="#FFFFFF"
        strokeOpacity="0.7"
        strokeWidth="2"
      />
      <path
        d="M0 414C250 344 472 472 760 414C1050 354 1240 452 1440 384"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <path
        d="M0 494C260 434 502 542 780 484C1060 424 1260 512 1440 454"
        stroke="#FFFFFF"
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />
    </svg>

    <svg
      className="ct-map-skyline"
      viewBox="0 0 1440 260"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
    >
      <defs>
        <linearGradient id="ct-map-sky-far" x1="720" y1="58" x2="720" y2="260" gradientUnits="userSpaceOnUse">
          <stop stopColor="#CBE0FA" />
          <stop offset="1" stopColor="#B9D5F7" />
        </linearGradient>
        <linearGradient id="ct-map-sky-near" x1="720" y1="186" x2="720" y2="260" gradientUnits="userSpaceOnUse">
          <stop stopColor="#BED9F8" />
          <stop offset="1" stopColor="#A9C9F2" />
        </linearGradient>
      </defs>

      <g opacity="0.55" fill="url(#ct-map-sky-far)">
        <path d="M0 208H48V172H78V188H104V150H138V128H172V154H204V142H236V180H270V160H300V118H328V92H352V70H378V96H402V132H438V154H474V138H510V112H536V82H562V104H590V136H624V158H658V146H690V120H720V96H752V70H778V94H806V128H838V150H872V136H906V112H938V140H972V164H1008V148H1044V122H1078V146H1112V170H1146V152H1180V128H1214V148H1250V172H1288V156H1322V132H1354V154H1390V178H1440V260H0V208Z" />
      </g>

      <g stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round">
        <path d="M352 70V40" />
        <path d="M348 50H356" />
        <path d="M752 70V34" />
        <path d="M900 112V82" />
        <path d="M904 94H912" />
        <path d="M1214 148V120" />
      </g>
      <circle cx="752" cy="30" r="2.6" fill="#FFFFFF" fillOpacity="0.65" />

      <g fill="#FFFFFF" fillOpacity="0.5">
        <rect x="140" y="138" width="6" height="8" rx="1" />
        <rect x="152" y="138" width="6" height="8" rx="1" />
        <rect x="140" y="152" width="6" height="8" rx="1" />
        <rect x="152" y="152" width="6" height="8" rx="1" />
        <rect x="306" y="128" width="5" height="7" rx="1" />
        <rect x="316" y="128" width="5" height="7" rx="1" />
        <rect x="306" y="141" width="5" height="7" rx="1" />
        <rect x="336" y="102" width="5" height="7" rx="1" />
        <rect x="346" y="102" width="5" height="7" rx="1" />
        <rect x="518" y="122" width="5" height="7" rx="1" />
        <rect x="528" y="122" width="5" height="7" rx="1" />
        <rect x="714" y="104" width="6" height="8" rx="1" />
        <rect x="726" y="104" width="6" height="8" rx="1" />
        <rect x="714" y="118" width="6" height="8" rx="1" />
        <rect x="726" y="118" width="6" height="8" rx="1" />
        <rect x="924" y="120" width="5" height="7" rx="1" />
        <rect x="934" y="120" width="5" height="7" rx="1" />
        <rect x="1048" y="132" width="5" height="7" rx="1" />
        <rect x="1058" y="132" width="5" height="7" rx="1" />
      </g>

      <path
        d="M-20 234C220 210 420 250 720 230C1020 210 1220 248 1460 224"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M-20 234C220 210 420 250 720 230C1020 210 1220 248 1460 224"
        stroke="#9FC5EE"
        strokeOpacity="0.8"
        strokeWidth="2"
        strokeDasharray="10 12"
        strokeLinecap="round"
      />
      <g fill="#FFFFFF" stroke="#1677F2" strokeOpacity="0.32" strokeWidth="2">
        <circle cx="230" cy="230" r="3.5" />
        <circle cx="574" cy="238" r="3.5" />
        <circle cx="928" cy="225" r="3.5" />
        <circle cx="1250" cy="236" r="3.5" />
      </g>

      <g opacity="0.5" fill="url(#ct-map-sky-near)">
        <path d="M0 238H36V214H70V226H110V200H150V218H196V206H236V224H280V198H318V216H360V210H402V228H446V204H486V220H530V212H574V230H618V208H660V222H704V206H746V226H790V214H834V230H878V210H920V224H964V208H1008V228H1052V216H1096V232H1140V212H1182V226H1224V210H1268V230H1312V218H1356V234H1400V220H1440V260H0V238Z" />
      </g>

      <path
        d="M90 238V206Q140 176 190 206V238"
        stroke="#A9C9F2"
        strokeOpacity="0.6"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M90 238V206Q140 176 190 206V238"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  </div>
);
