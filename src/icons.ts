const paths: Record<string, string> = {
  heart:
    '<path fill="#ff5077" d="M2 4h5v2h2V4h5v2h1v5h-2v2h-2v1H9v2H7v-2H5v-1H3v-2H1V6h1z"/><path d="M2 2h5v2H2zm7 0h5v2H9zM0 4h2v6H0zm14 0h2v6h-2zM7 4h2v2H7zm-5 6h2v2H2zm10 0h2v2h-2zm-8 2h2v2H4zm6 0h2v2h-2zm-4 2h4v2H6z"/><path fill="white" d="M3 5h3v1H4v2H3z"/>',
  gear: '<path fill-rule="evenodd" d="M6 0h4v2h2V1h2v1h1v2h-1v2h2v4h-2v2h1v2h-1v1h-2v-1h-2v2H6v-2H4v1H2v-1H1v-2h1v-2H0V6h2V4H1V2h1V1h2v1h2zM6 5v1H5v4h1v1h4v-1h1V6h-1V5z"/>',
  sound:
    '<path d="M1 6h3V5h1V4h1V3h1V2h1v12H7v-1H6v-1H5v-1H4v-1H1zm9-1h1v1h1v4h-1v1h-1zm2-3h1v1h1v2h1v6h-1v2h-1v1h-1v-2h1V4h-1z"/>',
  muted:
    '<path d="M1 6h3V5h1V4h1V3h1V2h1v12H7v-1H6v-1H5v-1H4v-1H1zm9-1h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2z"/>',
  globe:
    '<path fill-rule="evenodd" d="M5 0h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h2zM5 3H4v1H3v1H2v2h2V5h1zm2-1v3H6v2h4V5H9V2zm4 1v2h1v2h2V5h-1V4h-1V3zM2 9v2h1v1h1v1h1v-2H4V9zm4 0v2h1v3h2v-3h1V9zm6 0v2h-1v2h1v-1h1v-1h1V9z"/>',
  terminal: '<path d="M1 2h2v2h2v2h2v3H5v2H3v2H1v-3h2V8h2V7H3V5H1zm6 10h8v2H7z"/>',
  dice: '<path fill-rule="evenodd" d="M2 1h12v1h1v12h-1v1H2v-1H1V2h1zm1 2v10h10V3zm1 1h2v2H4zm6 0h2v2h-2zM7 7h2v2H7zm-3 3h2v2H4zm6 0h2v2h-2z"/>',
  stars:
    '<path d="M5 2h2v3h1v2h2v1h2v2h-2v1H8v2H7v3H5v-3H4v-2H2v-1H0V8h2V7h2V5h1zm7-2h1v2h1v1h2v1h-2v1h-1v2h-1V5h-1V4H9V3h2V2h1zm1 11h1v1h2v1h-2v2h-1v-2h-1v-1h1z"/>',
  close: '<path stroke="currentColor" stroke-width="2.5" d="m3 3 10 10M13 3 3 13"/>',
  github:
    '<path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-.94-2.7-.94-.36-.93-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.96 0-.88.31-1.59.83-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.67 7.67 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.52.56.83 1.27.83 2.15 0 3.08-1.88 3.75-3.66 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0"/>',
}
export const icon = (key: string) =>
  '<svg aria-hidden="true" fill="currentColor" viewBox="0 0 16 16">' + paths[key] + '</svg>'
