/**
 * SBTi Scoring Algorithm
 * 31 questions → 15 dimensions → L/M/H compression → template matching
 */

const QUESTION_DIM_MAP = [
  0, 0,   // Q1,Q2 → dim0
  1, 1,   // Q3,Q4 → dim1
  2, 2,   // Q5,Q6 → dim2
  3, 3,   // Q7,Q8 → dim3
  4, 4,   // Q9,Q10 → dim4
  5, 5,   // Q11,Q12 → dim5
  6, 6,   // Q13,Q14 → dim6
  7, 7,   // Q15,Q16 → dim7
  8, 8,   // Q17,Q18 → dim8
  9, 9,   // Q19,Q20 → dim9
  10, 10, // Q21,Q22 → dim10
  11, 11, // Q23,Q24 → dim11
  12, 12, // Q25,Q26 → dim12
  13, 13, // Q27,Q28 → dim13
  14, 14, // Q29,Q30 → dim14
  -1      // Q31 → special
]

const DIMENSION_NAMES = [
  'S1', 'S2', 'S3',
  'E1', 'E2', 'E3',
  'A1', 'A2', 'A3',
  'AC1','AC2','AC3',
  'SO1','SO2','SO3'
]

function optionToScore(optionIndex) {
  return optionIndex + 1
}

function compressScore(raw) {
  if (raw <= 3) return 1
  if (raw === 4) return 2
  return 3
}

function calculateDimensionVector(answers) {
  const dimScores = new Array(15).fill(0)
  const dimCounts = new Array(15).fill(0)

  for (let i = 0; i < 30; i++) {
    const dim = QUESTION_DIM_MAP[i]
    if (dim >= 0) {
      dimScores[dim] += optionToScore(answers[i])
      dimCounts[dim]++
    }
  }

  return dimScores.map((score, idx) => {
    return compressScore(dimScores[idx])
  })
}

function matchPersonality(userVector, personalities) {
  let bestMatch = null
  let bestDiff = Infinity
  let bestExactMatch = -1
  let bestSimilarity = 0

  for (const [key, template] of Object.entries(personalities)) {
    if (key === 'SPECIAL') continue
    const vec = template.vector
    if (!vec || vec.length === 0) continue
    let diff = 0
    let exactMatch = 0

    for (let i = 0; i < 15; i++) {
      diff += Math.abs(userVector[i] - vec[i])
      if (userVector[i] === vec[i]) exactMatch++
    }

    const similarity = exactMatch / 15

    if (diff < bestDiff ||
        (diff === bestDiff && exactMatch > bestExactMatch) ||
        (diff === bestDiff && exactMatch === bestExactMatch && similarity > bestSimilarity)) {
      bestDiff = diff
      bestExactMatch = exactMatch
      bestSimilarity = similarity
      bestMatch = { key, diff, exactMatch, similarity }
    }
  }

  if (bestMatch && bestMatch.similarity < 0.6 && personalities['DEFAULT']) {
    bestMatch = { ...bestMatch, key: 'DEFAULT', isFallback: true }
  }

  return bestMatch
}

function calculateResult(answers, personalities) {
  // Special trigger: Q31 option A → hidden personality
  if (answers[30] === 0 && personalities['SPECIAL']) {
    const personality = personalities['SPECIAL']
    return {
      personalityKey: 'SPECIAL',
      personalityName: personality.name,
      personalityDesc: personality.desc,
      dimensionVector: new Array(15).fill(0),
      diff: 0,
      similarity: 1,
      isSpecial: true
    }
  }

  const vector = calculateDimensionVector(answers)
  const match = matchPersonality(vector, personalities)
  const personality = personalities[match.key]

  return {
    personalityKey: match.key,
    personalityName: personality.name,
    personalityDesc: personality.desc,
    dimensionVector: vector,
    diff: match.diff,
    similarity: match.similarity,
    isFallback: match.isFallback || false
  }
}

module.exports = {
  QUESTION_DIM_MAP,
  DIMENSION_NAMES,
  optionToScore,
  compressScore,
  calculateDimensionVector,
  matchPersonality,
  calculateResult
}
