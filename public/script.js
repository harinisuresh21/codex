const STORAGE_KEY = "habitTracker";

const todayDate = document.getElementById("todayDate");
const todaySummary = document.getElementById("todaySummary");
const habitList = document.getElementById("habitList");
const habitForm = document.getElementById("habitForm");
const habitNameInput = document.getElementById("habitName");
const habitColorInput = document.getElementById("habitColor");
const completedCount = document.getElementById("completedCount");
const totalCount = document.getElementById("totalCount");
const longestStreak = document.getElementById("longestStreak");
const weeklyProgress = document.getElementById("weeklyProgress");
const focusScore = document.getElementById("focusScore");

const formatDate = (date) => date.toISOString().split("T")[0];

const state = loadState();

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  return {
    habits: [
      { id: crypto.randomUUID(), name: "Morning stretch", color: "#6c63ff" },
      { id: crypto.randomUUID(), name: "Drink water", color: "#00b894" },
      { id: crypto.randomUUID(), name: "Read 20 pages", color: "#ff8c42" },
    ],
    completions: {},
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getCompletion(dateKey, habitId) {
  return Boolean(state.completions[dateKey]?.[habitId]);
}

function setCompletion(dateKey, habitId, value) {
  if (!state.completions[dateKey]) {
    state.completions[dateKey] = {};
  }
  state.completions[dateKey][habitId] = value;
  saveState();
}

function removeHabit(habitId) {
  state.habits = state.habits.filter((habit) => habit.id !== habitId);
  Object.keys(state.completions).forEach((dateKey) => {
    if (state.completions[dateKey][habitId]) {
      delete state.completions[dateKey][habitId];
    }
  });
  saveState();
  render();
}

function calculateStreak(habitId) {
  let streak = 0;
  const date = new Date();
  for (let i = 0; i < 365; i += 1) {
    const dateKey = formatDate(date);
    if (getCompletion(dateKey, habitId)) {
      streak += 1;
    } else {
      break;
    }
    date.setDate(date.getDate() - 1);
  }
  return streak;
}

function getLongestStreak() {
  if (!state.habits.length) {
    return 0;
  }
  return Math.max(...state.habits.map((habit) => calculateStreak(habit.id)));
}

function renderHabits() {
  const todayKey = formatDate(new Date());
  habitList.innerHTML = "";

  state.habits.forEach((habit) => {
    const isCompleted = getCompletion(todayKey, habit.id);
    const card = document.createElement("div");
    card.className = `habit-card ${isCompleted ? "completed" : ""}`;

    const info = document.createElement("div");
    info.className = "habit-info";

    const tag = document.createElement("span");
    tag.className = "habit-tag";
    tag.style.background = habit.color;

    const meta = document.createElement("div");
    meta.className = "habit-meta";

    const title = document.createElement("strong");
    title.textContent = habit.name;

    const streak = document.createElement("span");
    streak.textContent = `${calculateStreak(habit.id)} day streak`;

    meta.append(title, streak);
    info.append(tag, meta);

    const actions = document.createElement("div");
    actions.className = "habit-actions";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = isCompleted;
    checkbox.addEventListener("change", () => {
      setCompletion(todayKey, habit.id, checkbox.checked);
      render();
    });

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => removeHabit(habit.id));

    actions.append(checkbox, removeBtn);
    card.append(info, actions);
    habitList.append(card);
  });
}

function renderStats() {
  const todayKey = formatDate(new Date());
  const completedToday = state.habits.filter((habit) => getCompletion(todayKey, habit.id)).length;
  completedCount.textContent = completedToday;
  totalCount.textContent = state.habits.length;
  longestStreak.textContent = `${getLongestStreak()} days`;
  focusScore.textContent = state.habits.length
    ? `${Math.round((completedToday / state.habits.length) * 100)}%`
    : "0%";
  todaySummary.textContent =
    state.habits.length === 0
      ? "Add a habit to start tracking today."
      : `${completedToday} of ${state.habits.length} habits completed today.`;
}

function renderWeeklyProgress() {
  weeklyProgress.innerHTML = "";
  const today = new Date();
  const days = [...Array(7)].map((_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return date;
  });

  days.forEach((date) => {
    const dateKey = formatDate(date);
    const completed = state.habits.filter((habit) => getCompletion(dateKey, habit.id)).length;
    const ratio = state.habits.length ? Math.round((completed / state.habits.length) * 100) : 0;
    const card = document.createElement("div");
    card.className = `day-card ${formatDate(today) === dateKey ? "active" : ""}`;
    const label = document.createElement("span");
    label.textContent = date.toLocaleDateString(undefined, { weekday: "short" });
    const percentage = document.createElement("strong");
    percentage.textContent = `${ratio}%`;
    const caption = document.createElement("span");
    caption.textContent = `${completed}/${state.habits.length || 0}`;
    card.append(label, percentage, caption);
    weeklyProgress.append(card);
  });
}

function render() {
  todayDate.textContent = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  renderHabits();
  renderStats();
  renderWeeklyProgress();
}

habitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = habitNameInput.value.trim();
  if (!name) {
    return;
  }
  state.habits.push({
    id: crypto.randomUUID(),
    name,
    color: habitColorInput.value,
  });
  habitNameInput.value = "";
  habitColorInput.value = "#6c63ff";
  saveState();
  render();
});

render();
