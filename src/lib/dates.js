// Local-date helpers (Abu Dhabi is UTC+4, so UTC dates would be wrong after midnight)
export const ymd = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
export const todayStr = () => ymd(new Date())
