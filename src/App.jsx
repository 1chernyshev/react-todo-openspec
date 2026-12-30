import { useRef, useState } from 'react'
import { entry, useTaskList } from './useTaskList'
import { icon } from './icons'
import './App.css'

const categories = { Personal: 'Личное', Work: 'Работа', Shopping: 'Покупки' }
const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
})

function highlight(text, term) {
  if (!term) return text
  const start = text.toLowerCase().indexOf(term)
  const end = start + term.length

  return <>{text.slice(0, start)}<mark>{text.slice(start, end)}</mark>{text.slice(end)}</>
}

function App() {
  const [tasks, setTasks] = useTaskList('tasks')
  const [completed, setCompleted] = useTaskList('completedTasks')
  const [showCompleted, setShowCompleted] = useState(false)
  const [editing, setEditing] = useState(null)
  const [query, setQuery] = useState('')
  const search = useRef(null)

  const term = query.trim().toLowerCase()
  const matches = item => item.task.text.toLowerCase().includes(term)
  const activeMatches = tasks.filter(matches)
  const doneMatches = completed.filter(matches)
  const found = activeMatches.length + doneMatches.length
  const total = tasks.length + completed.length

  function clearSearch() {
    setQuery('')
    search.current.focus()
  }

  function addTask(event) {
    event.preventDefault()
    const { title, category, dueDate } = event.currentTarget.elements
    const text = title.value.trim()
    if (!text) return
    const item = entry({ text, category: category.value, dueDate: dueDate.value })
    setTasks([...tasks, item])
    title.value = ''
    dueDate.value = ''
    title.focus()
  }

  function saveEdit(event) {
    event.preventDefault()
    const text = editing.draft.trim()
    if (!text) return
    setTasks(tasks.map(item => item === editing.item
      ? { ...item, task: { ...item.task, text } }
      : item))
    setEditing(null)
  }

  function toggleTask(item, done) {
    if (done) {
      setCompleted(completed.filter(other => other !== item))
      setTasks([...tasks, item])
    } else {
      setTasks(tasks.filter(other => other !== item))
      setCompleted([...completed, item])
    }
  }

  function renderTask(item, done) {
    const { text, category, dueDate } = item.task
    if (item === editing?.item) {
      return (
        <li key={item.key}>
          <form className="edit" onSubmit={saveEdit}>
            <input name="title" aria-label="Изменить название" value={editing.draft}
              onChange={event => setEditing({ item, draft: event.target.value })}
              autoFocus required pattern=".*\S.*"
              onKeyDown={event => { if (event.key === 'Escape') setEditing(null) }} />
            <button type="submit" className="primary">Сохранить</button>
            <button type="button" aria-label="Отменить правку" onClick={() => setEditing(null)}>
              {icon('clear')}
            </button>
          </form>
        </li>
      )
    }

    return (
      <li key={item.key}>
        <input type="checkbox" checked={done} onChange={() => toggleTask(item, done)}
          aria-label={`${done ? 'Вернуть в активные' : 'Выполнить'} «${text}»`} />
        <div className="task">
          <span className="name">{highlight(text, term)}</span>
          <div className="details">
            <span className={category}>{categories[category]}</span>
            {dueDate && <time dateTime={dueDate}>{icon('calendar')}{dateFormat.format(new Date(dueDate))}</time>}
          </div>
        </div>
        {!done && (
          <div className="actions">
            <button aria-label={`Изменить «${text}»`} title="Изменить" onClick={() => setEditing({ item, draft: text })}>
              {icon('edit')}
            </button>
            <button aria-label={`Удалить «${text}»`} title="Удалить" className="delete"
              onClick={() => setTasks(tasks.filter(other => other !== item))}>
              {icon('delete')}
            </button>
          </div>
        )}
      </li>
    )
  }

  return (
    <main>
      <header>
        <h1>{icon('list')}Мои задачи</h1>
        {total > 0 && (
          <div className="progress">
            Выполнено {completed.length} из {total}
            <progress aria-label="Выполнено" value={completed.length} max={total} />
          </div>
        )}
      </header>

      <form className="add" onSubmit={addTask}>
        <label>Новая задача
          <input name="title" placeholder="Что нужно сделать?" required pattern=".*\S.*" />
        </label>
        <label>Категория
          <select name="category">
            {Object.entries(categories).map(([key, title]) => (
              <option key={key} value={key}>{title}</option>
            ))}
          </select>
        </label>
        <label>Срок
          <input type="date" name="dueDate" />
        </label>
        <button type="submit" className="primary">{icon('add')}Добавить</button>
      </form>

      <div className="search" role="search">
        {icon('search')}
        <input type="search" aria-label="Поиск по названию" placeholder="Поиск по названию"
          value={query} ref={search} onChange={event => setQuery(event.target.value)}
          onKeyDown={event => { if (event.key === 'Escape') clearSearch() }} />
        <span role="status">
          {term && <><span className="found">Найдено </span>{found} из {total}</>}
        </span>
        {query && (
          <button aria-label="Очистить поиск" onClick={clearSearch}>{icon('clear')}</button>
        )}
      </div>

      {term && !found ? (
        <div className="empty">
          <h2>Ничего не найдено</h2>
          <button onClick={clearSearch}>Сбросить поиск</button>
        </div>
      ) : (
        <>
          {activeMatches.length > 0 ? (
            <section>
              <h2>Активные <span>{activeMatches.length}</span></h2>
              <ul aria-label="Активные">{activeMatches.map(item => renderTask(item, false))}</ul>
            </section>
          ) : !term && <p className="empty">{total ? 'Все задачи выполнены' : 'Пока нет задач'}</p>}

          {doneMatches.length > 0 && (
            <section className="completed">
              <h2>
                {term ? <>Выполненные <span>{doneMatches.length}</span></> : (
                  <button aria-expanded={showCompleted} onClick={() => setShowCompleted(!showCompleted)}>
                    Выполненные <span>{completed.length}</span>{icon('down')}
                  </button>
                )}
              </h2>
              {(term || showCompleted) && (
                <ul aria-label="Выполненные">{doneMatches.map(item => renderTask(item, true))}</ul>
              )}
            </section>
          )}
        </>
      )}
    </main>
  )
}

export default App
