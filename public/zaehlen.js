// The switch on the privacy page. It only leaves a note in this browser, and the game reads it before it counts anything.
const button = document.querySelector('#zaehlen')
const state = document.querySelector('#zaehlen-stand')
const words = {
  de: { off: 'Nicht mehr mitzählen', on: 'Wieder mitzählen', counted: 'Dieser Browser wird mitgezählt.', silent: 'Dieser Browser wird nicht mitgezählt.', signal: 'Dein Browser sendet „Do Not Track“ oder „Global Privacy Control“. Er wird deshalb nicht mitgezählt.', broken: 'Dein Browser erlaubt keinen lokalen Speicher. Er wird deshalb nicht mitgezählt.' },
  en: { off: 'Stop counting me', on: 'Count me again', counted: 'This browser is being counted.', silent: 'This browser is not being counted.', signal: 'Your browser sends “Do Not Track” or “Global Privacy Control”, so it is not being counted.', broken: 'Your browser does not allow local storage, so it is not being counted.' },
}[document.documentElement.lang === 'en' ? 'en' : 'de']
function show() {
  const signal = navigator.doNotTrack === '1' || navigator.globalPrivacyControl
  try {
    const silent = localStorage.getItem('slop-still')
    button.hidden = !!signal
    button.textContent = silent ? words.on : words.off
    state.textContent = signal ? words.signal : silent ? words.silent : words.counted
  } catch {
    button.hidden = true
    state.textContent = signal ? words.signal : words.broken
  }
}
button.onclick = () => {
  if (localStorage.getItem('slop-still')) localStorage.removeItem('slop-still')
  else localStorage.setItem('slop-still', '1')
  show()
}
show()
