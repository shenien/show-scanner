// Structured scan logging. Every scan, and every server start, prints one
// JSON line per show plus one summary line, so the results can be read from
// the Render logs (or the GitHub Actions log) without opening the app.
//
//   {"event":"scan_summary","source":"...","lastScanned":"...","showCount":N,"newCount":M}
//   {"event":"show_found","key":"band|date|venue","band":...,"venue":...,"city":...,
//    "state":...,"date":...,"time":...,"link":...,"firstSeen":...,"isNew":true|false}

function showKey(show) {
  return [show.band, show.date ?? "", show.venue ?? ""].join("|").toLowerCase();
}

// Carries each show's firstSeen timestamp over from the previous results,
// and stamps shows that weren't there before with this scan's time.
function markFirstSeen(prevShows, shows, scannedAt) {
  const prevByKey = new Map((prevShows ?? []).map(s => [showKey(s), s]));
  for (const show of shows) {
    const prev = prevByKey.get(showKey(show));
    show.firstSeen = prev?.firstSeen ?? scannedAt;
  }
  return shows;
}

function logScanResults(showsData, source) {
  const shows = showsData?.shows ?? [];
  const lastScanned = showsData?.lastScanned ?? null;
  const newCount = shows.filter(s => s.firstSeen && s.firstSeen === lastScanned).length;
  console.log(
    JSON.stringify({ event: "scan_summary", source, lastScanned, showCount: shows.length, newCount })
  );
  for (const s of shows) {
    console.log(
      JSON.stringify({
        event: "show_found",
        source,
        key: showKey(s),
        band: s.band,
        venue: s.venue,
        city: s.city,
        state: s.state,
        date: s.date,
        time: s.time,
        distanceMiles: s.distanceMiles,
        link: s.sourceUrl ?? s.ticketUrl ?? null,
        firstSeen: s.firstSeen ?? null,
        isNew: Boolean(s.firstSeen && s.firstSeen === lastScanned),
        lastScanned,
      })
    );
  }
}

module.exports = { showKey, markFirstSeen, logScanResults };
