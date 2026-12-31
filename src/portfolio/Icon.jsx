const paths = {
  expand: "M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15",
  pause: "M8 5V19M16 5V19",
  back: "M5 5V19M19 5L9 12L19 19Z",
  step: "M19 5V19M5 5L15 12L5 19Z",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12H22 M12 2C6 8 6 16 12 22C18 16 18 8 12 2",
  moon: "M21 13A9 9 0 1 1 11 3A8 8 0 0 0 21 13Z",
  sound: "M3 9H7L12 5V19L7 15H3ZM16 8.5Q19 12 16 15.5M19 5.5Q24.5 12 19 18.5",
  mute: "M3 9H7L12 5V19L7 15H3ZM16 9.5L21 14.5M21 9.5L16 14.5",
  stop: "M5.5 5.5H18.5V18.5H5.5Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  github:
    "M9 22V18Q9 16 10 16C6 16 3 14 3 10Q3 8 4.5 6Q4 4 5 2Q7 2 9 3.5Q12 3 15 3.5Q17 2 19 2Q20 4 19.5 6Q21 8 21 10C21 14 18 16 14 16Q15 16 15 18V22M9 19C4 21 6 17 2 17",
  external: "M5 19L18 6M6 6H18V18",
  right: "M3 12H21M14 5L21 12 14 19",
  down: "M12 3V21M5 14L12 21 19 14",
  up: "M12 21V3M5 10L12 3 19 10",
  close: "M5 5L19 19M5 19L19 5",
  orbit:
    "M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M18 3Q21 2 22 4 C25 11 3 28 2 19Q2 14 9 8L12 6M16 4A2 2 0 1 1 12 4A2 2 0 1 1 16 4M3 8C1-2 23 13 21 20Q20 23 15 21M6 13L9 16",
  database:
    "M3 6C3 1 21 1 21 6S3 11 3 6V18C3 23 21 23 21 18V6M3 12C3 17 21 17 21 12",
  edit: "M14 6L18 2L22 6L8 20L2 22L4 16ZM14 6L18 10",
  book: "M12 6Q8 2 2 4V19Q8 17 12 21Q16 17 22 19V4Q16 2 12 6V21",
  news: "M5 3H21V18Q21 21 18 21H4Q2 21 2 19V9H5ZM9 7H17M9 12H17M9 17H14",
  calendar: "M3 5H21V21H3ZM3 10H21M8 2V7M16 2V7M8 15H11",
  layout: "M3 4H21V20H3ZM3 10H21M10 10V20",
  layers: "M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17",
  branch:
    "M6 3V15M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M18 9C18 16 7 12 7 15",
  chat: "M5 3H19Q22 3 22 6V15Q22 18 19 18H10L4 22V18Q2 18 2 15V6Q2 3 5 3ZM7 9H17M7 13H13",
  check: "M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6ZM8 12L11 15L16 9",
  play: "M6 4L20 12L6 20Z",
  arrow: "M6 9L12 15L18 9",
  repeat: "M3 11A9 9 0 1 1 5 18M3 4V11H10",
};
export function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Carrot() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 36 36"
      stroke="#172146"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        fill="#7ac16d"
        d="M21 15C14 -1 24 -2 23 10 C30 -6 37 2 26 11 C39 7 36 17 21 15Z"
      />
      <path
        fill="#ff993e"
        d="M2 32Q9 9 17 10C23 10 29 18 23 23Q17 29 4 34Q2 34 2 32Z"
      />
      <path d="M10 15l4 4M15 26l3 2M6 24l2 2" />
    </svg>
  );
}
