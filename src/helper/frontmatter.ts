import { App, TFile, getFrontMatterInfo } from 'obsidian';

export const PROPERTIES = {
	issue: 'github_issue',
	repo: 'github_repo'
} as const;

export function readFrontmatterValue(app: App, file: TFile, key: string): string | undefined {
	const frontmatter = app.metadataCache.getFileCache(file)?.frontmatter;
	const value: unknown = frontmatter?.[key];
	if (typeof value === 'string') {
		return value === '' ? undefined : value;
	}
	if (typeof value === 'number' || typeof value === 'boolean') {
		return String(value);
	}

	return undefined;
}

export async function writeFrontmatterValue(
	app: App,
	file: TFile,
	key: string,
	value: string
): Promise<void> {
	await app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
		if (value) {
			frontmatter[key] = value;
			return;
		}

		delete frontmatter[key];
	});
}

export function getNoteBody(content: string): string {
	const { contentStart } = getFrontMatterInfo(content);
	return content.slice(contentStart).replace(/^\n/, '');
}

export function replaceNoteBody(content: string, body: string): string {
	const info = getFrontMatterInfo(content);
	if (!info.exists) {
		return body;
	}

	const prefix = content.slice(0, info.contentStart);
	const separator = prefix.endsWith('\n') ? '' : '\n';
	return `${prefix}${separator}${body}`;
}
