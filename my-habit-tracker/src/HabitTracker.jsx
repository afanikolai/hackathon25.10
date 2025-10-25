import React, { useState, useEffect } from 'react';

function getLastNDates(n) {
  const dates = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

function moodToColor(value) {
  if (value < 50) {
    const green = Math.floor((value / 50) * 180);
    return `rgb(255,${green},80)`;
  }
  const red = Math.floor(180 - ((value - 50) / 50) * 180);
  return `rgb(${red},255,80)`;
}

function canChangeMood(date) {
  const today = new Date().toISOString().slice(0, 10);
  return date === today;
}

export default function App() {
  const [habits, setHabits] = useState(() => {
    const saved = localStorage.getItem('habits');
    return saved ? JSON.parse(saved) : [];
  });

  const [moodByDate, setMoodByDate] = useState(() => {
    const saved = localStorage.getItem('moodByDate');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('moodByDate', JSON.stringify(moodByDate));
  }, [moodByDate]);

  const today = new Date().toISOString().slice(0, 10);
  const dates = getLastNDates(30);

  const [newHabitName, setNewHabitName] = useState('');

  function addHabit() {
    if (!newHabitName.trim()) return;
    setHabits([...habits, { id: Date.now(), name: newHabitName.trim(), datesDone: [], createdAt: today, isDeleted: false }]);
    setNewHabitName('');
  }

  function deleteHabit(habitId) {
    setHabits(habits.map(habit =>
      habit.id === habitId ? { ...habit, isDeleted: true } : habit
    ));
  }

  function toggleDone(habitId) {
    setHabits(habits.map(habit => {
      if (habit.id !== habitId) return habit;
      const doneToday = habit.datesDone.includes(today);
      const newDatesDone = doneToday
        ? habit.datesDone.filter(date => date !== today)
        : [...habit.datesDone, today];
      return { ...habit, datesDone: newDatesDone };
    }));
  }

  function onMoodChange(e) {
    setMoodByDate({ ...moodByDate, [today]: parseInt(e.target.value) });
  }

  const habitsForDate = date => habits.filter(habit => {
    if (habit.createdAt > date) return false;
    // Показываем удалённые привычки в истории (прошлом и сегодня), скрываем в будущем
    if (habit.isDeleted && date > today) return false;
    return true;
  });

  return (
    <div className="app-container">
      <section className="today-widget">
        <h1>Сегодня: {today}</h1>
        <div className="input-row">
          <input
            type="text"
            placeholder="Добавить новую привычку"
            value={newHabitName}
            onChange={e => setNewHabitName(e.target.value)}
          />
          <button className="primary-btn" onClick={addHabit}>Добавить</button>
        </div>
        <div className="habits-list">
          {habits.filter(h => !h.isDeleted && h.createdAt <= today).map(habit => (
            <div key={habit.id} className="habit-row">
              <button
                className={`habit-toggle ${habit.datesDone.includes(today) ? 'active' : ''}`}
                onClick={() => toggleDone(habit.id)}
              >
                {habit.name}
              </button>
              <button className="delete-btn" title="Удалить привычку" onClick={() => deleteHabit(habit.id)}>×</button>
            </div>
          ))}
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={moodByDate[today] ?? 50}
          onChange={onMoodChange}
          className="mood-slider"
        />
      </section>
      <section className="calendar">
        <h3>Календарь (последние 30 дней)</h3>
        <div className="calendar-grid">
          {dates.map(date => {
            const isPastOrToday = date <= today;
            const dayHabits = habitsForDate(date);
            return (
              <div key={date} className="calendar-cell" title={date}>
                <div className="calendar-cell-date">{date.slice(8)}</div>
                <div className="habit-names-wrapper">
                  {dayHabits.map(habit => {
                    const done = habit.datesDone.includes(date);
                    const missed = isPastOrToday && !done;
                    return (
                      <div
                        key={habit.id}
                        className={`habit-name ${done ? 'done' : missed ? 'missed' : ''}`}
                        title={`${habit.name} ${done ? '(выполнено)' : missed ? '(пропущено)' : ''}`}
                      >
                        {habit.name}
                      </div>
                    );
                  })}
                </div>
                <div
                  className="mood-bar"
                  style={{ backgroundColor: moodByDate[date] !== undefined ? moodToColor(moodByDate[date]) : '#ddd' }}
                />
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
