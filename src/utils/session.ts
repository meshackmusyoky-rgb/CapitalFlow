const KEY = 'capitalflow.session.v1'

/** The signed-in flag lives in sessionStorage, so closing the tab or browser signs you out. */
export function readSession() {
  try {
    return window.sessionStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function writeSession(active: boolean) {
  try {
    if (active) window.sessionStorage.setItem(KEY, '1')
    else window.sessionStorage.removeItem(KEY)
  } catch {
    // Without storage the session simply lasts until the page is reloaded.
  }
}
