export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export const CORE_VALUES = [
  "Adventure",
  "Authenticity",
  "Balance",
  "Compassion",
  "Connection",
  "Courage",
  "Creativity",
  "Curiosity",
  "Discipline",
  "Freedom",
  "Gratitude",
  "Growth",
  "Joy",
  "Learning",
  "Love",
  "Patience",
  "Peace",
  "Purpose",
  "Resilience",
  "Simplicity"
];

export const MOCK_USER_ID = 1;

export function getMonthName(monthIndex: number): string {
  // 1-indexed to match standard dates
  return MONTHS[monthIndex - 1] || "Unknown";
}
