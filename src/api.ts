import { Notice, requestUrl } from 'obsidian';
import { GitHobsSettings } from './settings';

export interface GitHubIssue {
	title: string;
	body: string | null;
	number: number;
	updated_at: string;
}

function findRepo(settings: GitHobsSettings, selectedRepo: string) {
	return settings.repos.find((repo) => repo.code === selectedRepo);
}

function githubHeaders(token: string): Record<string, string> {
	return {
		Accept: 'application/vnd.github+json',
		Authorization: `Bearer ${token}`
	};
}

async function githubIssueRequest(
	settings: GitHobsSettings,
	selectedRepo: string,
	path: string,
	method: string,
	body?: { title: string; body: string }
): Promise<GitHubIssue | undefined> {
	const repo = findRepo(settings, selectedRepo);
	if (!repo) {
		new Notice('Select a repository.');
		return undefined;
	}

	const response = await requestUrl({
		url: `https://api.github.com/repos/${repo.owner}/${repo.repo}/issues${path}`,
		headers: githubHeaders(settings.token),
		method,
		contentType: 'application/json',
		body: body ? JSON.stringify(body) : undefined,
		throw: false
	});

	if (response.status >= 400) {
		new Notice(`GitHub request failed (${response.status}).`);
		return undefined;
	}

	return response.json as GitHubIssue;
}

export async function createIssue(
	settings: GitHobsSettings,
	body: { title: string; body: string },
	selectedRepo: string
): Promise<GitHubIssue | undefined> {
	const issue = await githubIssueRequest(settings, selectedRepo, '', 'POST', body);
	if (issue) {
		new Notice('Issue created.');
	}
	return issue;
}

export async function updateIssue(
	settings: GitHobsSettings,
	issueId: string,
	body: { title: string; body: string },
	selectedRepo: string
): Promise<GitHubIssue | undefined> {
	const issue = await githubIssueRequest(settings, selectedRepo, `/${issueId}`, 'PATCH', body);
	if (issue) {
		new Notice('Issue updated.');
	}
	return issue;
}

export async function getIssue(
	settings: GitHobsSettings,
	issueId: string,
	selectedRepo: string
): Promise<GitHubIssue | undefined> {
	return githubIssueRequest(settings, selectedRepo, `/${issueId}`, 'GET');
}
