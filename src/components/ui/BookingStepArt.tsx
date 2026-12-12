export type BookingStepKind = 'select' | 'schedule' | 'relax';

interface BookingStepArtProps {
  step: BookingStepKind;
  className?: string;
}

/**
 * Full-stage editorial character & lifestyle illustrations for each booking step.
 * All continuous loop animations use compositor-driven CSS keyframes from index.css
 * so they remain smooth and visibly active across mobile and desktop browsers.
 */
export function BookingStepArt({ step, className = '' }: BookingStepArtProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative w-full h-full min-h-[205px] sm:min-h-[240px] bg-[#213021] overflow-hidden flex items-center justify-center ${className}`}
    >
      {/* Subtle architectural candlelight ambiance */}
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_70%_at_50%_46%,rgba(228,184,155,0.2)_0%,rgba(49,67,49,0.28)_52%,rgba(22,33,22,0.75)_100%)]" />

      {step === 'select' && <SelectRitualScene />}
      {step === 'schedule' && <ScheduleAgendaScene />}
      {step === 'relax' && <SereneSpaScene />}
    </div>
  );
}

function SelectRitualScene() {
  return (
    <svg viewBox="0 0 280 220" fill="none" className="relative z-10 w-full h-full max-w-[300px]">
      <defs>
        <linearGradient id="step1ArchGrad" x1="140" y1="16" x2="140" y2="204" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B513B" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#233323" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="step1CardGrad" x1="185" y1="36" x2="185" y2="156" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFDF8" />
          <stop offset="100%" stopColor="#F3E5D3" />
        </linearGradient>
      </defs>

      {/* Recessed architectural spa arch */}
      <path
        d="M36 204 V88 C36 42 74 16 140 16 C206 16 244 42 244 88 V204 Z"
        fill="url(#step1ArchGrad)"
        stroke="#E4B89B"
        strokeOpacity="0.28"
        strokeWidth="1.2"
      />

      {/* Swaying botanical eucalyptus foliage on left */}
      <g className="meraki-scene-foliage">
        <path d="M44 202 C42 162 46 126 56 96" stroke="#AEC2AE" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M46 168 C26 160 18 144 22 128 C36 134 45 148 46 168 Z" fill="#5E765E" stroke="#AEC2AE" strokeWidth="1" />
        <path d="M48 142 C66 134 74 120 72 106 C58 112 50 124 48 142 Z" fill="#4B624B" stroke="#AEC2AE" strokeWidth="1" />
        <path d="M52 118 C36 112 28 100 30 88 C42 94 50 104 52 118 Z" fill="#6B856B" stroke="#E4B89B" strokeOpacity="0.55" strokeWidth="1" />
      </g>

      {/* Swaying botanical accent on far right */}
      <g className="meraki-scene-foliage-alt">
        <path d="M242 204 C244 176 240 150 232 132" stroke="#E4B89B" strokeOpacity="0.65" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M240 176 C256 168 262 154 258 142 C246 148 240 160 240 176 Z" fill="#D5A688" fillOpacity="0.32" stroke="#E4B89B" strokeWidth="1" />
      </g>

      {/* Illustrated client character browsing Meraki treatments */}
      <g className="meraki-scene-breathe">
        {/* Back flowing hair silhouette */}
        <path
          d="M72 94 C64 114 66 138 78 152 L116 152 C126 138 128 112 120 92 C114 72 80 72 72 94 Z"
          fill="#1B211C"
        />

        {/* Linen blouse & graceful shoulders */}
        <path
          d="M52 204 C54 166 72 150 96 150 C118 150 134 164 140 204 Z"
          fill="#FFF2DE"
          stroke="#D5A688"
          strokeWidth="1.3"
        />
        {/* Wrap neckline detail */}
        <path d="M84 151 L98 176 L112 151" stroke="#C89575" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />

        {/* Neck */}
        <rect x="89" y="132" width="14" height="20" rx="7" fill="#E6B696" />

        {/* Face oval */}
        <path
          d="M76 102 C76 122 84 136 96 136 C108 136 116 122 116 102 C116 86 108 78 96 78 C84 78 76 86 76 102 Z"
          fill="#F0C6A8"
        />

        {/* Hair wave framing forehead & bun */}
        <circle cx="90" cy="67" r="13" fill="#232B24" />
        <path
          d="M75 102 C74 82 86 73 100 75 C112 77 118 86 117 100 C110 90 101 86 92 88 C84 90 79 95 75 102 Z"
          fill="#232B24"
        />
        {/* Warm golden hairband */}
        <path d="M79 81 C86 73 102 72 111 80" stroke="#E4B89B" strokeWidth="2.4" strokeLinecap="round" />

        {/* Expressive warm eyes, brows, blush & smile looking toward menu */}
        <path d="M86 102 C89 100 92 100 94 102" stroke="#2B312B" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M101 102 C104 100 107 100 109 102" stroke="#2B312B" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="91" cy="107" r="1.9" fill="#242B25" />
        <circle cx="105" cy="107" r="1.9" fill="#242B25" />
        <ellipse cx="86" cy="114" rx="4.2" ry="2.2" fill="#D98D73" fillOpacity="0.45" />
        <ellipse cx="108" cy="114" rx="4.2" ry="2.2" fill="#D98D73" fillOpacity="0.45" />
        <path d="M93 120 C96 123 101 123 104 120" stroke="#9B5B42" strokeWidth="1.5" strokeLinecap="round" />

        {/* Delicate gold earring */}
        <circle cx="76" cy="115" r="3" stroke="#E4B89B" strokeWidth="1.4" />
      </g>

      {/* Floating Meraki catalog menu card */}
      <g className="meraki-scene-float">
        <rect
          x="146"
          y="38"
          width="90"
          height="122"
          rx="18"
          fill="url(#step1CardGrad)"
          stroke="#D5A688"
          strokeWidth="1.5"
        />

        {/* Mini Meraki header inside catalog */}
        <circle cx="164" cy="56" r="7" fill="#2B3A2B" />
        <path d="M164 60 V52 M164 56 L160 54 M164 55 L168 53" stroke="#E4B89B" strokeWidth="1.2" strokeLinecap="round" />
        <rect x="176" y="51" width="44" height="4.5" rx="2.2" fill="#2B3A2B" fillOpacity="0.82" />
        <rect x="176" y="59" width="28" height="3" rx="1.5" fill="#7E4829" fillOpacity="0.6" />

        <line x1="158" y1="71" x2="224" y2="71" stroke="#2B3A2B" strokeOpacity="0.14" strokeWidth="1" />

        {/* Animated sliding active service highlight */}
        <rect
          x="155"
          y="78"
          width="72"
          height="15"
          rx="7.5"
          fill="#D5A688"
          fillOpacity="0.34"
          stroke="#C78A64"
          strokeWidth="1.1"
          className="meraki-scene-select-bar"
        />

        {/* Service Row 1 */}
        <circle cx="164" cy="85.5" r="3.2" fill="#2B3A2B" />
        <rect x="172" y="83.5" width="32" height="4" rx="2" fill="#2B3A2B" fillOpacity="0.78" />
        <rect x="210" y="83.5" width="11" height="4" rx="2" fill="#7E4829" />

        {/* Service Row 2 */}
        <circle cx="164" cy="103.5" r="3.2" fill="#5E765E" />
        <rect x="172" y="101.5" width="36" height="4" rx="2" fill="#2B3A2B" fillOpacity="0.68" />
        <rect x="210" y="101.5" width="11" height="4" rx="2" fill="#7E4829" fillOpacity="0.8" />

        {/* Service Row 3 */}
        <circle cx="164" cy="121.5" r="3.2" fill="#D5A688" />
        <rect x="172" y="119.5" width="28" height="4" rx="2" fill="#2B3A2B" fillOpacity="0.68" />
        <rect x="210" y="119.5" width="11" height="4" rx="2" fill="#7E4829" fillOpacity="0.8" />

        {/* Bottom mini pill button inside card */}
        <rect x="164" y="138" width="54" height="12" rx="6" fill="#2B3A2B" />
        <rect x="176" y="142.5" width="30" height="3" rx="1.5" fill="#FFF2DE" />
      </g>

      {/* Graceful selecting forearm & manicured hand tapping catalog */}
      <g className="meraki-scene-hand">
        <path
          d="M114 196 C126 176 138 158 150 144 C153 140 158 142 157 146 L149 160 L158 152 C161 150 165 153 162 157 L146 178 C139 187 132 195 126 204 Z"
          fill="#F0C6A8"
          stroke="#C89575"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Manicured pearl nail accent */}
        <circle cx="155.5" cy="143.5" r="2.6" fill="#FFFDF9" stroke="#D5A688" strokeWidth="0.9" />
      </g>

      {/* Floating serum/nail-polish bottle bobbing softly */}
      <g className="meraki-scene-float-alt">
        <rect x="220" y="160" width="18" height="24" rx="6" fill="#E4B89B" stroke="#FFF2DE" strokeWidth="1.2" />
        <rect x="225" y="149" width="8" height="11" rx="2.5" fill="#2B3A2B" stroke="#FFF2DE" strokeWidth="1" />
        <rect x="224" y="168" width="10" height="8" rx="2" fill="#FFF2DE" fillOpacity="0.85" />
      </g>

      {/* Twinkling golden stars */}
      <path
        d="M132 34 L135 42 L143 45 L135 48 L132 56 L129 48 L121 45 L129 42 Z"
        fill="#F0CCB3"
        className="meraki-scene-twinkle"
      />
      <path
        d="M52 60 L54 65 L59 67 L54 69 L52 74 L50 69 L45 67 L50 65 Z"
        fill="#FFF2DE"
        className="meraki-scene-twinkle-delay"
      />
    </svg>
  );
}

