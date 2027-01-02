import { App, Notice, TFile, normalizePath } from 'obsidian';
import * as Api from '../api';
import {
	PROPERTIES,
	getNoteBody,
	readFrontmatterValue,
	replaceNoteBody,
	writeFrontmatterValue
} from '../helper/frontmatter';
import { sanitize } from '../helper/title';
import { GitHobsSettings } from '../settings';
import { GitHubIssueStatus } from './constants';

async function updateFile(app: App, file: TFile, issue: Api.GitHubIssue): Promise<void> {
	if (issue.title) {
		const title = sanitize(issue.title);
		const parentPath = file.parent?.path;
		const nextPath = normalizePath(
			!parentPath || parentPath === '/' ? `${title}.md` : `${parentPath}/${title}.md`
		);
		await app.fileManager.renameFile(file, nextPath);
	}

	await writeFrontmatterValue(app, file, PROPERTIES.issue, String(issue.number));

	await app.vault.process(
		file,
		(content) => replaceNoteBody(content, issue.body ?? ''),
		{ mtime: new Date(issue.updated_at).getTime() }
	);
}

export async function pushIssue(
	app: App,
	issueId: string | undefined,
	file: TFile,
	settings: GitHobsSettings,
	selectedRepo: string
): Promise<void> {
	const content = await app.vault.read(file);
	const title = sanitize(file.basename);
	const body = getNoteBody(content);

	if (issueId) {
		const issue = await Api.updateIssue(settings, issueId, { title, body }, selectedRepo);
		if (issue) {
			await updateFile(app, file, issue);
		}
		return;
	}

	const issue = await Api.createIssue(settings, { title, body }, selectedRepo);
	if (issue) {
		await updateFile(app, file, issue);
	}
}

export async function fetchIssue(
	app: App,
	issueId: string,
	settings: GitHobsSettings,
	file: TFile,
	selectedRepo: string
): Promise<{ date: string | undefined; status: GitHubIssueStatus | undefined }> {
	const issue = await Api.getIssue(settings, issueId, selectedRepo);
	const lastDate = file.stat.mtime;
	let status: GitHubIssueStatus | undefined;

	if (issue?.updated_at && lastDate && new Date(issue.updated_at) > new Date(lastDate)) {
		status = GitHubIssueStatus.CanPull;
	}

	if (issue?.updated_at && lastDate && new Date(issue.updated_at) < new Date(lastDate)) {
		status = GitHubIssueStatus.CanPush;
	}

	return { date: issue?.updated_at, status };
}

export async function pullIssue(
	app: App,
	issueId: string,
	file: TFile,
	settings: GitHobsSettings,
	selectedRepo: string
): Promise<void> {
	const issue = await Api.getIssue(settings, issueId, selectedRepo);
	if (issue) {
		await updateFile(app, file, issue);
	}
}

export async function changeIssueId(
	app: App,
	issueId: string,
	file: TFile,
	settings: GitHobsSettings,
	selectedRepo: string
): Promise<void> {
	try {
		await writeFrontmatterValue(app, file, PROPERTIES.issue, issueId);
		await pullIssue(app, issueId, file, settings, selectedRepo);
		new Notice('Issue changed.');
	} catch (error) {
		new Notice(error instanceof Error ? error.message : String(error));
	}
}

export function readIssueId(app: App, file: TFile): string | undefined {
	return readFrontmatterValue(app, file, PROPERTIES.issue);
}

export function readRepoCode(app: App, file: TFile): string | undefined {
	return readFrontmatterValue(app, file, PROPERTIES.repo);
}
