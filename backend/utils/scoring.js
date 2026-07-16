/**
 * Core typing-test scoring logic.
 * Everything is computed SERVER-SIDE from the original passage + what the
 * student typed, so a tampered client can't inflate WPM/accuracy.
 */

function splitWords(str) {
  return str.trim().length ? str.trim().split(/\s+/) : [];
}

/**
 * @param {string} originalText - the passage the student was given
 * @param {string} typedText - what the student actually typed
 * @param {number} timeTakenSeconds - actual time used (<= competition duration)
 * @param {number} totalKeystrokes - includes corrections, from client telemetry
 * @param {number} backspaceCount - from client telemetry
 */
function scoreAttempt({ originalText, typedText, timeTakenSeconds, totalKeystrokes = 0, backspaceCount = 0 }) {
  const minutes = Math.max(timeTakenSeconds / 60, 1 / 60); // avoid divide by zero

  const originalWords = splitWords(originalText);
  const typedWords = splitWords(typedText);

  let correctWords = 0;
  let incorrectWords = 0;
  let correctChars = 0;
  let wrongChars = 0;

  const compareLength = Math.max(originalWords.length, typedWords.length);
  for (let i = 0; i < compareLength; i++) {
    const orig = originalWords[i];
    const typed = typedWords[i];

    if (typed === undefined) continue; // word not reached, not penalized
    if (orig !== undefined && typed === orig) {
      correctWords += 1;
    } else {
      incorrectWords += 1;
    }

    // char-level diff for this word pair (best-effort, for char stats only)
    if (orig) {
      const len = Math.max(orig.length, typed.length);
      for (let c = 0; c < len; c++) {
        if (orig[c] !== undefined && orig[c] === typed[c]) correctChars += 1;
        else wrongChars += 1;
      }
    } else {
      wrongChars += typed.length; // extra words beyond passage
    }
  }

  const totalTypedChars = correctChars + wrongChars;
  const totalWordsTyped = correctWords + incorrectWords;

  // Gross WPM: all words typed / minutes (standard: 5 chars = 1 word, but we use word tokens directly)
  const grossWpm = Math.round(totalWordsTyped / minutes);

  // Net WPM: correct words only, penalized for errors (industry-standard approximation)
  const netWpm = Math.max(Math.round(correctWords / minutes), 0);

  const accuracy = totalTypedChars > 0 ? Math.round((correctChars / totalTypedChars) * 100) : 0;

  const errorRate = totalWordsTyped > 0 ? Math.round((incorrectWords / totalWordsTyped) * 100) : 0;

  const completionPercent = originalWords.length > 0
    ? Math.min(Math.round((totalWordsTyped / originalWords.length) * 100), 100)
    : 0;

  // Composite ranking score: weights net WPM highest, then accuracy, penalizes errors.
  // Tunable — schools may want to weight accuracy more heavily for younger classes.
  const score = Math.round(netWpm * 2 + accuracy * 1 - errorRate * 0.5);

  return {
    grossWpm,
    netWpm,
    accuracy,
    correctChars,
    wrongChars,
    correctWords,
    incorrectWords,
    errorRate,
    completionPercent,
    score,
    totalKeystrokes,
    backspaceCount,
  };
}

/**
 * Ranks an array of Result documents (already scored) according to the
 * competition tie-break rules: highest net WPM > highest accuracy >
 * lowest errors > earliest completion (timeTakenSeconds).
 */
function rankResults(results) {
  return [...results].sort((a, b) => {
    if (b.netWpm !== a.netWpm) return b.netWpm - a.netWpm;
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    if (a.errorRate !== b.errorRate) return a.errorRate - b.errorRate;
    return a.timeTakenSeconds - b.timeTakenSeconds;
  });
}

module.exports = { scoreAttempt, rankResults };
