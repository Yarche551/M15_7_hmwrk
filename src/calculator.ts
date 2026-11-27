import { AGE_COEFFICIENTS, DAILY_ACTIVITY, GOALS, WORKOUT_TYPES } from './methodology.ts';

type BodyComposition =
  | { mode: 'bodyFat'; value: number }
  | { mode: 'leanMass'; value: number };

type Workout = {
  type: keyof typeof WORKOUT_TYPES;
  duration: number;
  frequency: number;
};

export type CalculatorInput = {
  age: number;
  weight: number;
  composition: BodyComposition;
  goal: keyof typeof GOALS;
  dailyActivity: keyof typeof DAILY_ACTIVITY;
  workouts: Workout[];
};

const DAYS_PER_WEEK = 7;
const MINUTES_PER_HOUR = 60;
const KCAL_PER_GRAM = { protein: 4, fat: 9, carbs: 4 };
const ML_PER_KG = 30;
const ML_PER_TRAINING_MINUTE = 12;
const ML_PER_LITER = 1000;

export function calculateNutrition(input: CalculatorInput) {
  const { age, weight, composition, dailyActivity, workouts } = input;
  const goal = GOALS[input.goal];
  const leanMass = composition.mode === 'leanMass'
    ? composition.value
    : weight * (1 - composition.value / 100);
  const bmr = 370 + 21.6 * leanMass;
  const ageGroup = AGE_COEFFICIENTS.find(group => age <= group.upTo);

  if (!ageGroup) {
    throw new RangeError('Возраст вне диапазона методики.');
  }

  const adjustedBmr = bmr * ageGroup.coefficient;
  const baseCalories = adjustedBmr * DAILY_ACTIVITY[dailyActivity].coefficient;

  let weeklyWorkoutCalories = 0;
  let weeklyTrainingMinutes = 0;
  for (const { type, duration, frequency } of workouts) {
    weeklyWorkoutCalories += WORKOUT_TYPES[type].coefficient * weight
      * duration / MINUTES_PER_HOUR * frequency;
    weeklyTrainingMinutes += duration * frequency;
  }

  const dailyWorkoutCalories = weeklyWorkoutCalories / DAYS_PER_WEEK;
  const tdee = baseCalories + dailyWorkoutCalories;
  const calories = tdee * goal.energy;
  const protein = leanMass * goal.protein;
  const fat = weight * goal.fat;
  const carbCalories = calories - protein * KCAL_PER_GRAM.protein - fat * KCAL_PER_GRAM.fat;

  if (carbCalories <= 0) {
    return null;
  }

  const carbs = carbCalories / KCAL_PER_GRAM.carbs;
  const dailyTrainingMinutes = weeklyTrainingMinutes / DAYS_PER_WEEK;
  const water = (weight * ML_PER_KG + dailyTrainingMinutes * ML_PER_TRAINING_MINUTE) / ML_PER_LITER;

  return {
    calories, protein, fat, carbs, water,
    leanMass, bmr, adjustedBmr, baseCalories, dailyWorkoutCalories, tdee,
    goal: goal.label,
    goalMultiplier: goal.energy,
  };
}
