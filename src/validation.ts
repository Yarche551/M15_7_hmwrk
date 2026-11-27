import type { CalculatorInput } from './calculator.ts';
import { DAILY_ACTIVITY, GOALS, LIMITS, MAX_WORKOUTS, WORKOUT_TYPES } from './methodology.ts';

type RawWorkout = { type: string; duration: string; frequency: string };

type RawInput = {
  age: string;
  weight: string;
  compositionMode: 'bodyFat' | 'leanMass';
  compositionValue: string;
  goal: string;
  dailyActivity: string;
  workouts: RawWorkout[];
};

type ValidationResult =
  | { valid: true; input: CalculatorInput }
  | { valid: false; errors: Record<string, string> };

function hasOption<T extends object>(options: T, value: string): value is string & keyof T {
  return Object.hasOwn(options, value);
}

export function validateInput(raw: RawInput): ValidationResult {
  const errors: Record<string, string> = {};

  function checkNumber(
    field: string,
    rawValue: string,
    [min, max]: readonly [number, number],
    whole = false,
  ) {
    const trimmed = rawValue.trim();
    const isNumber = /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(trimmed);
    const value = isNumber ? Number(trimmed.replace(',', '.')) : NaN;
    if (!trimmed) {
      errors[field] = 'Заполните поле.';
    } else if (!Number.isFinite(value) || (whole && !Number.isInteger(value))) {
      errors[field] = whole ? 'Введите целое число.' : 'Введите число.';
    } else if (value < min || value > max) {
      errors[field] = `Введите значение от ${min} до ${max}.`;
    }
    return value;
  }

  const age = checkNumber('age', raw.age, LIMITS.age, true);
  const weight = checkNumber('weight', raw.weight, LIMITS.weight);
  const mode = raw.compositionMode;
  const compositionValue = checkNumber(mode, raw.compositionValue, LIMITS[mode]);
  if (mode === 'leanMass' && !errors.weight && !errors.leanMass && compositionValue > weight) {
    errors.leanMass = 'Чистый вес не может быть больше общего.';
  }

  const { goal, dailyActivity } = raw;
  const validGoal = hasOption(GOALS, goal);
  const validDailyActivity = hasOption(DAILY_ACTIVITY, dailyActivity);
  if (!validGoal) {
    errors.goal = 'Выберите цель.';
  }
  if (!validDailyActivity) {
    errors.dailyActivity = 'Выберите уровень повседневной активности.';
  }
  if (!raw.workouts.length || raw.workouts.length > MAX_WORKOUTS) {
    errors.workouts = 'Укажите от одной до трёх активностей.';
  }

  const workouts: CalculatorInput['workouts'] = [];
  for (const [index, workout] of raw.workouts.entries()) {
    const fieldPrefix = `workout-${index}`;
    const duration = checkNumber(`${fieldPrefix}-duration`, workout.duration, LIMITS.duration, true);
    const frequency = checkNumber(`${fieldPrefix}-frequency`, workout.frequency, LIMITS.frequency, true);
    if (hasOption(WORKOUT_TYPES, workout.type)) {
      workouts.push({ type: workout.type, duration, frequency });
    } else {
      errors[`${fieldPrefix}-type`] = 'Выберите тип активности.';
    }
  }

  if (!validGoal || !validDailyActivity || Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    input: { age, weight, composition: { mode, value: compositionValue }, goal, dailyActivity, workouts },
  };
}
