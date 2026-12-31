export function Print({ n }) {
  return (
    <svg className="print" viewBox="0 0 300 270" aria-hidden="true">
      {n === 0 ? (
        <g fill="#212722">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path
              key={i}
              d={`M${8 + i * 18} 14h${168 - i * 14}a106 106 0 0 1 0 212h-${168 - i * 14}l-5 20h${166 - i * 14}a126 126 0 0 0 0-252H${8 + i * 18}Z`}
              transform={`translate(${i * -3} 6) scale(${1 - i * 0.075} 1)`}
              opacity=".88"
            />
          ))}
          <circle cx="148" cy="135" r="110" fill="#fff6da" />
          {Array.from({ length: 12 }, (_, i) => (
            <circle
              key={i}
              cx="148"
              cy="135"
              r={105 - i * 8.3}
              fill="none"
              stroke="#212722"
              strokeWidth={1.4 + i * 0.38}
            />
          ))}
          <path className="sweep" fill="#e7542b" d="M148 135L300 50V180Z" />
          <circle cx="148" cy="135" r="14" />
        </g>
      ) : n === 1 ? (
        <g>
          <circle cx="150" cy="136" r="122" fill="#fcfffe" />
          <path fill="#1a4547" d="M150 14a122 122 0 1 1 0 244Z" />
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              className="slat"
              style={{ "--slide": (5 - i) * 6 + "px" }}
              d={`M${i * 14} ${193 - i * 13}l150 69 13-12-150-69Z`}
              fill="#dc603a"
            />
          ))}
        </g>
      ) : (
        <g>
          <path d="M0 15h244v144H80l-50 44v-44H0Z" fill="#563b2b" />
          <path d="M300 100H72v129h142l49 40v-40h37Z" fill="#c28750" />
          <path d="M72 100h172v59H80l-8 7Z" fill="#915324" />
          <g className="eyes" stroke="#fcfffe" strokeWidth="10">
            <path d="M38 50v26m26-26v26" />
            <path d="M232 178v26m26-26v26" />
          </g>
        </g>
      )}
    </svg>
  );
}
