export function Art({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 300 154" width="100%" aria-hidden="true">
      <g stroke="#192841" strokeWidth="4" strokeLinejoin="round" fill="#fff1cd">
        <path d="M37 51h20m-10 -10v20M243 96h18m-9 -9v18M64 115l6 -6m162 -66l7 -8" />
        <ellipse
          cx="153"
          cy="134"
          rx="80"
          ry="6"
          fill="#192841"
          opacity=".19"
        />
        {i === 0 ? (
          <g transform="rotate(-10 150 70)">
            {Array.from({ length: 9 }, (_, j) => (
              <g
                key={j}
                transform={
                  "translate(" +
                  (90 + (j % 3) * 41) +
                  " " +
                  (12 + Math.floor(j / 3) * 41) +
                  ")"
                }
              >
                <rect y="4" width="35" height="35" rx="7" fill="#192841" />
                <rect
                  width="35"
                  height="35"
                  rx="7"
                  fill={[0, 5, 7].includes(j) ? "#ffcd49" : "#f6fcff"}
                />
                {[0, 5, 7].includes(j) && (
                  <path d="M18 7l4 7 7 3-7 4-4 7-4-7-7-4 7-3Z" fill="#192841" />
                )}
              </g>
            ))}
          </g>
        ) : i === 1 ? (
          <g transform="rotate(9 150 70)">
            <rect x="95" y="16" width="106" height="115" rx="8" />
            <path d="M110 43h75v75h-75zM135 43v75m25 0V43m-50 25h75m0 25h-75M115 50l13 13m0-13l-13 13m50 50 14-14m-14 0 14 14" />
            <path
              d="M135 82l10 8 25-42"
              stroke="#009677"
              strokeWidth="9"
              fill="none"
            />
          </g>
        ) : i === 2 ? (
          <>
            <path d="M76 117V41h46l12 12h72v64Z" fill="#fcb441" />
            <path d="M76 117l14-51h129l-13 51Z" />
            <path d="M175 85l44 46 12-12-47-45Z" fill="#182744" />
            <circle cx="158" cy="60" r="44" fill="#9ce6ef" />
            <path d="M128 57q5-22 26-24" stroke="white" strokeWidth="8" />
            <path d="M155 51q18-17 20 0t-12 15v7m0 5v6" fill="none" />
          </>
        ) : i === 3 ? (
          <>
            {[0, 1].map((j) => (
              <g key={j} transform={j ? "translate(300 0) scale(-1 1)" : ""}>
                <path
                  d="M73 122q0-67 59-38l9 38Z"
                  fill={j ? "#ffd24a" : "#55c9bf"}
                />
                <circle
                  cx="107"
                  cy="57"
                  r="31"
                  fill={j ? "#b86239" : "#e59760"}
                />
                <path
                  d="M78 62Q57 17 111 19q39 4 25 25l-30-6-12 23Z"
                  fill="#192841"
                />
                <circle cx="121" cy="56" r="2" />
                <path d="M113 70q6 5 13-1" fill="none" />
              </g>
            ))}
            <path d="M61 114h177v17H61Z" />
          </>
        ) : (
          <>
            <path d="M43 126l68-74 47 44 43-50 56 80Z" fill="#6bbe83" />
            <path d="M96 124V60h109v64Zm-8-64 63-40 62 40Z" />
            <path d="M111 71v42m22 0V71m35 0v42m21 0V71" strokeWidth="10" />
            <path d="M84 124h134v10H84Z" fill="#f3a347" />
          </>
        )}
      </g>
    </svg>
  );
}
