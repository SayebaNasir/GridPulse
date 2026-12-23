import React from 'react'

export function GridPulseLoadingScreen({ progress }) {
  const hasPercent = Number.isFinite(progress.percent)
  const isPreparing = progress.phase === 'prepare'
  const isReady = progress.phase === 'ready'

  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <header className="loading-header">
        <div className="loading-brand-group">
          <a href="#top" className="brand-mark loading-brand">
            <img className="brand-logo" src="/gridpulse-logo.svg" alt="" />
            <span>GridPulse</span>
          </a>
        </div>
      </header>

      <main className="loading-content">
        <svg className="loading-charger-icon" viewBox="0 0 80 96" aria-hidden="true">
          <path d="M25 68V22a7 7 0 0 1 7-7h24a7 7 0 0 1 7 7v46" fill="none" stroke="#28665f" strokeWidth="4.5" strokeLinejoin="round" />
          <rect x="34" y="23" width="20" height="19" rx="1" fill="#b9e8d2" stroke="#28665f" strokeWidth="4" />
          <path d="M6 54h12l5-9 5 17 6-14 5 8h14" fill="none" stroke="#6aa891" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M24 68h42v9H19v-5h5z" fill="#70b194" stroke="#28665f" strokeWidth="4" strokeLinejoin="round" />
          <path d="M67 35h10v6a6 6 0 0 1-12 0v-6m4-8v8m6-8v8" fill="#70b194" stroke="#28665f" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M70 47v12c0 6-4 9-8 9h-3v-8" fill="none" stroke="#28665f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        <p className="loading-message">
          <span>
            GridPulse is {isReady ? 'connected to' : isPreparing ? 'preparing' : 'connecting to'} Dhaka&apos;s EV network...
          </span>
          {hasPercent && <span className="loading-percent">{progress.percent}%</span>}
        </p>
        <div
          className={`loading-meter${hasPercent ? '' : ' is-indeterminate'}`}
          role="progressbar"
          aria-label="Network data download progress"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={hasPercent ? progress.percent : undefined}
          aria-valuetext={hasPercent ? `${progress.percent}% downloaded` : 'Loading network data'}
        >
          <span
            className="loading-meter-fill"
            style={hasPercent ? { width: `${progress.percent}%` } : undefined}
          />
        </div>
        <p className="loading-caption">
          {isReady
            ? 'Dashboard loading with operations data...'
            : isPreparing
            ? 'Juicing up the dashboard for you...'
            : 'Loading station, charger, and session data...'}
        </p>
      </main>

      <svg className="loading-cityscape" viewBox="0 0 1440 210" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <g fill="#e8efe5">
          <path d="M0 94h32V68h44v26h18V54h36v40h27V78h32v39h25V38h42v79h24V82h38v35h22V59h46v58h31V75h35v42h32V48h43v69h20V79h48v38h30V62h35v55h31V43h43v74h21V83h42v34h25V58h44v59h29V76h31v41h22V48h43v69h25V71h42v46h22V53h40v64h32V80h35v37h26V62h44v55h25V75h39v42h29V53h46v64h29V84h32v33h30V62h46v55h34v93H0z" />
        </g>
        <g fill="#dce8da">
          <rect x="228" y="52" width="38" height="82" />
          <rect x="447" y="68" width="42" height="66" />
          <rect x="1018" y="59" width="45" height="75" />
          <rect x="1195" y="72" width="50" height="62" />
          <rect x="1324" y="61" width="36" height="73" />
        </g>
        <g fill="#82aa91">
          <rect x="358" y="105" width="64" height="84" />
          <rect x="365" y="96" width="50" height="14" />
          <rect x="369" y="116" width="10" height="12" fill="#e8efe5" />
          <rect x="390" y="116" width="10" height="12" fill="#e8efe5" />
          <rect x="369" y="139" width="10" height="12" fill="#e8efe5" />
          <rect x="390" y="139" width="10" height="12" fill="#e8efe5" />
          <rect x="1052" y="115" width="58" height="74" />
          <rect x="1060" y="106" width="42" height="12" />
          <rect x="1064" y="127" width="10" height="12" fill="#e8efe5" />
          <rect x="1088" y="127" width="10" height="12" fill="#e8efe5" />
          <rect x="1064" y="151" width="10" height="12" fill="#e8efe5" />
          <rect x="1088" y="151" width="10" height="12" fill="#e8efe5" />
        </g>
        <g fill="#609b59">
          <rect x="0" y="186" width="1440" height="24" />
          <rect x="30" y="159" width="22" height="30" />
          <rect x="23" y="148" width="36" height="28" />
          <rect x="83" y="149" width="22" height="40" />
          <rect x="75" y="137" width="38" height="30" />
          <rect x="128" y="158" width="20" height="31" />
          <rect x="120" y="145" width="36" height="29" />
          <rect x="240" y="151" width="24" height="38" />
          <rect x="231" y="138" width="42" height="33" />
          <rect x="522" y="154" width="21" height="35" />
          <rect x="513" y="141" width="40" height="31" />
          <rect x="592" y="157" width="20" height="32" />
          <rect x="584" y="145" width="36" height="28" />
          <rect x="966" y="156" width="20" height="33" />
          <rect x="958" y="143" width="36" height="28" />
          <rect x="1160" y="153" width="22" height="36" />
          <rect x="1151" y="140" width="40" height="31" />
          <rect x="1259" y="157" width="20" height="32" />
          <rect x="1251" y="145" width="36" height="28" />
          <rect x="1360" y="152" width="22" height="37" />
          <rect x="1352" y="139" width="38" height="31" />
        </g>
        <g>
          <rect x="779" y="157" width="94" height="31" rx="5" fill="#36765d" />
          <path d="M795 143h44l18 15h-67z" fill="#36765d" />
          <path d="M801 147h17v11h-24zm23 0h12l13 11h-25z" fill="#d9eee2" />
          <rect x="786" y="169" width="10" height="6" fill="#e4bd4d" />
          <circle cx="801" cy="188" r="9" fill="#314b43" />
          <circle cx="801" cy="188" r="4" fill="#d6e0d8" />
          <circle cx="852" cy="188" r="9" fill="#314b43" />
          <circle cx="852" cy="188" r="4" fill="#d6e0d8" />
          <rect x="905" y="137" width="28" height="51" rx="3" fill="#85aa94" />
          <rect x="910" y="143" width="18" height="14" fill="#dcebe0" />
          <path d="M918 161l-5 10h5l-2 9 8-12h-5l3-7z" fill="#4a8f5d" />
          <path d="M873 165c18 0 14 19 29 19" fill="none" stroke="#40574e" strokeWidth="3" />
        </g>
      </svg>
    </div>
  )
}