function ScheduleAgendaScene() {
  return (
    <svg viewBox="0 0 280 220" fill="none" className="relative z-10 w-full h-full max-w-[300px]">
      <defs>
        <linearGradient id="step2ArchGrad" x1="140" y1="18" x2="140" y2="206" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B513B" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#233323" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="step2CalGrad" x1="120" y1="54" x2="120" y2="184" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="100%" stopColor="#F2E3CF" />
        </linearGradient>
      </defs>

      {/* Recessed architectural arch */}
      <path
        d="M34 206 V86 C34 42 74 18 140 18 C206 18 246 42 246 86 V206 Z"
        fill="url(#step2ArchGrad)"
        stroke="#E4B89B"
        strokeOpacity="0.28"
        strokeWidth="1.2"
      />

      {/* Studio desk horizon line */}
      <line x1="28" y1="194" x2="252" y2="194" stroke="#E4B89B" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round" />

      {/* Background swaying sage sprig */}
      <g className="meraki-scene-foliage">
        <path d="M236 194 C238 156 234 126 226 102" stroke="#AEC2AE" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M235 162 C252 154 258 140 254 128 C242 134 235 146 235 162 Z" fill="#5E765E" stroke="#AEC2AE" strokeWidth="1" />
        <path d="M232 136 C218 128 214 116 218 106 C228 112 233 122 232 136 Z" fill="#4B624B" stroke="#E4B89B" strokeOpacity="0.5" strokeWidth="1" />
      </g>

      {/* Live wall/studio analog clock (06:00 - 20:00) */}
      <g>
        <circle cx="68" cy="64" r="28" fill="#243324" stroke="#E4B89B" strokeWidth="2.2" />
        <circle cx="68" cy="64" r="23" stroke="#FFF2DE" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="2 5" />
        {/* Cardinal hour ticks */}
        <line x1="68" y1="42" x2="68" y2="46" stroke="#E4B89B" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="68" y1="82" x2="68" y2="86" stroke="#E4B89B" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="46" y1="64" x2="50" y2="64" stroke="#E4B89B" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="86" y1="64" x2="90" y2="64" stroke="#E4B89B" strokeWidth="1.6" strokeLinecap="round" />
        {/* Turning hour hand */}
        <line
          x1="68"
          y1="64"
          x2="80"
          y2="64"
          stroke="#FFF2DE"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="meraki-scene-clock-hour"
        />
        {/* Sweeping minute hand (visible continuous loop!) */}
        <line
          x1="68"
          y1="64"
          x2="68"
          y2="47"
          stroke="#E4B89B"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="meraki-scene-clock-minute"
        />
        <circle cx="68" cy="64" r="2.8" fill="#FFF2DE" />
      </g>

      {/* Luxury tabletop calendar card */}
      <g>
        {/* Easel shadow */}
        <ellipse cx="132" cy="194" rx="58" ry="6" fill="#141D14" fillOpacity="0.55" />

        <rect
          x="74"
          y="72"
          width="114"
          height="116"
          rx="18"
          fill="url(#step2CalGrad)"
          stroke="#D5A688"
          strokeWidth="1.6"
        />

        {/* Terracotta calendar header */}
        <path
          d="M74 90 C74 80 82 72 92 72 H170 C180 72 188 80 188 90 V102 H74 V90 Z"
          fill="#2B3A2B"
        />

        {/* Binding rings */}
        <rect x="96" y="64" width="6" height="16" rx="3" fill="#E4B89B" stroke="#243324" strokeWidth="1" />
        <rect x="128" y="64" width="6" height="16" rx="3" fill="#E4B89B" stroke="#243324" strokeWidth="1" />
        <rect x="160" y="64" width="6" height="16" rx="3" fill="#E4B89B" stroke="#243324" strokeWidth="1" />

        {/* Month bar inside header */}
        <rect x="106" y="85" width="50" height="5" rx="2.5" fill="#FFF2DE" fillOpacity="0.9" />

        {/* Date grid cells */}
        <rect x="88" y="114" width="16" height="14" rx="4" fill="#2B3A2B" fillOpacity="0.09" />
        <rect x="111" y="114" width="16" height="14" rx="4" fill="#2B3A2B" fillOpacity="0.09" />
        <rect x="134" y="114" width="16" height="14" rx="4" fill="#2B3A2B" fillOpacity="0.09" />
        <rect x="157" y="114" width="16" height="14" rx="4" fill="#2B3A2B" fillOpacity="0.09" />

        <rect x="88" y="135" width="16" height="14" rx="4" fill="#2B3A2B" fillOpacity="0.09" />
        <rect x="111" y="135" width="16" height="14" rx="4" fill="#2B3A2B" fillOpacity="0.09" />
        <rect x="157" y="135" width="16" height="14" rx="4" fill="#2B3A2B" fillOpacity="0.09" />

        <rect x="88" y="156" width="16" height="14" rx="4" fill="#2B3A2B" fillOpacity="0.09" />
        <rect x="111" y="156" width="16" height="14" rx="4" fill="#2B3A2B" fillOpacity="0.09" />
        <rect x="134" y="156" width="16" height="14" rx="4" fill="#2B3A2B" fillOpacity="0.09" />
        <rect x="157" y="156" width="16" height="14" rx="4" fill="#2B3A2B" fillOpacity="0.09" />

        {/* Pulsing reserved date circle + animated drawing checkmark */}
        <circle
          cx="142"
          cy="142"
          r="13.5"
          fill="#D5A688"
          fillOpacity="0.34"
          className="meraki-scene-date-pulse"
        />
        <circle cx="142" cy="142" r="10.5" fill="#2B3A2B" stroke="#E4B89B" strokeWidth="1.5" />
        <path
          d="M137.5 142 L140.8 145.3 L147 139"
          stroke="#FFF2DE"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="meraki-scene-check-draw"
        />
      </g>

      {/* Floating mobile confirmation card + WhatsApp/Yape badge */}
      <g className="meraki-scene-float">
        <rect
          x="170"
          y="36"
          width="68"
          height="46"
          rx="14"
          fill="#243324"
          stroke="#E4B89B"
          strokeWidth="1.5"
        />
        {/* Green confirmation dot */}
        <circle cx="186" cy="59" r="9" fill="#5E765E" stroke="#E4B89B" strokeWidth="1.2" />
        <path
          d="M182.5 59 L185 61.5 L190 56.5"
          stroke="#FFF2DE"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="200" y="51" width="28" height="4.5" rx="2.2" fill="#FFF2DE" />
        <rect x="200" y="60" width="20" height="3.5" rx="1.75" fill="#E4B89B" />
      </g>

      {/* Floating Yape 40% badge bottom-right */}
      <g className="meraki-scene-float-alt">
        <rect
          x="176"
          y="148"
          width="66"
          height="32"
          rx="12"
          fill="#FFF2DE"
          stroke="#D5A688"
          strokeWidth="1.4"
        />
        <circle cx="192" cy="164" r="6" fill="#2B3A2B" />
        <circle cx="192" cy="164" r="2.2" fill="#E4B89B" />
        <rect x="203" y="159" width="28" height="4" rx="2" fill="#2B3A2B" />
        <rect x="203" y="166" width="18" height="3" rx="1.5" fill="#7E4829" />
      </g>

      {/* Twinkling star accents */}
      <path
        d="M126 32 L128.5 38 L134.5 40.5 L128.5 43 L126 49 L123.5 43 L117.5 40.5 L123.5 38 Z"
        fill="#F0CCB3"
        className="meraki-scene-twinkle"
      />
      <path
        d="M46 130 L48 135 L53 137 L48 139 L46 144 L44 139 L39 137 L44 135 Z"
        fill="#FFF2DE"
        className="meraki-scene-twinkle-delay"
      />
    </svg>
  );
}

