export const BERLIN_TIME_ZONE = 'Europe/Berlin'

export type LocalDateTimeParts = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

const berlinDateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: BERLIN_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

const berlinDateFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: BERLIN_TIME_ZONE,
  weekday: 'short',
  month: 'short',
  day: 'numeric',
})

const berlinTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: BERLIN_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

export function parseLocalDateTime(localDate: string | undefined): LocalDateTimeParts | null {
  if (!localDate) return null

  const [datePart, timePart] = localDate.trim().split(' ')
  if (!datePart || !timePart) return null

  const [month, day, year] = datePart.split('/').map(Number)
  const [hour, minute] = timePart.split(':').map(Number)
  if ([month, day, year, hour, minute].some((value) => Number.isNaN(value))) return null

  return { year, month, day, hour, minute }
}

function getTimeZoneParts(date: Date, timeZone: string): LocalDateTimeParts {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

  const zonedParts = formatter.formatToParts(date).reduce<Record<string, string>>((acc, part) => {
    acc[part.type] = part.value
    return acc
  }, {})

  return {
    year: Number(zonedParts.year),
    month: Number(zonedParts.month),
    day: Number(zonedParts.day),
    hour: Number(zonedParts.hour),
    minute: Number(zonedParts.minute),
  }
}

function localDateTimeToUtc(parts: LocalDateTimeParts, timeZone: string) {
  let utcGuess = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute)

  for (let i = 0; i < 4; i += 1) {
    const actualParts = getTimeZoneParts(new Date(utcGuess), timeZone)
    const desiredUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute)
    const actualUtc = Date.UTC(actualParts.year, actualParts.month - 1, actualParts.day, actualParts.hour, actualParts.minute)
    const offset = actualUtc - desiredUtc

    if (offset === 0) break
    utcGuess -= offset
  }

  return new Date(utcGuess)
}

export function convertStadiumLocalDateToBerlinIso(localDate: string | undefined, timeZone: string) {
  const parts = parseLocalDateTime(localDate)
  if (!parts) return localDate ?? null

  return localDateTimeToUtc(parts, timeZone).toISOString()
}

export function formatDateInBerlin(dateInput: string | Date) {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput
  return berlinDateFormatter.format(date)
}

export function formatTimeInBerlin(dateInput: string | Date) {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput
  return berlinTimeFormatter.format(date)
}


