// 215 -> "03:35"
export function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

// "2024-05-10T12:00:00.000000Z" -> "10/05/2024"
export function formatDate(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''

  // Datas sem hora ("2024-05-10") são lidas como UTC; evita voltar 1 dia no Brasil
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso)
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: isDateOnly ? 'UTC' : undefined,
  }).format(date)
}

export function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia!'
  if (hour < 18) return 'Boa tarde!'
  return 'Boa noite!'
}
