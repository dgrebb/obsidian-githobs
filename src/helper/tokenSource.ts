const ENV_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;
const CLASSIC_PAT = /^[a-f0-9]{40}$/i;
const GITHUB_TOKEN_PREFIXES = ['ghp_', 'gho_', 'ghu_', 'ghs_', 'ghr_', 'github_pat_'];

export type TokenSource =
	| { kind: 'auto' }
	| { kind: 'env'; name: string }
	| { kind: 'command'; command: string }
	| { kind: 'literal' };

function looksLikeGithubToken(value: string): boolean {
	return (
		GITHUB_TOKEN_PREFIXES.some((prefix) => value.startsWith(prefix)) || CLASSIC_PAT.test(value)
	);
}

function parseEnvRef(value: string): string | null {
	const braced = value.match(/^\$\{([A-Za-z_][A-Za-z0-9_]*)\}$/);
	if (braced) {
		return braced[1];
	}

	const plain = value.match(/^\$([A-Za-z_][A-Za-z0-9_]*)$/);
	if (plain) {
		return plain[1];
	}

	return null;
}

function parseCommand(value: string): string | null {
	const substitution = value.match(/^\$\(([\s\S]+)\)$/);
	if (substitution) {
		return substitution[1].trim();
	}

	const backticks = value.match(/^`([\s\S]+)`$/);
	if (backticks) {
		return backticks[1].trim();
	}

	// Accept the form the user is likely to paste: echo $(pass path/to/token)
	if (/\$\(|`/.test(value) || /^echo\s+/i.test(value)) {
		return value;
	}

	// Bare password-manager / gh invocations, e.g. "pass github/token"
	if (/^(pass|gopass|secret-tool|security|gh)\b/.test(value)) {
		return value;
	}

	return null;
}

export function classifyTokenSource(configured: string | undefined): TokenSource {
	const value = (configured ?? '').trim();

	if (!value) {
		return { kind: 'auto' };
	}

	const envName = parseEnvRef(value);
	if (envName) {
		return { kind: 'env', name: envName };
	}

	const command = parseCommand(value);
	if (command) {
		return { kind: 'command', command };
	}

	if (!looksLikeGithubToken(value) && ENV_NAME.test(value)) {
		return { kind: 'env', name: value };
	}

	return { kind: 'literal' };
}

export function describeTokenSource(configured: string | undefined): string {
	const source = classifyTokenSource(configured);

	switch (source.kind) {
		case 'auto':
			return 'Automatic: GH_TOKEN, then GITHUB_TOKEN, then gh auth token.';
		case 'env':
			return `Environment variable ${source.name}.`;
		case 'command':
			return 'Shell command for a password manager or the GitHub CLI.';
		case 'literal':
			return 'Plain text token stored in .obsidian/plugins/githobs/data.json.';
	}
}
