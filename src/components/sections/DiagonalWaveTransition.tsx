/**
 * Diagonal (~30°) undulating wave transition modeled directly after Meraki's
 * RouteTransition coastal silk waves — adapted to the ivory (#FAF7F2), warm
 * champagne-sand (#D5A688), botanical sage (#455A44), and sanctuary green
 * (#283526) palette bridging Specialties into BookingJourneyPath.
 */
export function DiagonalWaveTransition() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-10 w-full leading-none select-none -mb-px"
    >
      {/* Mobile & compact viewports: 430x265 keeps ~30° diagonal slope and crisp waves */}
      <svg
        viewBox="0 0 430 265"
        fill="none"
        preserveAspectRatio="none"
        className="block md:hidden w-full h-[255px] sm:h-[305px]"
      >
        <defs>
          <linearGradient id="meraki-wave-sand-m" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EAD2BE" />
            <stop offset="50%" stopColor="#D9B194" />
            <stop offset="100%" stopColor="#CA9B7C" />
          </linearGradient>

          <linearGradient id="meraki-wave-sage-m" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#566E55" />
            <stop offset="55%" stopColor="#455A44" />
            <stop offset="100%" stopColor="#384A37" />
          </linearGradient>
        </defs>

        {/* Veil 1: Warm Champagne-Sand Undulating Swell */}
        <path
          d="M 0,18 C 22,14 42,29 65,40 C 98,56 116,96 150,112 C 184,128 206,107 240,123 C 274,139 296,182 330,198 C 364,214 396,204 430,216 L 430,267 L 0,267 Z"
          fill="url(#meraki-wave-sand-m)"
        />
        <path
          d="M 0,18 C 22,14 42,29 65,40 C 98,56 116,96 150,112 C 184,128 206,107 240,123 C 274,139 296,182 330,198 C 364,214 396,204 430,216"
          stroke="#FFFDF9"
          strokeOpacity="0.45"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M 0,18 C 22,14 42,29 65,40 C 98,56 116,96 150,112 C 184,128 206,107 240,123 C 274,139 296,182 330,198 C 364,214 396,204 430,216"
          stroke="#FFFDF9"
          strokeOpacity="0.86"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Veil 2: Botanical Sage Counter-Undulating Swell */}
        <path
          d="M 0,50 C 28,60 72,66 105,82 C 138,98 162,134 195,150 C 228,166 252,152 285,168 C 318,184 342,218 375,234 C 396,244 414,238 430,240 L 430,267 L 0,267 Z"
          fill="url(#meraki-wave-sage-m)"
        />
        <path
          d="M 0,50 C 28,60 72,66 105,82 C 138,98 162,134 195,150 C 228,166 252,152 285,168 C 318,184 342,218 375,234 C 396,244 414,238 430,240"
          stroke="#FFF2DE"
          strokeOpacity="0.32"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M 0,50 C 28,60 72,66 105,82 C 138,98 162,134 195,150 C 228,166 252,152 285,168 C 318,184 342,218 375,234 C 396,244 414,238 430,240"
          stroke="#D5A688"
          strokeOpacity="0.78"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Veil 3: Deep Sanctuary Green Wave (#283526) + Signature Inner Ripple */}
        <path
          d="M 0,58 C 20,66 34,86 60,98 C 94,114 121,108 155,124 C 189,140 211,169 245,185 C 279,201 301,196 335,212 C 369,228 398,244 430,256 L 430,267 L 0,267 Z"
          fill="#283526"
        />
        <path
          d="M 0,58 C 20,66 34,86 60,98 C 94,114 121,108 155,124 C 189,140 211,169 245,185 C 279,201 301,196 335,212 C 369,228 398,244 430,256"
          stroke="#E4B89B"
          strokeOpacity="0.58"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M 0,72 C 20,80 34,99 60,111 C 94,127 121,121 155,137 C 189,153 211,182 245,198 C 279,214 301,209 335,225 C 369,241 398,255 430,264"
          stroke="#FFF2DE"
          strokeOpacity="0.24"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>

      {/* Desktop & tablet viewports (md+): sweeping 1440x430 undulating silk waves */}
      <svg
        viewBox="0 0 1440 430"
        fill="none"
        preserveAspectRatio="none"
        className="hidden md:block w-full h-[280px] lg:h-[345px] xl:h-[395px]"
      >
        <defs>
          <linearGradient id="meraki-wave-sand-d" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EAD2BE" />
            <stop offset="50%" stopColor="#D9B194" />
            <stop offset="100%" stopColor="#CA9B7C" />
          </linearGradient>

          <linearGradient id="meraki-wave-sage-d" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#566E55" />
            <stop offset="55%" stopColor="#455A44" />
            <stop offset="100%" stopColor="#384A37" />
          </linearGradient>
        </defs>

        {/* Veil 1: Warm Champagne-Sand Undulating Swell */}
        <path
          d="M 0,22 C 74,14 146,41 220,58 C 330,83 390,147 500,172 C 610,197 690,165 800,190 C 910,215 990,285 1100,310 C 1220,337 1330,322 1440,342 L 1440,432 L 0,432 Z"
          fill="url(#meraki-wave-sand-d)"
        />
        <path
          d="M 0,22 C 74,14 146,41 220,58 C 330,83 390,147 500,172 C 610,197 690,165 800,190 C 910,215 990,285 1100,310 C 1220,337 1330,322 1440,342"
          stroke="#FFFDF9"
          strokeOpacity="0.44"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 0,22 C 74,14 146,41 220,58 C 330,83 390,147 500,172 C 610,197 690,165 800,190 C 910,215 990,285 1100,310 C 1220,337 1330,322 1440,342"
          stroke="#FFFDF9"
          strokeOpacity="0.86"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Veil 2: Botanical Sage Counter-Undulating Swell */}
        <path
          d="M 0,74 C 110,98 236,98 350,124 C 464,150 536,212 650,238 C 764,264 836,236 950,262 C 1064,288 1136,348 1250,374 C 1320,390 1384,380 1440,382 L 1440,432 L 0,432 Z"
          fill="url(#meraki-wave-sage-d)"
        />
        <path
          d="M 0,74 C 110,98 236,98 350,124 C 464,150 536,212 650,238 C 764,264 836,236 950,262 C 1064,288 1136,348 1250,374 C 1320,390 1384,380 1440,382"
          stroke="#FFF2DE"
          strokeOpacity="0.32"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M 0,74 C 110,98 236,98 350,124 C 464,150 536,212 650,238 C 764,264 836,236 950,262 C 1064,288 1136,348 1250,374 C 1320,390 1384,380 1440,382"
          stroke="#D5A688"
          strokeOpacity="0.78"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Veil 3: Deep Sanctuary Green Wave (#283526) + Signature Inner Ripple */}
        <path
          d="M 0,88 C 68,104 114,138 200,158 C 316,185 404,163 520,190 C 636,217 704,271 820,298 C 936,325 1004,301 1120,328 C 1236,355 1338,390 1440,412 L 1440,432 L 0,432 Z"
          fill="#283526"
        />
        <path
          d="M 0,88 C 68,104 114,138 200,158 C 316,185 404,163 520,190 C 636,217 704,271 820,298 C 936,325 1004,301 1120,328 C 1236,355 1338,390 1440,412"
          stroke="#E4B89B"
          strokeOpacity="0.58"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 0,110 C 68,126 114,160 200,180 C 316,207 404,185 520,212 C 636,239 704,293 820,320 C 936,347 1004,323 1120,350 C 1236,377 1338,408 1440,426"
          stroke="#FFF2DE"
          strokeOpacity="0.24"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
