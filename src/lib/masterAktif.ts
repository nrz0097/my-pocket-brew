export const KEY_BARISTA = 'gb-active-barista'
export const KEY_MESIN = 'gb-active-mesin'
export const KEY_GRINDER = 'gb-active-grinder'
export const KEY_BEANS = 'gb-active-beans'
export const KEY_METODE = 'gb-active-metode'

export function bacaBaristaAktifId(): string | null {
  try {
    return localStorage.getItem(KEY_BARISTA)
  } catch {
    return null
  }
}

export function simpanBaristaAktifId(id: string) {
  try {
    localStorage.setItem(KEY_BARISTA, id)
  } catch {}
}

export function bacaMesinAktifId(): string | null {
  try {
    return localStorage.getItem(KEY_MESIN)
  } catch {
    return null
  }
}

export function simpanMesinAktifId(id: string) {
  try {
    localStorage.setItem(KEY_MESIN, id)
  } catch {}
}

export function bacaGrinderAktifId(): string | null {
  try {
    return localStorage.getItem(KEY_GRINDER)
  } catch {
    return null
  }
}

export function simpanGrinderAktifId(id: string) {
  try {
    localStorage.setItem(KEY_GRINDER, id)
  } catch {}
}

export function bacaBeansAktifId(): string | null {
  try {
    return localStorage.getItem(KEY_BEANS)
  } catch {
    return null
  }
}

export function simpanBeansAktifId(id: string) {
  try {
    localStorage.setItem(KEY_BEANS, id)
  } catch {}
}

export function bacaMetodeAktifId(): string | null {
  try {
    return localStorage.getItem(KEY_METODE)
  } catch {
    return null
  }
}

export function simpanMetodeAktifId(id: string) {
  try {
    localStorage.setItem(KEY_METODE, id)
  } catch {}
}

