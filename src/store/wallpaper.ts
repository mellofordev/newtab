import { store } from '@simplestack/store'

const WALLPAPER_KEY = 'WALLPAPER'

const loadFromStorage = (): string | null => {
  return localStorage.getItem(WALLPAPER_KEY)
}

const saveToStorage = (url: string | null) => {
  if (url) {
    localStorage.setItem(WALLPAPER_KEY, url)
  } else {
    localStorage.removeItem(WALLPAPER_KEY)
  }
}

export const wallpaperStore = store<string | null>(loadFromStorage())

export const setWallpaper = (url: string) => {
  wallpaperStore.set(url)
  saveToStorage(url)
}

export const clearWallpaper = () => {
  wallpaperStore.set(null)
  saveToStorage(null)
}
