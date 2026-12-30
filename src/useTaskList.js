import { useEffect, useState } from 'react'

// У одинаковых задач разные ключи. Ключ нужен только React, в хранилище его нет.
export function entry(task) {
  return { key: crypto.randomUUID(), task }
}

export function useTaskList(storageKey) {
  const [items, setItems] = useState(() => {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return saved.map(entry)
  })

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(items.map(item => item.task)))
  }, [storageKey, items])

  return [items, setItems]
}
