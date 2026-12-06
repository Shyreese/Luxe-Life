export function formatLongDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatIsoDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return year && month && day
    ? formatLongDate(new Date(year, month - 1, day))
    : "";
}

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getStayProgress(moveIn: string, stayEnd: string, today = new Date()) {
  if (!moveIn || !stayEnd) return { totalDays: 0, daysSettled: 0, daysRemaining: 0 };

  const start = startOfDay(new Date(`${moveIn}T00:00:00`)).getTime();
  const end = startOfDay(new Date(`${stayEnd}T00:00:00`)).getTime();
  const now = startOfDay(today).getTime();
  const totalDays = Math.max(Math.round((end - start) / 86_400_000), 0);
  const daysSettled = Math.min(Math.max(Math.round((now - start) / 86_400_000), 0), totalDays);

  return { totalDays, daysSettled, daysRemaining: totalDays - daysSettled };
}

export function pluralDays(count: number) {
  return count === 1 ? "1 day" : `${count} days`;
}
