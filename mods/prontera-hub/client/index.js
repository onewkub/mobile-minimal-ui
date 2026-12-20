export default function (_params, api) {
	if (api?.version !== 1) return;

	const svgUri = (body) =>
		`data:image/svg+xml;utf8,${encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16">${body}</svg>`,
		)}`;

	const ICONS = [
		{
			match: (t) => t.startsWith('[ZONE:'),
			src: svgUri('<path fill="#2563eb" d="M8 1a4.5 4.5 0 0 0-4.5 4.5C3.5 8.9 8 15 8 15s4.5-6.1 4.5-9.5A4.5 4.5 0 0 0 8 1zm0 6a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/>'),
		},
		{
			match: (t) => t.includes('Prontera Services'),
			src: svgUri('<path fill="#0284c7" d="M8 2a6 6 0 1 0 5.3 8.8l-1.6-.8A4.2 4.2 0 1 1 8 3.8c1.1 0 2.1.4 2.9 1.2L9 7h5V2l-1.8 1.8A6 6 0 0 0 8 2z"/>'),
		},
		{
			match: (t) => t.includes('Job Master'),
			src: svgUri('<path fill="#d97706" d="M2 12h12v2H2zm0-7 3 3 3-5 3 5 3-3-1 6H3z"/>'),
		},
		{
			match: (t) => t.includes('Save & Storage'),
			src: svgUri('<rect x="2" y="4" width="12" height="9" rx="1.5" fill="#92400e"/><path fill="#fbbf24" d="M2 7h12v1.5H2zm5 0h2v3H7z"/>'),
		},
		{
			match: (t) => t.includes('Buff & Heal'),
			src: svgUri('<path fill="#e11d48" d="M8 14s-5.5-3.6-5.5-7.4A3.1 3.1 0 0 1 8 4.4a3.1 3.1 0 0 1 5.5 2.2C13.5 10.4 8 14 8 14z"/>'),
		},
		{
			match: (t) => t.includes('Refine & Enchant'),
			src: svgUri('<path fill="#475569" d="M4 3h7l2 2-2 2H9v7H7V7H4z"/><rect x="3" y="2" width="4" height="5" rx="1" fill="#f97316"/>'),
		},
	];

	const observers = new Map();

	function applyRoomIcon(root) {
		const titleEl = root?.querySelector('.title');
		const imgEl = root?.querySelector('img.image');
		if (!titleEl || !imgEl) return;
		const text = (titleEl.textContent || '').trim();
		const found = ICONS.find((entry) => entry.match(text));
		if (found && imgEl.getAttribute('src') !== found.src) {
			imgEl.src = found.src;
			imgEl.style.width = '14px';
			imgEl.style.height = '14px';
			imgEl.style.marginRight = '3px';
		}
	}

	const offAppend = api.on(
		'ui:append',
		(component) => {
			if (component?.name === 'EntitySignboard' && component.host) {
				component.host.style.display = 'none';
				return;
			}
			if (component?.name === 'EntityRoom' && component.root) {
				const root = component.root;
				applyRoomIcon(root);
				if (!observers.has(root)) {
					const obs = new MutationObserver(() => applyRoomIcon(root));
					obs.observe(root, { childList: true, characterData: true, subtree: true });
					observers.set(root, obs);
				}
			}
		},
		{ replay: true },
	);

	const offRemove = api.on('ui:remove', (component) => {
		const obs = observers.get(component?.root);
		if (obs) {
			obs.disconnect();
			observers.delete(component.root);
		}
	});

	return () => {
		offAppend();
		offRemove();
		for (const obs of observers.values()) obs.disconnect();
		observers.clear();
	};
}