export function HeroPixelLandscape() {
  return (
    <svg
      className="hero-bg-svg"
      viewBox="0 0 480 300"
      preserveAspectRatio="xMidYMax slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Sky bands */}
      <rect x="0" y="0" width="480" height="70" fill="#1a6fd1" />
      <rect x="0" y="70" width="480" height="55" fill="#2c82e3" />
      <rect x="0" y="125" width="480" height="55" fill="#52a4f5" />
      <rect x="0" y="180" width="480" height="50" fill="#8fd0ff" />

      {/* Stepped pixel clouds (kept away from top-left copy) */}
      <g fill="#d9efff">
        <rect x="290" y="42" width="52" height="10" />
        <rect x="302" y="34" width="28" height="8" />
        <rect x="310" y="28" width="14" height="6" />
        <rect x="382" y="64" width="66" height="10" />
        <rect x="396" y="54" width="38" height="10" />
        <rect x="408" y="48" width="16" height="6" />
        <rect x="200" y="96" width="44" height="8" fillOpacity="0.7" />
        <rect x="210" y="90" width="22" height="6" fillOpacity="0.7" />
      </g>

      {/* Sun */}
      <rect x="412" y="24" width="18" height="18" fill="#ffe680" />
      <rect x="416" y="20" width="10" height="26" fill="#ffe680" />
      <rect x="408" y="28" width="26" height="10" fill="#ffe680" />

      {/* Distant Dhaka skyline silhouette */}
      <g fill="#5c9ed6">
        <rect x="24" y="168" width="16" height="40" />
        <rect x="46" y="154" width="18" height="54" />
        <rect x="70" y="176" width="14" height="32" />
        <rect x="94" y="160" width="22" height="48" />
        <rect x="128" y="172" width="16" height="36" />
        <rect x="160" y="158" width="20" height="50" />
        <rect x="190" y="166" width="26" height="42" />
        <rect x="230" y="148" width="20" height="60" />
        <rect x="258" y="164" width="16" height="44" />
        <rect x="284" y="156" width="24" height="52" />
        <rect x="318" y="170" width="18" height="38" />
      </g>

      {/* Rolling green park hills */}
      <rect x="0" y="202" width="480" height="98" fill="#4f9b48" />
      <rect x="0" y="196" width="160" height="14" fill="#5fb054" />
      <rect x="140" y="192" width="180" height="16" fill="#64b857" />
      <rect x="300" y="198" width="180" height="14" fill="#56a64c" />

      {/* Foreground meadow */}
      <rect x="0" y="232" width="480" height="68" fill="#3f853a" />
      <rect x="0" y="256" width="480" height="44" fill="#347230" />

      {/* Subtle charging bay concrete pad */}
      <rect x="268" y="244" width="148" height="28" fill="#cfd6cf" />
      <rect x="272" y="248" width="140" height="20" fill="#e5eae5" />
      <rect x="280" y="256" width="28" height="3" fill="#b7c2b7" />
      <rect x="316" y="256" width="28" height="3" fill="#b7c2b7" />

      {/* EV Charging Kiosk (lower-right focal object) */}
      <g>
        <rect x="372" y="196" width="24" height="52" fill="#fbfbf8" />
        <rect x="374" y="198" width="20" height="48" fill="#f1f1ee" />
        <rect x="376" y="204" width="16" height="12" fill="#1a6fd1" />
        <rect x="378" y="206" width="12" height="8" fill="#5cd6ff" />
        <rect x="382" y="220" width="4" height="4" fill="#34a853" />
        {/* Cable */}
        <rect x="366" y="228" width="6" height="4" fill="#2c2c2c" />
        <rect x="362" y="232" width="4" height="12" fill="#2c2c2c" />
        <rect x="352" y="240" width="10" height="4" fill="#2c2c2c" />
      </g>

      {/* Pixel EV car parked at bay */}
      <g>
        <rect x="292" y="232" width="58" height="18" fill="#fbfbf8" />
        <rect x="302" y="220" width="34" height="12" fill="#e8ece8" />
        <rect x="306" y="222" width="12" height="8" fill="#8fd0ff" />
        <rect x="322" y="222" width="10" height="8" fill="#8fd0ff" />
        <rect x="298" y="246" width="10" height="10" fill="#2b2b2b" />
        <rect x="334" y="246" width="10" height="10" fill="#2b2b2b" />
        <rect x="300" y="248" width="6" height="6" fill="#9ea39e" />
        <rect x="336" y="248" width="6" height="6" fill="#9ea39e" />
        <rect x="292" y="238" width="4" height="4" fill="#ffe680" />
      </g>

      {/* Pixel shade tree on far right edge */}
      <g>
        <rect x="440" y="210" width="14" height="58" fill="#5e432e" />
        <rect x="412" y="148" width="68" height="64" fill="#2b6e28" />
        <rect x="422" y="128" width="58" height="28" fill="#378733" />
        <rect x="434" y="114" width="46" height="18" fill="#4aa044" />
        <rect x="418" y="160" width="14" height="14" fill="#4aa044" />
      </g>

      {/* Wildflowers scattered in foreground */}
      <rect x="48" y="264" width="4" height="4" fill="#ffe680" />
      <rect x="86" y="274" width="4" height="4" fill="#ffffff" />
      <rect x="132" y="260" width="4" height="4" fill="#ffe680" />
      <rect x="184" y="270" width="4" height="4" fill="#ffd6e0" />
      <rect x="228" y="266" width="4" height="4" fill="#ffffff" />
      <rect x="422" y="272" width="4" height="4" fill="#ffe680" />

      {/* Bottom ragged transition into warm paper #f5f5f2 */}
      <g fill="#f5f5f2">
        <rect x="0" y="294" width="480" height="6" />
        <rect x="12" y="288" width="18" height="6" />
        <rect x="52" y="290" width="24" height="4" />
        <rect x="96" y="286" width="14" height="8" />
        <rect x="136" y="290" width="22" height="4" />
        <rect x="188" y="288" width="18" height="6" />
        <rect x="240" y="286" width="16" height="8" />
        <rect x="284" y="290" width="26" height="4" />
        <rect x="336" y="288" width="20" height="6" />
        <rect x="382" y="286" width="16" height="8" />
        <rect x="428" y="290" width="24" height="4" />
        {/* Sparse detached squares */}
        <rect x="38" y="282" width="4" height="4" />
        <rect x="122" y="280" width="4" height="4" />
        <rect x="216" y="282" width="4" height="4" />
        <rect x="318" y="280" width="4" height="4" />
        <rect x="408" y="282" width="4" height="4" />
      </g>
    </svg>
  )
}

