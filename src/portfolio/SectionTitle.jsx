// Small illustrations on the same 36-unit grid as the carrot in the header.
const drawings = {
  projects: (
    <g transform="rotate(-7 18 18)">
      <path
        fill="#84b7ff"
        d="M4 22.8L18 16L32 22.8Q35 24.3 32 26L20 32.5Q18 33.6 16 32.5L4 26Q1 24.3 4 22.8Z"
      />
      <path
        fill="#86dbbe"
        d="M4 17.1L18 10L32 17.1Q35 18.6 32 20.2L20 26.6Q18 27.7 16 26.6L4 20.2Q1 18.6 4 17.1Z"
      />
      <path
        fill="#d6f1ff"
        d="M4 11.5L9 9Q10.5 8.3 12 9.2L16.5 11.7Q18 12.5 19.5 11.7L24 9.2Q25.5 8.3 27 9L32 11.5Q35 13 32 14.6L20 21Q18 22 16 21L4 14.6Q1 13 4 11.5Z"
      />
      <path
        fill="#ffcf5a"
        strokeWidth="1.8"
        d="M11.8 4.4L16.4 2Q18 1.2 19.6 2L24.2 4.4Q25.8 5.3 24.2 6.2L19.6 8.6Q18 9.4 16.4 8.6L11.8 6.2Q10.2 5.3 11.8 4.4Z"
      />
    </g>
  ),
  "open-source": (
    <>
      <path stroke="var(--ink)" d="M26 8C27 0 35 1 33 5Q32 7 30.5 5.5" />
      <path fill="#b4e77c" d="M2 29C4 20 16 5 28 7C32 17 14 32 2 29Z" />
      <g fill="#cff18b" strokeWidth="1.7">
        <circle cx="10" cy="23.5" r="4" />
        <circle cx="16.2" cy="17.5" r="4.2" />
        <circle cx="23" cy="12" r="4" />
      </g>
      <path fill="#78c970" d="M2 29C12 28 25 18 28 7C34 17 21 36 2 29Z" />
    </>
  ),
  work: (
    <g transform="rotate(-21 18 20)">
      <path
        fill="#d6f1ff"
        d="M16 16C3 15 5 -1 12 4Q16 6 16 16C15 3 28 1 24 10Q22 14 16 16Z"
      />
      <path
        stroke="var(--ink)"
        d="M23 15Q23 11 26 10M27 16Q28 13 31 14M4 21H1"
      />
      <path fill="#ffcc4d" d="M5 21C6 11 30 9 31 20C33 32 7 34 5 21Z" />
      <path
        fill="#172146"
        stroke="none"
        d="M10 15Q7 21 10 28L14 29Q10 21 14 14ZM18 13Q14 21 18 30L22 30Q17 21 22 13Z"
      />
      <circle cx="26" cy="20" r="1.45" fill="#172146" stroke="none" />
      <path stroke="#fb8761" d="M25 24h1.5" />
    </g>
  ),
  blog: (
    <>
      <path
        fill="#85cc71"
        d="M24 11Q17 10 19 2Q26 3 24 11Q26 3 34 5Q33 13 24 11Z"
      />
      <path
        fill="#ffcf5a"
        d="M6 22L19 9Q21 7 23 9L27 13Q29 15 27 17L14 30L3 33Z"
      />
      <path stroke="#ec9033" d="M11 25L21 15" />
      <path fill="#ff9487" d="M16 12L19 9Q21 7 23 9L27 13Q29 15 27 17L24 20Z" />
      <path fill="#ffebc8" d="M6 22L14 30L3 33Z" />
      <path fill="#172146" stroke="none" d="M4 27L9 32L3 33Z" />
    </>
  ),
  daily: (
    <>
      <g transform="rotate(-7 18 18)">
        <path fill="#92bcfb" d="M24.5 12H31Q33 12 33 14V27Q33 31 29 31H22Z" />
        <path
          fill="#ecf6ff"
          d="M5 5H23Q26 5 26 8V27Q26 31 29 31H7Q3 31 3 27V7Q3 5 5 5Z"
        />
        <path strokeWidth="2.5" d="M7.5 10.4H18.5" />
        <rect
          fill="#84b7ff"
          x="7.5"
          y="15"
          width="6.3"
          height="6.1"
          rx="1.1"
          strokeWidth="1.6"
        />
        <path strokeWidth="1.8" d="M17.5 15.6H21.5M17.5 20.5H21.5M7.5 25.5H21.5" />
      </g>
      <path
        fill="#ffce51"
        strokeWidth="1.75"
        d="M27 1.6Q27.5.8 28 1.7L29.8 5.25L33.8 5.9Q34.9 6.1 34.1 7L31.3 9.85L31.95 13.85Q32.1 15 31.05 14.5L27.45 12.6L23.85 14.5Q22.8 15 22.95 13.85L23.6 9.85L20.75 7Q20 6.1 21.1 5.9L25.15 5.25Z"
      />
    </>
  ),
  research: (
    <>
      <g transform="rotate(14 18 19)">
        <path
          fill="#e0f6ff"
          d="M13 9H23V16L31 27Q34 32 28 32H8Q2 32 5 27L13 16Z"
        />
        <path
          fill="#78bcff"
          d="M10 20C16 17 19 24 26 20L31 27Q34 32 28 32H8Q2 32 5 27Z"
        />
        <rect fill="#a7d9ff" x="11" y="7" width="14" height="4" rx="2" />
        <path stroke="#fff" d="M10 27l1.5-2" />
        <circle cx="21" cy="26" r="1.3" fill="#fff" stroke="none" />
      </g>
      <circle cx="26.5" cy="3.6" r="2.2" fill="#86dbbe" strokeWidth="1.65" />
      <circle cx="17.5" cy="2.6" r="1.25" fill="var(--ink)" stroke="none" />
    </>
  ),
  about: (
    <g transform="rotate(-7 18 20)">
      <path
        fill="#fff6e9"
        d="M8 15C4 8 5 2 8.5 2S15 8 15 12Q18 11.5 21 12C22 5 25 1 28 2S31 9 28 15C31 17 33 20 33 24C33 31 26 34 18 34S3 31 3 24Q3 18.5 8 15Z"
      />
      <path stroke="#8fb9da" strokeWidth="2.5" d="M9 6Q9 9 11 12M27 6L25 12" />
      <g fill="#172146" stroke="none">
        <circle cx="11.5" cy="22" r="1.6" />
        <circle cx="24.5" cy="22" r="1.6" />
      </g>
      <path strokeWidth="1.6" d="M17 23h2l-1 1v1m-3 1q2 2 3-1 1 3 3 1" />
    </g>
  ),
};

const titles = {
  projects: ["精选项目", "Selected Projects"],
  "open-source": ["开源贡献", "Open Source Contributions"],
  work: ["工作流实验台", "Agent Lab"],
  blog: ["近期文章", "Recent Articles"],
  research: ["研究兴趣", "Research Interests"],
  daily: ["每日精选", "AI Daily Brief"],
  about: ["关于我", "About Me"],
};

export function HeadingText({ t, zh, en }) {
  return t(
    <span className="heading-text">
      {zh} <span lang="en">{en}</span>
    </span>,
    en,
  );
}

export default function SectionTitle({ section, href, t }) {
  const [zh, en] = titles[section];
  const content = (
    <>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        stroke="#172146"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {drawings[section]}
      </svg>
      <HeadingText t={t} zh={zh} en={en} />
    </>
  );
  return (
    <h2 className="section-title">
      {href ? <a href={href}>{content}</a> : content}
    </h2>
  );
}
