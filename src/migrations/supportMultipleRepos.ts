import { GenericSettings } from '../helper/migrations';
import { repoCode } from '../settings';

/**
From (version 0)
{
	"token": string
	"repo": string
	"owner": string
}

To (version 1)
{
	version: number;
	token: string;
	repos: {
		code: string;
		owner: string;
		repo: string;
	}[];
}
*/
export function supportMultipleRepos(settings: GenericSettings): GenericSettings {
	if (settings.version) {
		return settings;
	}

	const owner = typeof settings.owner === 'string' ? settings.owner : '';
	const repo = typeof settings.repo === 'string' ? settings.repo : '';

	return {
		...settings,
		token: settings.token,
		repos: [{ owner, repo, code: repoCode(owner, repo) }],
		version: 1
	};
}
