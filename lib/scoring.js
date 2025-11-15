// Calculate all stats for a participant
export function calculateStats(entries) {
  // Sort entries by day
  const sortedEntries = [...entries].sort((a, b) => a.day - b.day);

  let totalPoints = 0;
  let currentReplyStreak = 0;
  let currentNoReplyStreak = 0;
  let longestReplyStreak = 0;
  let worstNoReplyStreak = 0;
  let totalPenalties = 0;
  let bonuses = 0;

  let tempReplyStreak = 0;
  let tempNoReplyStreak = 0;

  // Process each day's entry
  sortedEntries.forEach((entry) => {
    const status = entry.status;

    // Calculate points
    if (status === "Replied") {
      totalPoints += 2;
    } else if (status === "BestAnswer") {
      totalPoints += 5;
    }

    // Track streaks
    if (status === "Replied" || status === "BestAnswer") {
      // Reply streak continues
      tempReplyStreak++;

      // If there was a no-reply streak, calculate penalty
      if (tempNoReplyStreak > 0) {
        const penalty = calculatePenaltyForStreak(tempNoReplyStreak);
        totalPenalties += penalty;

        if (tempNoReplyStreak > worstNoReplyStreak) {
          worstNoReplyStreak = tempNoReplyStreak;
        }

        tempNoReplyStreak = 0;
      }

      // Check for 7-day bonus
      if (tempReplyStreak % 7 === 0 && tempReplyStreak > 0) {
        bonuses += 10;
      }

      // Track longest reply streak
      if (tempReplyStreak > longestReplyStreak) {
        longestReplyStreak = tempReplyStreak;
      }
    } else if (status === "NoReply") {
      // No-reply streak continues
      tempNoReplyStreak++;
      tempReplyStreak = 0;
    }
  });

  // Handle remaining no-reply streak
  if (tempNoReplyStreak > 0) {
    const penalty = calculatePenaltyForStreak(tempNoReplyStreak);
    totalPenalties += penalty;

    if (tempNoReplyStreak > worstNoReplyStreak) {
      worstNoReplyStreak = tempNoReplyStreak;
    }
  }

  // Current streaks are the last ones
  currentReplyStreak = tempReplyStreak;
  currentNoReplyStreak = tempNoReplyStreak;

  const finalScore = 100 + totalPoints - totalPenalties + bonuses;

  const participationRate =
    sortedEntries.filter((e) => e.status !== "NoReply").length /
    sortedEntries.length;

  return {
    totalPoints,
    currentReplyStreak,
    currentNoReplyStreak,
    longestReplyStreak,
    worstNoReplyStreak,
    totalPenalties,
    bonuses,
    finalScore,
    participationRate: participationRate || 0,
    daysParticipated: sortedEntries.length,
  };
}

// Calculate penalty for a streak of no-replies
// Day 1: -1, Day 2: -2, Day 3: -4, Day 4: -8, etc.
function calculatePenaltyForStreak(streakDays) {
  let penalty = 0;
  let dayPenalty = 1;

  for (let i = 0; i < streakDays; i++) {
    penalty += dayPenalty;
    dayPenalty *= 2;
  }

  return penalty;
}

// Get current cycle day based on start date
export function getCurrentCycleDay(startDate) {
  const start = new Date(startDate);
  const today = new Date();

  // Calculate days difference
  const diffTime = Math.abs(today - start);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  // Calculate which day in the 30-day cycle (1-30)
  const cycleDay = (diffDays % 30) + 1;

  return {
    day: cycleDay,
    startDate: start,
    displayDate: today.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    displayStartDate: start.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    canStartNewCycle: diffDays >= 30,
  };
}

// Check if can start new cycle (30 days passed)
export function canStartNewCycle(startDate) {
  const start = new Date(startDate);
  const today = new Date();
  const diffTime = Math.abs(today - start);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  return diffDays >= 30;
}
