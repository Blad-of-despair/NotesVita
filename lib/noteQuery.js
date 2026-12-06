export function utcPeriodRange(period, now = new Date()) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  switch (period) {
    case "today":
      return { start, end: new Date(start.getTime() + 24 * 60 * 60 * 1000) };
    case "week": {
      const daysSinceMonday = (start.getUTCDay() + 6) % 7;
      const weekStart = new Date(start.getTime() - daysSinceMonday * 24 * 60 * 60 * 1000);
      return { start: weekStart, end: new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000) };
    }
    case "month": {
      const monthStart = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
      const nextMonth = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
      return { start: monthStart, end: nextMonth };
    }
    default:
      throw new Error(`Unknown period: ${period}`);
  }
}

export function buildNoteQuery(userId, filters, now = new Date()) {
  const query = { userId, archived: false };
  if ("archived" in filters) query.archived = filters.archived;
  if ("folderId" in filters) query.folderId = filters.folderId === "unfiled" ? null : filters.folderId;
  if (filters.period) {
    const range = utcPeriodRange(filters.period, now);
    query.updatedAt = { $gte: range.start, $lt: range.end };
  }
  return query;
}
