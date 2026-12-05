export default function Nature() {
  return (
    <svg className="nature" viewBox="0 0 640 720" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#dce4d9" />
          <stop offset="1" stopColor="#e9ddbd" />
        </linearGradient>
        <linearGradient id="hill">
          <stop stopColor="#4a6557" />
          <stop offset="1" stopColor="#8f9b7a" />
        </linearGradient>
      </defs>
      <path fill="url(#sky)" d="M0 320A320 320 0 0 1 640 320v400H0Z" />
      <circle cx="440" cy="200" r="60" fill="#faf1d6" />
      <path d="M0 430 170 245 340 430 470 320 640 470v250H0Z" fill="#b7bda2" />
      <path d="m0 500 210-180 170 170 160-60 100 90v200H0Z" fill="url(#hill)" />
      <path d="M0 590Q240 410 640 580v140H0Z" fill="#284c40" />
      <path d="M400 720Q290 595 415 541q-68 112 90 179" fill="#a4aa88" />
      <g fill="none" stroke="#183d32" strokeWidth="6" strokeLinecap="round">
        <path d="M83 720V350m0 50-42 45m42-10 45 47m-45 0-48 54m48-12 55 44m-55 0-60 58m60-10 66 40" />
        <path d="M566 720V460m0 35-33 42m33-10 36 39m-36-5-42 42m42-4 44 38" />
      </g>
      <g fill="none" stroke="#e9dfc5" strokeWidth="2" opacity=".55">
        <path d="M220 650q25-42 47-3m-40-7 12-29m-8 39-12 24" />
        <path d="M185 676q30-20 50 0" />
      </g>
    </svg>
  );
}
