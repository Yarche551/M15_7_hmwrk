export const GOALS = {
  loss: { label: 'Похудение', energy: 0.85, protein: 2.2, fat: 0.8 },
  maintain: { label: 'Поддержание веса', energy: 1, protein: 2, fat: 0.9 },
  gain: { label: 'Набор мышечной массы', energy: 1.1, protein: 2.2, fat: 1 },
} as const;

export const DAILY_ACTIVITY = {
  low: { label: 'Низкая', detail: 'Сидячая работа, мало ходьбы', coefficient: 1.2 },
  medium: { label: 'Средняя', detail: 'Регулярная ходьба и бытовые дела', coefficient: 1.35 },
  high: { label: 'Высокая', detail: 'Много движения или физическая работа', coefficient: 1.5 },
} as const;

export const WORKOUT_TYPES = {
  walking: { label: 'Ходьба', coefficient: 3.5 },
  strength: { label: 'Силовая тренировка', coefficient: 6 },
  yoga: { label: 'Йога / растяжка', coefficient: 3 },
  running: { label: 'Бег', coefficient: 8 },
  cycling: { label: 'Велосипед', coefficient: 7 },
  swimming: { label: 'Плавание', coefficient: 7 },
  cardio: { label: 'Кардио / фитнес', coefficient: 6.5 },
} as const;

export const AGE_COEFFICIENTS = [
  { upTo: 29, coefficient: 1 },
  { upTo: 39, coefficient: 0.98 },
  { upTo: 49, coefficient: 0.96 },
  { upTo: 59, coefficient: 0.94 },
  { upTo: 70, coefficient: 0.92 },
] as const;

export const LIMITS = {
  age: [18, 70],
  weight: [40, 200],
  bodyFat: [5, 60],
  leanMass: [25, 150],
  duration: [10, 300],
  frequency: [1, 7],
} as const;

export const MAX_WORKOUTS = 3;
