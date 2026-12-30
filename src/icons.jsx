const paths = {
  list: 'm3 6 1.5 1.5L8 4M12 6h9M3 13l1.5 1.5L8 11m4 2h9M3 20l1.5 1.5L8 18m4 2h9',
  add: 'M12 5v14M5 12h14',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  clear: 'm6 6 12 12M6 18 18 6',
  edit: 'M15 5l4 4m-16 12 5-1 12-12a2.83 2.83 0 0 0-4-4L4 16l-1 5Z',
  delete: 'M3 6h18M9 6V3h6v3m-10 0 1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13m-9 4v7m4-7v7',
  calendar: 'M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8 3v4m8-4v4M4 10h16',
  down: 'm6 9 6 6 6-6',
}

export function icon(name) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
