import { reactive } from 'vue'

const KEY = 'estafet.tour.v1'
function load() {
  try {
    return { introSeen: false, ...(JSON.parse(localStorage.getItem(KEY)) || { seen: {}, off: false }) }
  } catch {
    return { seen: {}, off: false, introSeen: false }
  }
}

/** Status tur bersama: halaman yang sudah dilihat, tur dimatikan, dan permintaan putar ulang. */
export const tourState = reactive({ ...load(), replay: 0, introOpen: false })

export function saveTour() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ seen: tourState.seen, off: tourState.off, introSeen: tourState.introSeen }))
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

export function openIntro() {
  tourState.introOpen = true
}
