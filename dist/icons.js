const icons={
  undo:'<path d="M9 4 3 10l6 6M3 10h11a6 6 0 0 1 6 6v3"/>',
  cube:'<path d="M12 2 2.8 7v10l9.2 5 9.2-5V7Z M3 7l9 5 9-5 M12 12v10"/>',
  heart:'<path d="M20.5 4.9a5.55 5.55 0 0 0-7.89 0L12 5.5l-.61-.6a5.58 5.58 0 0 0-7.89 7.9L12 21l8.5-8.2a5.6 5.6 0 0 0 0-7.9Z"/>',
  sparkles:'<path d="M9.5 4.4C8.4 11 8 11.4 2 13c6 1.3 6.5 2.4 7.5 8.5 1.3-6 1.6-7.1 7.4-8.5-5.8-1.5-6.1-1.9-7.4-8.6ZM18.5 1c-.5 3.8-1 4.4-4.2 5.1 3.3.7 3.7 1.2 4.2 4.8.7-3.7 1.2-4.1 4.5-4.8-3.3-.7-3.8-1.4-4.5-5.1ZM19.5 15.5v5m-2.5-2.5h5"/>',
  upload:'<path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4M12 16V3m-5 5 5-5 5 5"/>',
  download:'<path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3M12 3v12m-5-5 5 5 5-5"/>',
  hand:'<path d="M5.9 12V5.6a1.65 1.65 0 1 1 3.3 0v5.2-7.4a1.65 1.65 0 1 1 3.3 0v7.2-6.2a1.65 1.65 0 1 1 3.3 0v7-4.5a1.65 1.65 0 1 1 3.3 0v8.7a6.6 6.6 0 0 1-6.6 6.5c-2.9 0-4.6-1.3-6.2-3.5L2 12.4c-1.1-1.7.8-3.6 2.4-2Z"/>',
  compare:'<rect x="2.5" y="5" width="19" height="14" rx="2.4"/><path d="M12 2v20M5.8 9v6M9 9v6"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  reset:'<path d="M3.4 10a8.7 8.7 0 1 1 1.4 7M3.4 4v6h6"/>',
  next:'<path d="m9 5 7 7-7 7"/>',
  down:'<path d="m5 9 7 7 7-7"/>',
  plus:'<path d="M12 4v16M4 12h16"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  sliders:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.4"/><circle cx="15" cy="17" r="2.4"/>'
};
export const icon=(id)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`;
