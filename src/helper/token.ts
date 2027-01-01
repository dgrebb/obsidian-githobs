import { execFile } from 'child_process';
import { classifyTokenSource } from 'helper/tokenSource';
import { Platform } from 'obsidian';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

const COMMAND_TIMEOUT_MS = 15_000;
const ENV_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;
const EXTRA_PATH = ['/opt/homebrew/bin', '/usr/local/bin', '/opt/homebrew/sbin'];

export type { TokenSource } from 'helper/tokenSource';
export { classifyTokenSource, describeTokenSource } from 'helper/tokenSource';

export type TokenResolution =
	| { ok: true; token: string; source: string }
	| { ok: false; error: string };

let cache: { key: string; token: string; source: string } | null = null;

export function clearGithubTokenCache(): void {
	cache = null;
}

function childEnv(): NodeJS.ProcessEnv {
	const homeLocal = process.env.HOME ? `${process.env.HOME}/.local/bin` : '';
	const separator = process.platform === 'win32' ? ';' : ':';
	const pathParts = [...EXTRA_PATH, homeLocal, process.env.PATH ?? ''].filter(Boolean);

	return {
		...process.env,
		PATH: pathParts.join(separator)
	};
}

function firstLine(stdout: string): string {
	return (
		stdout
			.split(/\r?\n/)
			.map((line) => line.trim())
			.find((line) => line.length > 0) ?? ''
	);
}

async function runShell(command: string): Promise<string> {
	if (!Platform.isDesktopApp) {
		throw new Error('Shell token lookup is only available on desktop');
	}

	const options = {
		timeout: COMMAND_TIMEOUT_MS,
		env: childEnv(),
		maxBuffer: 64 * 1024,
		windowsHide: true
	};

	if (process.platform === 'win32') {
		const { stdout } = await execFileAsync('cmd.exe', ['/d', '/s', '/c', command], options);
		return stdout;
	}

	const shell =
		process.env.SHELL && process.env.SHELL.length > 0 ? process.env.SHELL : '/bin/zsh';
	const { stdout } = await execFileAsync(shell, ['-lc', command], options);
	return stdout;
}

async function readEnv(name: string): Promise<string | undefined> {
	const direct = process.env[name]?.trim();
	if (direct) {
		return direct;
	}

	if (!Platform.isDesktopApp || !ENV_NAME.test(name)) {
		return undefined;
	}

	try {
		// GUI apps on macOS often do not inherit variables exported from the login shell.
		const fromShell = firstLine(await runShell(`printf %s "$${name}"`));
		return fromShell || undefined;
	} catch {
		return undefined;
	}
}

async function readGhAuthToken(): Promise<string | undefined> {
	try {
		const token = firstLine(await runShell('gh auth token'));
		return token || undefined;
	} catch {
		return undefined;
	}
}

async function resolveAuto(): Promise<TokenResolution> {
	const ghToken = await readEnv('GH_TOKEN');
	if (ghToken) {
		return { ok: true, token: ghToken, source: 'GH_TOKEN' };
	}

	const githubToken = await readEnv('GITHUB_TOKEN');
	if (githubToken) {
		return { ok: true, token: githubToken, source: 'GITHUB_TOKEN' };
	}

	const cliToken = await readGhAuthToken();
	if (cliToken) {
		return { ok: true, token: cliToken, source: 'gh auth token' };
	}

	return {
		ok: false,
		error: 'No GitHub token found. Set GH_TOKEN, configure a token source, or run `gh auth login`.'
	};
}

async function resolveUncached(configured: string | undefined): Promise<TokenResolution> {
	const source = classifyTokenSource(configured);
	const value = (configured ?? '').trim();

	if (source.kind === 'auto') {
		return resolveAuto();
	}

	if (source.kind === 'env') {
		const token = await readEnv(source.name);
		if (!token) {
			return {
				ok: false,
				error: `Environment variable ${source.name} is not set or is empty.`
			};
		}
		return { ok: true, token, source: source.name };
	}

	if (source.kind === 'command') {
		try {
			const token = firstLine(await runShell(source.command));
			if (!token) {
				return { ok: false, error: 'Token command returned no output.' };
			}
			return { ok: true, token, source: 'command' };
		} catch (err) {
			const message = err instanceof Error ? err.message : String(err);
			return { ok: false, error: `Token command failed: ${message}` };
		}
	}

	return { ok: true, token: value, source: 'settings' };
}

export async function resolveGithubToken(configured: string | undefined): Promise<TokenResolution> {
	const key = (configured ?? '').trim();
	if (cache && cache.key === key) {
		return { ok: true, token: cache.token, source: cache.source };
	}

	const resolved = await resolveUncached(configured);
	if (resolved.ok) {
		cache = { key, token: resolved.token, source: resolved.source };
	}

	return resolved;
}