export function BlueBandFringe() {
  return (
    <svg
      viewBox="0 0 480 28"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      style={{ width: '100%', height: '28px', display: 'block', background: '#2676d4' }}
      aria-hidden="true"
    >
      <g fill="#f5f5f2">
        <rect x="0" y="18" width="480" height="10" />
        <rect x="8" y="12" width="22" height="6" />
        <rect x="48" y="14" width="18" height="4" />
        <rect x="86" y="10" width="26" height="8" />
        <rect x="142" y="14" width="16" height="4" />
        <rect x="180" y="8" width="24" height="10" />
        <rect x="228" y="14" width="28" height="4" />
        <rect x="280" y="10" width="20" height="8" />
        <rect x="326" y="14" width="24" height="4" />
        <rect x="372" y="10" width="22" height="8" />
        <rect x="424" y="14" width="28" height="4" />
        <rect x="64" y="6" width="5" height="5" />
        <rect x="164" y="4" width="5" height="5" />
        <rect x="262" y="6" width="5" height="5" />
        <rect x="352" y="4" width="5" height="5" />
        <rect x="458" y="6" width="5" height="5" />
      </g>
    </svg>
  )
}

export function FooterGreenFringe() {
  return (
    <svg
      viewBox="0 0 480 34"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      style={{ width: '100%', height: '34px', display: 'block', background: '#f5f5f2' }}
      aria-hidden="true"
    >
      <g fill="#549f4b">
        <rect x="0" y="20" width="480" height="14" />
        <rect x="14" y="14" width="24" height="6" />
        <rect x="58" y="16" width="18" height="4" />
        <rect x="98" y="10" width="28" height="10" />
        <rect x="148" y="14" width="20" height="6" />
        <rect x="192" y="12" width="32" height="8" />
        <rect x="248" y="16" width="18" height="4" />
        <rect x="292" y="10" width="26" height="10" />
        <rect x="340" y="14" width="22" height="6" />
        <rect x="386" y="12" width="28" height="8" />
        <rect x="436" y="16" width="24" height="4" />
        <rect x="42" y="8" width="5" height="5" />
        <rect x="134" y="6" width="5" height="5" />
        <rect x="234" y="8" width="5" height="5" />
        <rect x="328" y="6" width="5" height="5" />
        <rect x="420" y="8" width="5" height="5" />
      </g>
    </svg>
  )
}

