function twoDigits(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

// Today in the user's own time zone, as yyyy-mm-dd for a date input.
export function getToday(): string {
  const now = new Date();
  const month = twoDigits(now.getMonth() + 1); // months start at 0
  return `${now.getFullYear()}-${month}-${twoDigits(now.getDate())}`;
}
