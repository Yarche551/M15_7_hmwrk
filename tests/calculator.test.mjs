import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateNutrition } from '../src/calculator.ts';
import { validateInput } from '../src/validation.ts';
import { acceptanceCases } from './acceptance-cases.mjs';

for (const { name, input, expected } of acceptanceCases) {
  test(name, () => {
    const result = calculateNutrition(input);
    assert.ok(result);
    const { leanMass, calories, protein, fat, carbs, water } = result;
    assert.deepEqual({
      leanMass: Number(leanMass.toFixed(1)),
      calories: Math.round(calories),
      protein: Math.round(protein),
      fat: Math.round(fat),
      carbs: Math.round(carbs),
      water: Number(water.toFixed(1)),
    }, expected);
  });
}

test('Промежуточные результаты сохраняют дробную часть', () => {
  const result = calculateNutrition(acceptanceCases[0].input);
  assert.ok(result);
  assert.ok(Math.abs(result.calories - 1878.84) < 1e-9);
  assert.ok(Math.abs(result.carbs - 228.21) < 1e-9);
});

const validRaw = {
  age: '27',
  weight: '70,5',
  compositionMode: 'bodyFat',
  compositionValue: '25',
  goal: 'loss',
  dailyActivity: 'medium',
  workouts: [{ type: 'strength', duration: '60', frequency: '3' }],
};

test('Число с запятой принимается, одинаковые тренировки допустимы', () => {
  const validation = validateInput({ ...validRaw, workouts: [...validRaw.workouts, ...validRaw.workouts] });
  assert.equal(validation.valid, true);
  assert.equal(validation.input.weight, 70.5);
  assert.equal(validation.input.workouts.length, 2);
});

test('Пустые, нечисловые и выходящие за диапазон значения отклоняются', () => {
  const validation = validateInput({
    ...validRaw,
    age: '0',
    weight: 'Infinity',
    compositionValue: '',
    goal: '',
    dailyActivity: 'toString',
    workouts: [{ type: '', duration: '-60', frequency: '0' }],
  });
  assert.equal(validation.valid, false);
  assert.deepEqual(Object.keys(validation.errors).sort(), [
    'age', 'bodyFat', 'dailyActivity', 'goal', 'weight',
    'workout-0-duration', 'workout-0-frequency', 'workout-0-type',
  ]);
});

test('Введённый чистый вес больше общего отклоняется', () => {
  const validation = validateInput({ ...validRaw, compositionMode: 'leanMass', compositionValue: '71' });
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.leanMass);
});

test('Вычисленный чистый вес может быть меньше ограничения ручного ввода', () => {
  const validation = validateInput({ ...validRaw, weight: '40', compositionValue: '60' });
  assert.equal(validation.valid, true);
  assert.equal(calculateNutrition(validation.input).leanMass, 16);
});

test('Результат без энергии на углеводы скрывается', () => {
  const validation = validateInput({
    ...validRaw,
    age: '70',
    weight: '200',
    compositionMode: 'leanMass',
    compositionValue: '25',
    dailyActivity: 'low',
    workouts: [{ type: 'yoga', duration: '10', frequency: '1' }],
  });
  assert.equal(validation.valid, true);
  assert.equal(calculateNutrition(validation.input), null);
});