export function ClosingNatureCardArt() {
  return (
    <svg
      viewBox="0 0 160 210"
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      style={{ width: '100%', height: '100%', display: 'block' }}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="160" height="110" fill="#2c82e3" />
      <rect x="0" y="45" width="160" height="40" fill="#52a4f5" />
      <rect x="0" y="85" width="160" height="35" fill="#99d6ff" />
      <rect x="116" y="22" width="16" height="16" fill="#ffe680" />
      <rect x="22" y="34" width="34" height="8" fill="#e5f4ff" />
      <rect x="30" y="28" width="18" height="6" fill="#e5f4ff" />
      <rect x="0" y="112" width="160" height="98" fill="#3f853a" />
      <rect x="0" y="106" width="90" height="12" fill="#58a84e" />
      <rect x="70" y="110" width="90" height="12" fill="#4f9b48" />
      <rect x="0" y="142" width="160" height="68" fill="#2c6928" />
      <rect x="64" y="96" width="24" height="42" fill="#fbfbf8" />
      <rect x="68" y="102" width="16" height="12" fill="#1a6fd1" />
      <rect x="72" y="105" width="8" height="6" fill="#6ee787" />
      <rect x="128" y="76" width="10" height="58" fill="#5e432e" />
      <rect x="108" y="46" width="48" height="40" fill="#245c20" />
      <rect x="116" y="34" width="36" height="18" fill="#378733" />
    </svg>
  )
}

