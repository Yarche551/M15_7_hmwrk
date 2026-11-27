export const acceptanceCases = [
  {
    name: 'Похудение, одна тренировка',
    input: {
      age: 27, weight: 70, composition: { mode: 'bodyFat', value: 25 },
      dailyActivity: 'medium', goal: 'loss',
      workouts: [{ type: 'strength', duration: 60, frequency: 3 }],
    },
    expected: { leanMass: 52.5, calories: 1879, protein: 116, fat: 56, carbs: 228, water: 2.4 },
  },
  {
    name: 'Поддержание, известный чистый вес и две тренировки',
    input: {
      age: 34, weight: 82, composition: { mode: 'leanMass', value: 70 },
      dailyActivity: 'low', goal: 'maintain',
      workouts: [
        { type: 'strength', duration: 75, frequency: 3 },
        { type: 'walking', duration: 45, frequency: 5 },
      ],
    },
    expected: { leanMass: 70, calories: 2631, protein: 140, fat: 74, carbs: 352, water: 3.2 },
  },
  {
    name: 'Набор, три тренировки',
    input: {
      age: 31, weight: 75, composition: { mode: 'leanMass', value: 62 },
      dailyActivity: 'medium', goal: 'gain',
      workouts: [
        { type: 'strength', duration: 60, frequency: 4 },
        { type: 'running', duration: 30, frequency: 2 },
        { type: 'yoga', duration: 45, frequency: 1 },
      ],
    },
    expected: { leanMass: 62, calories: 2891, protein: 136, fat: 75, carbs: 418, water: 2.8 },
  },
  {
    name: 'Похудение, высокая повседневная активность',
    input: {
      age: 46, weight: 90, composition: { mode: 'bodyFat', value: 30 },
      dailyActivity: 'high', goal: 'loss',
      workouts: [{ type: 'walking', duration: 60, frequency: 5 }],
    },
    expected: { leanMass: 63, calories: 2310, protein: 139, fat: 72, carbs: 277, water: 3.2 },
  },
  {
    name: 'Поддержание, старшая возрастная группа',
    input: {
      age: 62, weight: 60, composition: { mode: 'bodyFat', value: 22 },
      dailyActivity: 'low', goal: 'maintain',
      workouts: [{ type: 'swimming', duration: 45, frequency: 2 }],
    },
    expected: { leanMass: 46.8, calories: 1614, protein: 94, fat: 54, carbs: 189, water: 2 },
  },
];
