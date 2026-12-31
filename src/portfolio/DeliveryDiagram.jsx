// Adapted from the editable CityActivi illustrations. Labels stay in the DOM.
const icons = {
  schedule: (
    <g
      stroke="#17244a"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="rotate(-7 43 41)">
        <rect x="12" y="15" width="57" height="55" rx="8" fill="#c9dcff" />
        <rect x="12" y="12" width="57" height="54" rx="8" fill="#fff" />
        <path d="M12 28V20Q12 12 20 12H61Q69 12 69 20V28Z" fill="#8bbdee" />
        <path d="M26 7V17 M54 7V17" strokeWidth="6.5" />
        <path d="M26 7V17 M54 7V17" strokeWidth="2.1" stroke="#fff" />
        <path
          d="M23 38h4m8 0h4m8 0h4M23 48h4m8 0h4m-16 9h4"
          strokeWidth="4"
          stroke="#a7bde9"
        />
      </g>
      <circle cx="60" cy="56" r="18.7" fill="#ffcf6e" />
      <circle cx="60" cy="56" r="13.7" fill="#fffdf4" strokeWidth="1.6" />
      <path d="M60 47v9l6 3" />
      <path d="M74 18l3-6m2 12 6-3M6 48l-4-2" stroke="#263454" />
    </g>
  ),
  city: (
    <g
      stroke="#192646"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="rotate(-5 23 22)">
        <rect x="4" y="6" width="36" height="33" rx="5" fill="#f8fbff" />
        <path d="M4 17v-6q0-5 5-5h26q5 0 5 5v6Z" fill="#ffd16b" />
        <path
          d="M13 3v7m17-7v7M11 33v-6h5v6M16 33V22h6v11M22 33v-7h6v7M28 33v-9h5v9M9 33h26"
          fill="#c0dafa"
        />
      </g>
    </g>
  ),
  feishu: (
    <g
      stroke="#182851"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M3 18 41 4 30 40l-11-12-5 6-1-10Z" fill="#83caff" />
      <path d="M13 24 41 4 19 28l-5 6Z" fill="#e9f6ff" />
      <path d="M19 28 41 4 30 40Z" fill="#8cbce8" />
      <path d="m4 29 4-2m-4 9 5-3" stroke="#263454" strokeWidth="2.3" />
    </g>
  ),
  wechat: (
    <g
      stroke="#172747"
      strokeWidth="1.95"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        d="M2 18C2 10 9 4 18 4S34 10 34 18 26 32 18 32q-3 0-6-1l-6 3 1-6Q2 24 2 18Z"
        fill="#82dd93"
      />
      <path
        d="M16 27c0-6 6-11 13-11s13 5 13 11q0 5-4 8l1 5-6-2q-2 .5-4 .5C22 38.5 16 34 16 27Z"
        fill="#f5fffb"
      />
      <path d="M12 15h.1M22 15h.1M25 26h.1M33 26h.1" strokeWidth="3.4" />
    </g>
  ),
  yiyi: (
    <g
      stroke="#16234b"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M22 12V5" />
      <circle cx="22" cy="5" r="3.1" fill="#ffd167" />
      <rect x="1" y="20" width="42" height="12" rx="4" fill="#9cdfff" />
      <rect x="5" y="11" width="34" height="28" rx="10" fill="#85bfe9" />
      <rect x="9.5" y="17" width="25" height="16.5" rx="6.5" fill="#182744" />
      <path d="M14 25h5m6 0h5" stroke="#98ffff" strokeWidth="2.8" />
    </g>
  ),
};

function Branch({ index, narrow }) {
  const y = 40 + index * 80;
  const path = narrow
    ? `M8 0 V${y - 20} Q8 ${y} 28 ${y} H48`
    : `M0 160 C70 160 69 ${y} 156 ${y}`;
  const width = narrow ? 48 : 156;
  return (
    <svg
      className={narrow ? "delivery-route narrow" : "delivery-route wide"}
      aria-hidden="true"
      viewBox={`0 0 ${width} 320`}
      preserveAspectRatio="none"
    >
      <path d={path} vectorEffect="non-scaling-stroke" />
      {index === 0 && (
        <circle cx={narrow ? 8 : 0} cy={narrow ? 0 : 160} r="6" />
      )}
      <circle cx={width} cy={y} r="5.5" />
      <circle className="pulse" r="4.5">
        <animateMotion
          dur="4.8s"
          repeatCount="indefinite"
          begin={-index * 1.2 + "s"}
          path={path}
        />
      </circle>
    </svg>
  );
}

export function DeliveryDiagram({ t }) {
  const channels = [
    [
      "city",
      "CityActivi",
      t("大湾区技术活动日历", "Greater Bay Area calendar"),
    ],
    ["feishu", t("飞书", "Feishu"), t("每日活动摘要", "Daily event digest")],
    ["wechat", t("微信", "WeChat"), t("Server酱推送", "Via ServerChan")],
    ["yiyi", t("一一", "Yiyi"), t("我的 ChatGPT Bot", "My ChatGPT bot")],
  ];
  return (
    <div className="delivery-diagram">
      <div className="delivery-source">
        <svg aria-hidden="true" viewBox="0 0 88 78">
          {icons.schedule}
        </svg>
        <div>
          <strong>ChatGPT Schedule</strong>
          <small>
            {t(
              "每天整理未来两周的技术活动",
              "Daily review of the next two weeks",
            )}
          </small>
        </div>
      </div>
      {channels.map(([id, label, note], index) => (
        <div className="delivery-branch" key={id}>
          <Branch index={index} />
          <Branch index={index} narrow />
          <div className="delivery-target">
            <svg aria-hidden="true" viewBox="0 0 44 44">
              {icons[id]}
            </svg>
            <div>
              <strong>{label}</strong>
              <small>{note}</small>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