const AREA_SEARCH_WORDS = [
  { name: 'Banani', row: 0, col: 2 },
  { name: 'Uttara', row: 0, col: 10 },
  { name: 'Gulshan', row: 1, col: 2 },
  { name: 'Mirpur', row: 1, col: 12 },
  { name: 'Dhanmondi', row: 2, col: 4 },
  { name: 'Motijheel', row: 3, col: 2 },
  { name: 'Mohakhali', row: 4, col: 5 },
  { name: 'Bashundhara', row: 5, col: 4 },
]

const AREA_FILLER_ROWS = [
  'QZRFKPWERTGQYUIOPL',
  'MQJWERTYUPKLGVNFUR',
  'KWQPFJLVRTGQYUPKLM',
  'TZKBFNQYRFJLVWERTP',
  'RNAYKQWZPFJLVKQTUR',
  'JFQPRWKLTMNYKPVQZT',
]

export function AreaDirectory({ areas = [] }) {
  const activeAreas = new Set(areas.map((area) => area.trim().toLowerCase()))
  const wordCells = new Map()

  AREA_SEARCH_WORDS.forEach(({ name, row, col }) => {
    name.toUpperCase().split('').forEach((letter, index) => {
      wordCells.set(`${row}-${col + index}`, { name, letter })
    })
  })

  const accessibleName = AREA_SEARCH_WORDS
    .map(({ name }) => `${name}${activeAreas.has(name.toLowerCase()) ? ', in network data' : ''}`)
    .join('; ')
  const extraAreas = areas
    .filter((area) => !AREA_SEARCH_WORDS.some((word) => word.name.toLowerCase() === area.trim().toLowerCase()))
    .sort((a, b) => a.localeCompare(b))

  return (
    <>
      <div
        className="area-word-search"
        role="img"
        aria-label={`Dhaka area word search. Blue tiles mark areas present in GridPulse data. ${accessibleName}`}
      >
        {AREA_FILLER_ROWS.map((letters, row) =>
          letters.split('').map((filler, col) => {
            const areaWord = wordCells.get(`${row}-${col}`)
            const isActive = areaWord && activeAreas.has(areaWord.name.toLowerCase())
            return (
              <span
                key={`${row}-${col}`}
                className={`area-word-letter ${isActive ? 'is-active' : ''}`}
                title={areaWord ? areaWord.name : undefined}
                aria-hidden="true"
              >
                {areaWord ? areaWord.letter : filler}
              </span>
            )
          }),
        )}
      </div>
      {extraAreas.length > 0 && (
        <div className="area-word-search-extra" aria-label="Additional areas in network data">
          {extraAreas.map((area) => (
            <span className="area-word-search-extra-name" key={area}>{area.toUpperCase()}</span>
          ))}
        </div>
      )}
    </>
  )
}
