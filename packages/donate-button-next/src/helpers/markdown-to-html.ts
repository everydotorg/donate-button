// Raw HTML in the source renders as text. `"` stays unescaped because the link
// title syntax uses it, and the only attribute we emit (href) cannot contain it.
const escapeHtml = (text: string) =>
	text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Browsers ignore ASCII whitespace and control characters when reading a scheme
const isSafeHref = (href: string) => {
	const scheme = /^([a-z][\d+.a-z-]*):/i.exec(
		// eslint-disable-next-line no-control-regex
		href.replace(/[\u0000-\u0020\u007F]/g, '')
	);
	return (
		!scheme || ['http', 'https', 'mailto'].includes(scheme[1].toLowerCase())
	);
};

export const mdToHtml = (md: string): string => {
	let html = escapeHtml(md);

	// Parse headings
	html = html
		.replace(/### (.+)/g, '<h3>$1</h3>')
		.replace(/## (.+)/g, '<h2>$1</h2>')
		.replace(/# (.+)/g, '<h1>$1</h1>');

	// Parse links
	html = html.replace(
		/\[([^\]]+)]\(([^)"]+)("(.+)")?\)/g,
		(_match: string, text: string, href: string) =>
			isSafeHref(href) ? `<a href="${href}">${text}</a>` : text
	);

	// Parse font styles
	html = html
		.replace(/[*_]{2}([^*_]+)[*_]{2}/g, '<strong>$1</strong>')
		.replace(/[*_]([^*_]+)[*_]/g, '<i>$1</i>')
		.replace(/~{2}([^~]+)~{2}/g, '<del>$1</del>');

	html = html
		.replace(/^\s*\n-/gm, '<ul>\n-')
		.replace(/^(-.+)\s*\n([^-])/gm, '$1\n</ul>\n\n$2')
		.replace(/^-(.+)/gm, '<li>$1</li>');

	// Parse paragraphs
	html = html.replace(/^\s*(\n)?(.+)/gm, (m: string) => {
		return /<(\/)?(h\d|ul|ol|li|blockquote|pre|img)/.test(m)
			? m
			: `<p>${m}</p>`;
	});

	return html;
};
