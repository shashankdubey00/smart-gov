// helper utilities for date calculations
export const daysBetween = (olderDate, newerDate = new Date()) => {
  const oneDayMs = 24 * 60 * 60 * 1000;
  const diffMs = new Date(newerDate).getTime() - new Date(olderDate).getTime();
  return Math.floor(diffMs / oneDayMs);
};
