import { reactive } from 'vue'

const KEY = 'estafet.tour.v1'
function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || { seen: {}, off: false }
  } catch {
    return { seen: {}, off: false }
  }
}

/** Status tur bersama: halaman yang sudah dilihat, tur dimatikan, dan permintaan putar ulang. */
export const tourState = reactive({ ...load(), replay: 0 })

export function saveTour() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ seen: tourState.seen, off: tourState.off }))
  } catch {
    /* abaikan */
  }
}

export function replayTour() {
  tourState.replay += 1
}

export function resetTours() {
  tourState.seen = {}
  tourState.off = false
  saveTour()
}
