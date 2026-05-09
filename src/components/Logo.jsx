const BravoLogo = ({ size = 180, className = "" }) => (
  <svg
    width={size}
    height={size * 0.55}
    viewBox="0 0 400 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Eagle wings */}
    {/* Left wing */}
    <g>
      <path
        d="M200 95 C175 80, 145 65, 115 50 C95 42, 75 38, 60 35 C45 32, 30 33, 20 38
           C35 40, 48 45, 60 52 C72 59, 82 67, 90 72
           C105 55, 125 48, 148 52 C165 55, 178 65, 190 78 Z"
        fill="white"
        stroke="#222"
        strokeWidth="1.5"
      />
      <path
        d="M200 95 C185 72, 168 58, 148 48 C128 38, 105 35, 85 40
           C70 44, 55 52, 42 60 C55 57, 70 56, 85 58
           C100 60, 115 65, 128 72 C145 62, 165 58, 185 65 Z"
        fill="white"
        stroke="#222"
        strokeWidth="1"
        opacity="0.85"
      />
      {/* Wing feather lines */}
      <line x1="170" y1="70" x2="60" y2="35" stroke="#333" strokeWidth="1" opacity="0.6"/>
      <line x1="160" y1="75" x2="55" y2="45" stroke="#333" strokeWidth="0.8" opacity="0.5"/>
      <line x1="150" y1="78" x2="50" y2="55" stroke="#333" strokeWidth="0.8" opacity="0.4"/>
    </g>

    {/* Right wing */}
    <g>
      <path
        d="M200 95 C225 80, 255 65, 285 50 C305 42, 325 38, 340 35 C355 32, 370 33, 380 38
           C365 40, 352 45, 340 52 C328 59, 318 67, 310 72
           C295 55, 275 48, 252 52 C235 55, 222 65, 210 78 Z"
        fill="white"
        stroke="#222"
        strokeWidth="1.5"
      />
      <path
        d="M200 95 C215 72, 232 58, 252 48 C272 38, 295 35, 315 40
           C330 44, 345 52, 358 60 C345 57, 330 56, 315 58
           C300 60, 285 65, 272 72 C255 62, 235 58, 215 65 Z"
        fill="white"
        stroke="#222"
        strokeWidth="1"
        opacity="0.85"
      />
      {/* Wing feather lines */}
      <line x1="230" y1="70" x2="340" y2="35" stroke="#333" strokeWidth="1" opacity="0.6"/>
      <line x1="240" y1="75" x2="345" y2="45" stroke="#333" strokeWidth="0.8" opacity="0.5"/>
      <line x1="250" y1="78" x2="350" y2="55" stroke="#333" strokeWidth="0.8" opacity="0.4"/>
    </g>

    {/* Eagle body/head */}
    <ellipse cx="200" cy="100" rx="12" ry="16" fill="white" stroke="#222" strokeWidth="1.5"/>

    {/* ===== TEXT "BRAVO'" ===== */}
    {/* Shadow/depth effect base */}
    <text x="24" y="182" fontFamily="'Arial Black', 'Impact', sans-serif"
      fontSize="108" fontWeight="900" fill="#1a0a2e" letterSpacing="-2">
      BRAVO'
    </text>

    {/* B - Purple/Violet */}
    <text x="22" y="178" fontFamily="'Arial Black', 'Impact', sans-serif"
      fontSize="108" fontWeight="900" fill="#7B2FBE" stroke="#1a0a2e" strokeWidth="3"
      paintOrder="stroke" letterSpacing="-2">
      B
    </text>
    {/* B inner highlight */}
    <text x="22" y="178" fontFamily="'Arial Black', 'Impact', sans-serif"
      fontSize="108" fontWeight="900" fill="#9B4FDE" opacity="0.4" letterSpacing="-2">
      B
    </text>

    {/* R - Purple/Violet */}
    <text x="92" y="178" fontFamily="'Arial Black', 'Impact', sans-serif"
      fontSize="108" fontWeight="900" fill="#7B2FBE" stroke="#1a0a2e" strokeWidth="3"
      paintOrder="stroke">
      R
    </text>

    {/* A - Purple/Violet */}
    <text x="158" y="178" fontFamily="'Arial Black', 'Impact', sans-serif"
      fontSize="108" fontWeight="900" fill="#7B2FBE" stroke="#1a0a2e" strokeWidth="3"
      paintOrder="stroke">
      A
    </text>

    {/* V - White with 3D shadow */}
    <text x="222" y="182" fontFamily="'Arial Black', 'Impact', sans-serif"
      fontSize="108" fontWeight="900" fill="#444" opacity="0.5">
      V
    </text>
    <text x="220" y="178" fontFamily="'Arial Black', 'Impact', sans-serif"
      fontSize="108" fontWeight="900" fill="white" stroke="#1a0a2e" strokeWidth="3.5"
      paintOrder="stroke">
      V
    </text>

    {/* O - Red with thick outline */}
    <text x="296" y="182" fontFamily="'Arial Black', 'Impact', sans-serif"
      fontSize="108" fontWeight="900" fill="#8B0000" opacity="0.5">
      O
    </text>
    <text x="294" y="178" fontFamily="'Arial Black', 'Impact', sans-serif"
      fontSize="108" fontWeight="900" fill="#CC1111" stroke="#1a0a2e" strokeWidth="4"
      paintOrder="stroke">
      O
    </text>

    {/* Apostrophe - Red */}
    <text x="366" y="138" fontFamily="'Arial Black', 'Impact', sans-serif"
      fontSize="72" fontWeight="900" fill="#CC1111" stroke="#1a0a2e" strokeWidth="3"
      paintOrder="stroke">
      '
    </text>
  </svg>
);

export default BravoLogo;
