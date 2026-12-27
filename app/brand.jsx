import React from 'react'
const mark='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">\n<rect width="64" height="64" rx="15" fill="#111b20"/>\n<path fill="#76f1c5" d="M55 10H26a16 16 0 0 0-16 16c0 7 4 12 10 14l9-9h-3a5 5 0 0 1 0-10h18Z"/>\n<path fill="#22c9b0" d="M9 54h29a16 16 0 0 0 16-16c0-7-4-12-10-14l-9 9h3a5 5 0 0 1 0 10H20Z"/>\n<path stroke="#111b20" stroke-width="4" stroke-linejoin="round" paint-order="stroke" fill="#f7fffb" d="M28 25.7q0-1.6 1.5-.8l10 6.2q1.5.9 0 1.8l-10 6.2q-1.5.8-1.5-.8Z"/>\n</svg>\n'
const icon=document.querySelector('link[rel=icon]')
if(icon)icon.href=URL.createObjectURL(new Blob([mark],{type:'image/svg+xml'}))
export function SynkoLogo(){return <svg className="synko" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 64" width="320" height="64" role="img" aria-label="SYNKO">
<rect width="64" height="64" rx="15" fill="#111b20"/>
<path fill="#76f1c5" d="M55 10H26a16 16 0 0 0-16 16c0 7 4 12 10 14l9-9h-3a5 5 0 0 1 0-10h18Z"/>
<path fill="#22c9b0" d="M9 54h29a16 16 0 0 0 16-16c0-7-4-12-10-14l-9 9h3a5 5 0 0 1 0 10H20Z"/>
<path stroke="#111b20" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" fill="#f7fffb" d="M28 25.7q0-1.6 1.5-.8l10 6.2q1.5.9 0 1.8l-10 6.2q-1.5.8-1.5-.8Z"/>
<g fill="#f3f8f7">
<path d="M117 12H93a12 12 0 0 0 0 24h12a4 4 0 0 1 0 8H81v8h24a12 12 0 0 0 0-24H93a4 4 0 0 1 0-8h24Z"/>
<path d="M122 12h11l11 16 11-16h11l-17.5 25v15h-9V37Z"/>
<path d="M171 52V12h9l21 26V12h9v40h-9l-21-26v26Z"/>
<path d="M221 12h9v16h5l14-16h12l-18 20 19 20h-13l-14-16h-5v16h-9Z"/>
<path fillRule="evenodd" d="M286 11c-13 0-22 8-22 21s9 21 22 21 22-8 22-21-9-21-22-21Zm0 8.5c8 0 12.5 5 12.5 12.5S294 44.5 286 44.5 273.5 39.5 273.5 32 278 19.5 286 19.5Z"/>
</g></svg>}
