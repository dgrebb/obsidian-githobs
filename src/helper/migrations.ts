import { supportMultipleRepos } from '../migrations/supportMultipleRepos';
import { DEFAULT_SETTINGS, GitHobsSettings, Repo } from '../settings';

export type GenericSettings = Record<string, unknown> & { version?: number };

const MIGRATIONS: Array<(settings: GenericSettings) => GenericSettings> = [supportMultipleRepos];

function isRepo(value: unknown): value is Repo {
	if (typeof value !== 'object' || value === null) {
		return false;
	}

	const repo = value as Record<string, unknown>;
	return (
		typeof repo.code === 'string' && typeof repo.owner === 'string' && typeof repo.repo === 'string'
	);
}

function toSettings(value: GenericSettings): GitHobsSettings {
	const repos = Array.isArray(value.repos) ? value.repos.filter(isRepo) : [];

	return {
		version: typeof value.version === 'number' ? value.version : DEFAULT_SETTINGS.version,
		token: typeof value.token === 'string' ? value.token : DEFAULT_SETTINGS.token,
		repos
	};
}

export function migrate(settings: unknown): {
	newSettings: GitHobsSettings;
	migrationsApplied: boolean;
} {
	if (!settings || typeof settings !== 'object' || Object.keys(settings).length === 0) {
		return {
			newSettings: { ...DEFAULT_SETTINGS, repos: [] },
			migrationsApplied: true
		};
	}

	const current = settings as GenericSettings;
	const fromVersion = current.version ?? 0;
	const migrationsToApply = MIGRATIONS.slice(fromVersion);

	if (migrationsToApply.length === 0) {
		return { newSettings: toSettings(current), migrationsApplied: false };
	}

	let newSettings = current;
	for (const migration of migrationsToApply) {
		newSettings = migration(newSettings);
	}

	return { newSettings: toSettings(newSettings), migrationsApplied: true };
}
