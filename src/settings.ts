export type Repo = {
	code: string;
	owner: string;
	repo: string;
};

export interface GitHobsSettings {
	version: number;
	token: string;
	repos: Repo[];
}

export const DEFAULT_SETTINGS: GitHobsSettings = {
	version: 1,
	token: '',
	repos: []
};

export function repoCode(owner: string, repo: string): string {
	return `${owner}|${repo}`;
}
