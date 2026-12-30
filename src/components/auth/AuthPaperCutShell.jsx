"use client";

export function AuthPaperCutShell({ children, wide = false }) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#EFF4ED] via-[#E3EBE1] to-[#D6E2D3] px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16">
      {/* Soft blurred botanical leaf shadows in the outer backdrop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 600"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25 blur-[6px]"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M-40,120 C110,80 180,170 240,290 C120,250 30,210 -40,120 Z"
          fill="#4A7751"
        />
        <path
          d="M-20,310 C120,280 210,340 270,460 C140,420 40,380 -20,310 Z"
          fill="#345E3B"
        />
        <path
          d="M840,80 C700,120 620,210 560,340 C690,290 780,220 840,80 Z"
          fill="#345E3B"
        />
        <path
          d="M840,320 C720,340 650,410 590,530 C710,480 790,420 840,320 Z"
          fill="#4A7751"
        />
      </svg>

      {/* Main Floating 3D Paper-Cut Card */}
      <div
        className={`relative z-10 w-full overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_80px_-15px_rgba(24,63,32,0.28)] lg:grid lg:grid-cols-12 ${
          wide ? "max-w-5xl" : "max-w-[920px]"
        }`}
      >
        {/* Mobile Top Botanical Paper-Cut Strip */}
        <div className="relative h-32 overflow-hidden bg-[#16381D] lg:hidden">
          <img
            src="/images/organic-grass-field.jpg"
            alt="Botanical foliage"
            className="h-full w-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#16381D]/45 to-[#0E2613]/85" />
          <svg
            viewBox="0 0 600 70"
            preserveAspectRatio="none"
            className="absolute right-0 bottom-0 left-0 h-10 w-full"
          >
            <defs>
              <filter id="mobShadow" x="-10%" y="-30%" width="120%" height="160%">
                <feDropShadow dx="0" dy="-3" stdDeviation="3" floodColor="#0A1F0E" floodOpacity="0.28" />
              </filter>
            </defs>
            <path
              d="M0,22 C130,54 260,6 390,34 C490,54 550,20 600,28 L600,70 L0,70 Z"
              fill="#D2DDD0"
              filter="url(#mobShadow)"
            />
            <path
              d="M0,38 C150,12 290,58 440,28 C520,12 565,42 600,36 L600,70 L0,70 Z"
              fill="#FFFFFF"
              filter="url(#mobShadow)"
            />
          </svg>
        </div>

        {/* Left Form Content */}
        <div
          className={`relative z-20 bg-white p-7 sm:p-10 lg:p-12 ${
            wide ? "lg:col-span-7" : "lg:col-span-6"
          }`}
        >
          {children}
        </div>

        {/* Right Layered 3D Paper-Cut Botanical Foliage Panel */}
        <div
          aria-hidden="true"
          className={`relative hidden overflow-hidden bg-[#15351C] lg:block ${
            wide ? "lg:col-span-5" : "lg:col-span-6"
          }`}
        >
          {/* Deep Botanical Background Texture */}
          <img
            src="/images/organic-grass-field.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#1B4223]/75 via-[#133219]/85 to-[#0A1F0E]/95" />

          {/* Lush Layered Botanical Fern Fronds */}
          <svg
            viewBox="0 0 440 600"
            className="absolute inset-0 h-full w-full"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <filter id="leafShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="-4" dy="6" stdDeviation="6" floodColor="#07150A" floodOpacity="0.45" />
              </filter>
            </defs>

            {/* Back dark fronds */}
            <g filter="url(#leafShadow)" opacity="0.85">
              <path
                d="M420,580 C340,450 300,310 385,110"
                stroke="#295230"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path d="M365,480 C295,465 245,425 215,375 C275,400 325,435 365,480 Z" fill="#214628" />
              <path d="M348,400 C275,380 225,335 195,285 C258,315 310,350 348,400 Z" fill="#295731" />
              <path d="M342,315 C272,295 225,250 198,200 C258,232 305,270 342,315 Z" fill="#244E2C" />
              <path d="M352,230 C290,208 250,170 230,125 C280,155 320,190 352,230 Z" fill="#2F6339" />
              <path d="M368,150 C318,130 288,98 275,60 C315,88 345,118 368,150 Z" fill="#377242" />
            </g>

            {/* Mid bright sage-green fronds */}
            <g filter="url(#leafShadow)">
              <path
                d="M320,610 C255,500 225,380 275,230"
                stroke="#3C7547"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path d="M272,510 C205,495 162,460 140,415 C195,438 238,470 272,510 Z" fill="#2E5F37" />
              <path d="M260,435 C195,415 155,375 135,330 C188,358 228,392 260,435 Z" fill="#3A7545" />
              <path d="M256,360 C198,340 164,302 148,260 C196,288 230,320 256,360 Z" fill="#33683D" />
              <path d="M264,288 C215,268 188,236 176,198 C215,224 244,254 264,288 Z" fill="#43834F" />
              {/* Right side counter-leaves */}
              <path d="M275,470 C335,445 385,415 415,370 C365,395 315,430 275,470 Z" fill="#2B5934" />
              <path d="M265,390 C328,365 378,332 410,285 C358,312 308,348 265,390 Z" fill="#366E41" />
              <path d="M264,310 C320,288 365,258 395,215 C348,242 302,275 264,310 Z" fill="#3E7C4A" />
            </g>
          </svg>

          {/* 3D Layered Paper-Cut Organic Waves with Real Drop Shadows */}
          <svg
            viewBox="0 0 260 600"
            preserveAspectRatio="none"
            className="absolute top-0 bottom-0 left-0 h-full w-48"
          >
            <defs>
              <filter id="paperShadow" x="-15%" y="-10%" width="160%" height="120%">
                <feDropShadow dx="7" dy="2" stdDeviation="6" floodColor="#07170A" floodOpacity="0.42" />
              </filter>
              <filter id="paperShadowLight" x="-15%" y="-10%" width="160%" height="120%">
                <feDropShadow dx="5" dy="2" stdDeviation="5" floodColor="#183F20" floodOpacity="0.22" />
              </filter>
            </defs>

            {/* Layer 4 (Deepest): Forest sage cutout */}
            <path
              d="M-10,0 L195,0 C130,90 225,180 155,280 C85,380 205,475 135,600 L-10,600 Z"
              fill="#3A5F42"
              filter="url(#paperShadow)"
            />
            {/* Layer 3: Soft mist sage paper */}
            <path
              d="M-10,0 L152,0 C95,100 182,190 118,292 C54,394 162,485 100,600 L-10,600 Z"
              fill="#C7D4C5"
              filter="url(#paperShadow)"
            />
            {/* Layer 2: Warm off-white paper */}
            <path
              d="M-10,0 L112,0 C62,108 142,202 82,304 C22,406 122,492 68,600 L-10,600 Z"
              fill="#EEF2EC"
              filter="url(#paperShadowLight)"
            />
            {/* Layer 1 (Front): Crisp white foreground wave matching left panel */}
            <path
              d="M-10,0 L72,0 C30,115 102,212 50,314 C-2,416 86,502 36,600 L-10,600 Z"
              fill="#FFFFFF"
              filter="url(#paperShadowLight)"
            />
          </svg>

          {/* Subtle Brand Watermark in Bottom Right */}
          <div className="absolute right-7 bottom-7 z-10 text-right">
            <p className="font-serif text-sm font-bold tracking-wide text-[#E2B448]">
              AVSHDH ORGANICS
            </p>
            <p className="text-[11px] text-[#F7F7EF]/80">
              Pure Indian Ingredients · Global Export
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
