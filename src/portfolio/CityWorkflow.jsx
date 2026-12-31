import { HeadingText } from "./SectionTitle";
import { Link } from "./Projects";
import { Icon } from "./Icon";
import { WorkflowMedia } from "./Media";
import { account } from "./content";
import { getJSON, useRemote } from "./live";
import {
  bayDate,
  matchPublicEvents,
  validCalendar,
  weeklyEvents,
} from "./city-events.mjs";
import archive from "./city-events.json";
import { DeliveryDiagram } from "./DeliveryDiagram";
import "./city-workflow.css";

const cities = {
  香港: "Hong Kong",
  深圳: "Shenzhen",
  广州: "Guangzhou",
  珠海: "Zhuhai",
  澳门: "Macao",
};
const dateOf = (data) => Date.parse(data.updatedAt);

async function loadCalendar(signal) {
  const feed = await getJSON(
    "https://helloleila.github.io/helloLeila/feeds/v1/events.json",
    signal,
  );
  return matchPublicEvents(feed, archive);
}

function WeeklyEvents({ t, href }) {
  const { data, status } = useRemote(
    "leila.city.v1",
    archive,
    loadCalendar,
    validCalendar,
    dateOf,
  );
  const events = weeklyEvents(data.events, new Date().toISOString());
  return (
    <div className="city-week">
      <div className="city-heading">
        <h4>{t("本周收录", "Added this week")}</h4>
        <Link href={href}>{t("全部活动", "All events")}</Link>
      </div>
      {events.length ? (
        <ul>
          {events.map(({ title, sourceUrl, startAt, city, publishedAt }) => {
            const date = bayDate(startAt);
            const added = bayDate(publishedAt);
            return (
              <li key={sourceUrl}>
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  title={title + " · " + t("收录于 ", "Added ") + added}
                >
                  <span>
                    <small>
                      <time dateTime={date} aria-label={date}>
                        {date.slice(5).replace("-", ".")}
                      </time>
                      {t(city, cities[city])}
                    </small>
                    <strong>{title}</strong>
                  </span>
                  <Icon name="external" />
                </a>
              </li>
            );
          })}
        </ul>
      ) : (
        <p>
          {t("本周暂无可核实的收录记录。", "No verified additions this week.")}
        </p>
      )}
      {status === "saved" && (
        <small className="city-archive">
          {t("存档于 ", "Archived ")}
          <time dateTime={data.updatedAt}>{bayDate(data.updatedAt)}</time>
        </small>
      )}
    </div>
  );
}

export function CityWorkflow({ flow, t }) {
  return (
    <>
      <div className="city-heading">
        <h3>
          <HeadingText t={t} zh={flow.headline[0]} en={flow.headline[1]} />
        </h3>
        <div className="flow-links">
          <Link href={flow.link}>{t(...flow.label)}</Link>
          <Link href={account + flow.calendarRepo}>GitHub</Link>
        </div>
      </div>
      <p>{t(...flow.summary)}</p>
      <div className="city-calendar">
        <WorkflowMedia id={flow.id} t={t} />
        <WeeklyEvents t={t} href={flow.link} />
      </div>
      <div className="city-delivery">
        <div>
          <h4>
            <HeadingText t={t} zh={flow.delivery[0]} en={flow.delivery[1]} />
          </h4>
          <p>{t(...flow.description)}</p>
        </div>
        <DeliveryDiagram t={t} />
      </div>
    </>
  );
}