function SereneSpaScene() {
  return (
    <svg viewBox="0 0 280 220" fill="none" className="relative z-10 w-full h-full max-w-[300px]">
      <defs>
        <linearGradient id="step3ArchGrad" x1="140" y1="14" x2="140" y2="206" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3E543E" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#202E20" stopOpacity="0.45" />
        </linearGradient>
        <radialGradient id="step3HaloGrad" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#F0CCB3" stopOpacity="0.45" />
          <stop offset="65%" stopColor="#D5A688" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#D5A688" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Recessed sanctuary arch */}
      <path
        d="M36 206 V84 C36 38 76 14 140 14 C204 14 244 38 244 84 V206 Z"
        fill="url(#step3ArchGrad)"
        stroke="#E4B89B"
        strokeOpacity="0.32"
        strokeWidth="1.3"
      />

      {/* Pulsing candlelit warm sanctuary halo behind serene figure */}
      <circle cx="128" cy="108" r="64" fill="url(#step3HaloGrad)" className="meraki-seal-aura" />

      {/* Layered botanical leaves swaying gently behind arch */}
      <g className="meraki-scene-foliage">
        <path d="M56 204 C50 164 52 126 64 90" stroke="#AEC2AE" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M54 164 C32 154 24 136 30 120 C44 128 53 144 54 164 Z" fill="#5E765E" stroke="#AEC2AE" strokeWidth="1" />
        <path d="M58 134 C40 124 34 108 40 94 C52 102 58 118 58 134 Z" fill="#6F8A6F" stroke="#E4B89B" strokeOpacity="0.5" strokeWidth="1" />
      </g>

      <g className="meraki-scene-foliage-alt">
        <path d="M210 204 C214 166 210 132 198 100" stroke="#E4B89B" strokeOpacity="0.7" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M210 156 C228 146 236 130 230 116 C218 124 210 138 210 156 Z" fill="#D5A688" fillOpacity="0.34" stroke="#E4B89B" strokeWidth="1" />
        <path d="M204 126 C220 116 226 102 220 90 C208 98 202 110 204 126 Z" fill="#5E765E" stroke="#AEC2AE" strokeWidth="1" />
      </g>

      {/* Expressive serene spa character wrapped in plush cream robe & turban */}
      <g className="meraki-scene-breathe">
        {/* Soft plush cream spa turban / hair wrap */}
        <path
          d="M94 84 C94 56 110 44 128 44 C146 44 162 56 162 84 C150 76 139 74 128 74 C117 74 106 76 94 84 Z"
          fill="#FFF2DE"
          stroke="#D5A688"
          strokeWidth="1.5"
        />
        {/* Turban fold lines */}
        <path d="M104 60 C118 68 138 68 152 60" stroke="#D5A688" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M128 45 C124 56 124 64 128 73" stroke="#D5A688" strokeOpacity="0.7" strokeWidth="1.2" strokeLinecap="round" />

        {/* Soft dark wisps under turban */}
        <path d="M96 86 C94 98 96 110 102 118" stroke="#222923" strokeWidth="4" strokeLinecap="round" />
        <path d="M160 86 C162 98 160 110 154 118" stroke="#222923" strokeWidth="4" strokeLinecap="round" />

        {/* Graceful shoulders in spa towel wrap */}
        <path
          d="M68 206 C72 162 94 146 128 146 C162 146 184 162 188 206 Z"
          fill="#FFFDF8"
          stroke="#D5A688"
          strokeWidth="1.5"
        />
        {/* Draped towel wrap lapel */}
        <path d="M96 154 C116 172 140 172 160 154" stroke="#D5A688" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M102 174 C120 184 136 184 154 174" stroke="#E4B89B" strokeOpacity="0.65" strokeWidth="1.2" strokeLinecap="round" />

        {/* Neck & collarbones */}
        <path d="M118 128 V149 C118 156 138 156 138 149 V128 Z" fill="#E6B696" />

        {/* Peaceful face oval */}
        <path
          d="M100 94 C100 118 111 134 128 134 C145 134 156 118 156 94 C156 78 144 72 128 72 C112 72 100 78 100 94 Z"
          fill="#F0C6A8"
        />

        {/* Delicate arched brows & peacefully closed lashes */}
        <path d="M109 94 C113 91.5 119 91.5 123 94" stroke="#2B312B" strokeWidth="1.35" strokeLinecap="round" />
        <path d="M133 94 C137 91.5 143 91.5 147 94" stroke="#2B312B" strokeWidth="1.35" strokeLinecap="round" />

        <path d="M110 103 C113.5 107.5 119.5 107.5 123 103" stroke="#2B312B" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M133 103 C136.5 107.5 142.5 107.5 146 103" stroke="#2B312B" strokeWidth="1.7" strokeLinecap="round" />

        {/* Warm blush & serene smile */}
        <ellipse cx="112" cy="112" rx="5.5" ry="2.8" fill="#D98D73" fillOpacity="0.46" />
        <ellipse cx="144" cy="112" rx="5.5" ry="2.8" fill="#D98D73" fillOpacity="0.46" />
        <path d="M121 119 C125 123 131 123 135 119" stroke="#9B5B42" strokeWidth="1.7" strokeLinecap="round" />

        {/* Gold earrings */}
        <circle cx="99" cy="109" r="3.4" stroke="#E4B89B" strokeWidth="1.5" />
        <circle cx="157" cy="109" r="3.4" stroke="#E4B89B" strokeWidth="1.5" />
      </g>

      {/* Aromatic spa candle in right foreground with flickering flame & rising scent ribbons */}
      <g>
        {/* Ceramic vessel */}
        <rect x="206" y="164" width="34" height="40" rx="10" fill="#D5A688" stroke="#FFF2DE" strokeWidth="1.3" />
        <rect x="213" y="176" width="20" height="14" rx="4" fill="#243324" fillOpacity="0.82" />
        <line x1="218" y1="183" x2="228" y2="183" stroke="#E4B89B" strokeWidth="1.4" strokeLinecap="round" />

        {/* Candle wick */}
        <line x1="223" y1="158" x2="223" y2="164" stroke="#243324" strokeWidth="1.6" />

        {/* Flickering golden candle flame */}
        <path
          d="M223 140 C229 148 230 156 223 159 C216 156 217 148 223 140 Z"
          fill="#FFE1B8"
          stroke="#F0A96E"
          strokeWidth="1.2"
          className="meraki-scene-flame"
        />

        {/* Rising essential-oil aroma ribbons */}
        <path
          d="M219 136 C214 128 224 120 218 112"
          stroke="#F0CCB3"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="meraki-scene-steam-a"
        />
        <path
          d="M227 134 C232 126 222 118 228 108"
          stroke="#FFF2DE"
          strokeWidth="1.3"
          strokeLinecap="round"
          className="meraki-scene-steam-b"
        />
      </g>

      {/* Rising calming aroma ribbon on left side */}
      <path
        d="M78 112 C73 102 83 94 78 84"
        stroke="#E4B89B"
        strokeWidth="1.4"
        strokeLinecap="round"
        className="meraki-scene-steam-c"
      />

      {/* Twinkling sanctuary stars */}
      <path
        d="M84 44 L86.5 50 L92.5 52.5 L86.5 55 L84 61 L81.5 55 L75.5 52.5 L81.5 50 Z"
        fill="#F0CCB3"
        className="meraki-scene-twinkle"
      />
      <path
        d="M182 48 L184 53 L189 55 L184 57 L182 62 L180 57 L175 55 L180 53 Z"
        fill="#FFF2DE"
        className="meraki-scene-twinkle-delay"
      />
    </svg>
  );
}
