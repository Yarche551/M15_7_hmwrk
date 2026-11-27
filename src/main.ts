import './styles.css';
import { calculateNutrition } from './calculator.ts';
import { DAILY_ACTIVITY, GOALS, LIMITS, MAX_WORKOUTS, WORKOUT_TYPES } from './methodology.ts';
import { validateInput } from './validation.ts';

const form = document.querySelector<HTMLFormElement>('#nutrition-form')!;
const workouts = document.querySelector<HTMLDivElement>('#workouts')!;
const addWorkoutButton = document.querySelector<HTMLButtonElement>('#add-workout')!;
const results = document.querySelector<HTMLElement>('#results')!;
const calculationError = document.querySelector<HTMLParagraphElement>('#calculation-error')!;

const wholeNumber = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0, useGrouping: false });
const decimal = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function renderChoices(
  containerId: string,
  name: string,
  options: Readonly<Record<string, { label: string; detail?: string }>>,
) {
  const container = document.getElementById(containerId)!;
  container.innerHTML = Object.entries(options).map(([value, { label, detail }]) => `
    <label class="choice">
      <input type="radio" name="${name}" value="${value}" required aria-describedby="${name}-error" />
      <span>${label}${detail ? `<small>${detail}</small>` : ''}</span>
    </label>`).join('');
}

function renderWorkout() {
  const index = workouts.children.length;
  const row = document.createElement('fieldset');
  row.className = 'workout-row';
  const prefix = `workout-${index}`;
  const activityOptions = Object.entries(WORKOUT_TYPES).map(([key, { label }]) =>
    `<option value="${key}">${label}</option>`).join('');
  const numberFields = [
    { key: 'duration', label: 'Минут за тренировку', range: LIMITS.duration, placeholder: '60' },
    { key: 'frequency', label: 'Раз в неделю', range: LIMITS.frequency, placeholder: '3' },
  ];

  row.innerHTML = `
    <legend>Активность <span data-workout-number>${index + 1}</span></legend>
    <div class="workout-fields">
      <div class="field">
        <label for="${prefix}-type">Тип активности</label>
        <select id="${prefix}-type" data-field="type" required aria-describedby="${prefix}-type-error">
          <option value="">Выберите тип</option>
          ${activityOptions}
        </select>
        <span class="field-error" id="${prefix}-type-error" hidden></span>
      </div>
      ${numberFields.map(({ key, label, range, placeholder }) => `
        <div class="field">
          <label for="${prefix}-${key}">${label}</label>
          <input id="${prefix}-${key}" data-field="${key}" inputmode="numeric" placeholder="${placeholder}"
            required aria-describedby="${prefix}-${key}-hint ${prefix}-${key}-error" />
          <small id="${prefix}-${key}-hint">От ${range[0]} до ${range[1]}</small>
          <span class="field-error" id="${prefix}-${key}-error" hidden></span>
        </div>`).join('')}
    </div>
    ${index > 0 ? `<button class="remove-workout" type="button" aria-label="Удалить активность ${index + 1}">Удалить</button>` : ''}
  `;
  workouts.append(row);
  return row;
}

function reindexWorkouts() {
  Array.from(workouts.children).forEach((row, index) => {
    row.querySelector('[data-workout-number]')!.textContent = String(index + 1);
    row.querySelector('.remove-workout')?.setAttribute('aria-label', `Удалить активность ${index + 1}`);
    for (const element of row.querySelectorAll('[id], [for], [aria-describedby]')) {
      for (const attribute of ['id', 'for', 'aria-describedby']) {
        const value = element.getAttribute(attribute);
        if (value) {
          element.setAttribute(attribute, value.replace(/workout-\d+/g, `workout-${index}`));
        }
      }
    }
  });
}

function setFieldError(key: string, message = '') {
  const error = document.getElementById(`${key}-error`);
  if (!error) return;
  error.textContent = message;
  error.hidden = !message;
  for (const control of form.querySelectorAll(`[aria-describedby~="${error.id}"]`)) {
    if (message) {
      control.setAttribute('aria-invalid', 'true');
    } else {
      control.removeAttribute('aria-invalid');
    }
  }
}

