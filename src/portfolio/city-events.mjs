// The calendar and its import batches both use UTC+8, including date-only events.
const day = 86400000;
export function bayDate(value) {
  return new Date(Date.parse(value) + 8 * 3600000).toISOString().slice(0, 10);
}

function monday(stamp) {
  const date = new Date(bayDate(stamp));
  return date.getTime() - ((date.getUTCDay() + 6) % 7) * day;
}

export function validCalendar(data) {
  return (
    Number.isFinite(Date.parse(data?.updatedAt)) &&
    Array.isArray(data.events) &&
    data.events.every(
      (event) =>
        typeof event?.title === "string" &&
        event.title.trim() &&
        typeof event.city === "string" &&
        event.city.trim() &&
        /^https?:\/\//i.test(event.sourceUrl) &&
        URL.canParse(event.sourceUrl) &&
        Number.isFinite(Date.parse(event.startAt)) &&
        Number.isFinite(Date.parse(event.publishedAt)),
    )
  );
}

// The site's HTTPS feed omits CityActivi's published_at. Only match the
// same occurrence. Rechecking a source or refreshing a feed is not an import.
export function matchPublicEvents(feed, archive) {
  const events = [];
  for (const { title, city, sourceUrl, startAt, publishedAt } of feed.events) {
    const collected =
      publishedAt ??
      archive.events.find(
        (event) =>
          event.sourceUrl === sourceUrl &&
          Date.parse(event.startAt) === Date.parse(startAt),
      )?.publishedAt;
    if (collected)
      events.push({ title, city, sourceUrl, startAt, publishedAt: collected });
  }
  return { updatedAt: feed.updatedAt, events };
}

export function weeklyEvents(events, now) {
  const start = monday(now);
  const unique = new Map();
  for (const event of events) {
    if (
      monday(event.publishedAt) !== start ||
      Date.parse(event.publishedAt) > Date.parse(now)
    )
      continue;
    const previous = unique.get(event.sourceUrl);
    if (
      !previous ||
      Date.parse(previous.publishedAt) < Date.parse(event.publishedAt)
    )
      unique.set(event.sourceUrl, event);
  }
  // Take the latest imports, then show those three in calendar order.
  return [...unique.values()]
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, 3)
    .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
}
