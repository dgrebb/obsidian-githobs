// Ref. https://forum.obsidian.md/t/valid-characters-for-file-names/55307/3
const INVALID_CHAR_OBSIDIAN_TITLE = ['/', '\\', ':', '|', '^', '#', '[', ']', '?'];

function isInvalid(title: string): boolean {
	return INVALID_CHAR_OBSIDIAN_TITLE.some((char) => title.includes(char));
}

export function sanitize(title: string): string {
	if (isInvalid(title)) {
		return title
			.split('')
			.map((char) => (isInvalid(char) ? encodeURIComponent(char) : char))
			.join('');
	}

	try {
		return decodeURIComponent(title);
	} catch {
		return title;
	}
}
