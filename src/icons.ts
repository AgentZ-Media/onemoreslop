const paths: Record<string, string> = {
  stars:
    '<path fill="currentColor" stroke="none" d="M9 3Q10.4 11.6 18 13Q10.4 14.4 9 23Q7.6 14.4 0 13Q7.6 11.6 9 3M18 0Q18.7 5 23.5 5.8Q18.7 6.6 18 11.5Q17.3 6.6 12.5 5.8Q17.3 5 18 0M20 15Q20.5 18.5 24 19Q20.5 19.5 20 23Q19.5 19.5 16 19Q19.5 18.5 20 15"/>',
  heart:
    '<path fill="currentColor" stroke="none" d="M12 22C7 17 1 13 1 7.8C1 1 9 0 12 5C15 0 23 1 23 7.8C23 13 17 17 12 22"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>',
  gear: '<circle cx="12" cy="12" r="3.3"/><path d="m10 2-.7 2.6-2 .9-2.6-.6-2 3.6L4.5 11v2L2.7 15.5l2 3.6 2.6-.6 2 .9L10 22h4l.7-2.6 2-.9 2.6.6 2-3.6L19.5 13v-2l1.8-2.5-2-3.6-2.6.6-2-.9L14 2z"/>',
  close: '<path d="m5 5 14 14m0-14L5 19"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4" transform="rotate(10 12 12)"/><path stroke-width="3" d="M8.8 7.4h.01M16.6 8.8h.01M12 12h.01M7.4 15.2h.01M15.2 16.6h.01"/>',
  sound: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
  muted: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  save: '<path d="M3 4v16h18V8l-5-5H3zm4 16v-7h10v7M8 3v5h7V3"/>',
  private:
    '<path d="M4 4l16 16M2 12c3-4 5-6 10-6s7 2 10 6l-3 4M2 12c3 4 5 6 10 6l3-.4"/><circle cx="12" cy="12" r="3"/>',
  up: '<path d="m4 12 8-8 8 8M4 20l8-8 8 8"/>',
  grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
  chat: '<path d="M5 18a9 9 0 1 1 6 3H3z"/>',
  inbox: '<rect x="2" y="4" width="20" height="16" rx="4"/><path d="m3 6 9 7 9-7"/>',
  github:
    '<g transform="scale(1.5)" fill="currentColor" stroke="none"><path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-.94-2.7-.94-.36-.93-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.96 0-.88.31-1.59.83-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.67 7.67 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.52.56.83 1.27.83 2.15 0 3.08-1.88 3.75-3.66 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0"/></g>',
}
export const icon = (key: string) =>
  '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
  paths[key] +
  '</svg>'