function clearFieldErrors(scope: ParentNode = form) {
  for (const error of scope.querySelectorAll('.field-error[id]:not([hidden])')) {
    setFieldError(error.id.replace(/-error$/, ''));
  }
}

function invalidateResult() {
  results.hidden = true;
  calculationError.hidden = true;
  calculationError.textContent = '';
}

function updateComposition() {
  const data = new FormData(form);
  for (const mode of ['bodyFat', 'leanMass']) {
    const input = document.querySelector<HTMLInputElement>(`#${mode}`)!;
    const active = data.get('compositionMode') === mode;
    input.disabled = !active;
    document.getElementById(`${mode}-field`)!.hidden = !active;
    if (!active) setFieldError(mode);
  }
}

function showResult(result: NonNullable<ReturnType<typeof calculateNutrition>>) {
  const kcal = (value: number) => `${wholeNumber.format(value)} ккал/день`;
  const adjustment = Math.round((result.goalMultiplier - 1) * 100);
  const values = {
    calories: wholeNumber.format(result.calories),
    protein: wholeNumber.format(result.protein),
    fat: wholeNumber.format(result.fat),
    carbs: wholeNumber.format(result.carbs),
    water: decimal.format(result.water),
    leanMass: `${decimal.format(result.leanMass)} кг`,
    bmr: kcal(result.bmr),
    adjustedBmr: kcal(result.adjustedBmr),
    baseCalories: kcal(result.baseCalories),
    dailyWorkoutCalories: kcal(result.dailyWorkoutCalories),
    tdee: kcal(result.tdee),
    goal: `${result.goal} (${adjustment > 0 ? '+' : ''}${adjustment}%)`,
  };
  for (const [key, value] of Object.entries(values)) {
    results.querySelector(`[data-result="${key}"]`)!.textContent = value;
  }
  results.hidden = false;
  results.focus({ preventScroll: true });
  results.scrollIntoView({ block: 'start' });
}

renderChoices('goal-options', 'goal', GOALS);
renderChoices('daily-activity-options', 'dailyActivity', DAILY_ACTIVITY);
renderWorkout();
updateComposition();

addWorkoutButton.addEventListener('click', () => {
  if (workouts.children.length >= MAX_WORKOUTS) return;
  const row = renderWorkout();
  addWorkoutButton.disabled = workouts.children.length >= MAX_WORKOUTS;
  setFieldError('workouts');
  invalidateResult();
  row.querySelector('select')!.focus();
});

workouts.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest('.remove-workout');
  if (!button) return;
  const row = button.closest('.workout-row')!;
  clearFieldErrors(workouts);
  row.remove();
  reindexWorkouts();
  setFieldError('workouts');
  addWorkoutButton.disabled = false;
  invalidateResult();
  addWorkoutButton.focus();
});

form.addEventListener('input', (event) => {
  const field = event.target;
  if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement)) return;
  invalidateResult();

  if (field.name === 'compositionMode') {
    updateComposition();
    return;
  }

  setFieldError(field.id || field.name);
  if (field.id === 'weight') setFieldError('leanMass');
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearFieldErrors();
  invalidateResult();

  const data = new FormData(form);
  const get = (name: string) => String(data.get(name) ?? '');
  const mode = get('compositionMode') === 'leanMass' ? 'leanMass' : 'bodyFat';
  const validation = validateInput({
    age: get('age'),
    weight: get('weight'),
    compositionMode: mode,
    compositionValue: get(mode),
    goal: get('goal'),
    dailyActivity: get('dailyActivity'),
    workouts: Array.from(workouts.children, (row) => {
      const value = (key: string) => row.querySelector<HTMLInputElement | HTMLSelectElement>(
        `[data-field="${key}"]`,
      )!.value;
      return { type: value('type'), duration: value('duration'), frequency: value('frequency') };
    }),
  });

  if (!validation.valid) {
    for (const [key, message] of Object.entries(validation.errors)) setFieldError(key, message);
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    return;
  }

  const result = calculateNutrition(validation.input);
  if (!result) {
    calculationError.textContent =
      'При указанных параметрах не удалось получить корректное распределение КБЖУ. Проверьте введённые данные.';
    calculationError.hidden = false;
    calculationError.tabIndex = -1;
    calculationError.focus();
    return;
  }

  showResult(result);
});
