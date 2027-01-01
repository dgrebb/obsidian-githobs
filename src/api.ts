import { resolveGithubToken } from 'helper/token';
import { Notice, requestUrl } from 'obsidian';
import { GitHobsSettings } from 'settings';

async function githubAuthHeaders(
	settings: GitHobsSettings
): Promise<{ Authorization: string } | undefined> {
	const resolved = await resolveGithubToken(settings.token);
	if (!resolved.ok) {
		new Notice(resolved.error);
		return;
	}

	return { Authorization: `Bearer ${resolved.token}` };
}

export async function createIssue(
	settings: GitHobsSettings,
	body: { title: string; body: string },
	selectedRepo: string
) {
	const repo = settings.repos.find((r) => r.code === selectedRepo);

	if (!repo) {
		new Notice('Select repo!');
		return;
	}

	const headers = await githubAuthHeaders(settings);
	if (!headers) {
		return;
	}

	const res = await requestUrl({
		url: `https://api.github.com/repos/${repo.owner}/${repo.repo}/issues`,
		headers,
		method: 'POST',
		body: JSON.stringify(body)
	});

	if (res.status === 201) {
		new Notice('Issue successfully created');
	}

	return res;
}

export async function updateIssue(
	settings: GitHobsSettings,
	issueId: string,
	body: { title: string; body: string },
	selectedRepo: string
) {
	const repo = settings.repos.find((r) => r.code === selectedRepo);

	if (!repo) {
		new Notice('Select repo!');
		return;
	}

	const headers = await githubAuthHeaders(settings);
	if (!headers) {
		return;
	}

	const res = await requestUrl({
		url: `https://api.github.com/repos/${repo.owner}/${repo.repo}/issues/${issueId}`,
		headers,
		method: 'PATCH',
		body: JSON.stringify(body)
	});

	if (res.status === 200) {
		new Notice('Issue successfully updated');
	}

	return res;
}

export async function getIssue(settings: GitHobsSettings, issueId: string, selectedRepo: string) {
	const repo = settings.repos.find((r) => r.code === selectedRepo);

	if (!repo) {
		new Notice('Select repo!');
		return;
	}

	const headers = await githubAuthHeaders(settings);
	if (!headers) {
		return;
	}

	const res = await requestUrl({
		url: `https://api.github.com/repos/${repo.owner}/${repo.repo}/issues/${issueId}`,
		headers,
		method: 'GET'
	});

	return res;
}
