import { describeTokenSource } from 'helper/tokenSource';
import GitHobs from 'main';
import { App, PluginSettingTab, Setting } from 'obsidian';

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

function createFormSetting(
	plugin: GitHobs,
	container: HTMLElement,
	args: {
		name: string;
		description?: string | DocumentFragment;
		placeholder?: string;
		value: string;
		onChange: (val: string) => void;
	}
) {
	const { name, description, placeholder } = args;
	const { value, onChange } = args;

	new Setting(container)
		.setName(name)
		.setDesc(description ?? '')
		.addText((text) =>
			text
				.setPlaceholder(placeholder ?? '')
				.setValue(value)
				.onChange(async (val) => {
					onChange(val);
					await plugin.saveSettings();
				})
		);
}

function addHeading(container: HTMLElement, name: string) {
	new Setting(container).setName(name).setHeading();
}

function addGuideList(container: HTMLElement, items: string[]) {
	const list = container.createEl('ol', { cls: 'githobs-settings-list' });
	for (const item of items) {
		list.createEl('li', { text: item });
	}
}

export class SettingTab extends PluginSettingTab {
	plugin: GitHobs;
	private howtoOpen = false;

	constructor(app: App, plugin: GitHobs) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl, plugin } = this;
		const settingsValues = plugin.settings;

		containerEl.empty();

		const tokenDesc = document.createDocumentFragment();
		tokenDesc.appendText(
			'Leave blank to use GH_TOKEN, then the GitHub CLI. You can also enter an environment variable, a password manager command, or a personal access token. '
		);
		tokenDesc.createEl('a', {
			href: 'https://github.com/settings/tokens/new',
			text: 'Create a token'
		});

		createFormSetting(plugin, containerEl, {
			name: 'Token source',
			description: tokenDesc,
			placeholder: 'Leave blank, or enter $GH_TOKEN or $(pass path)',
			value: settingsValues.token,
			onChange: (val) => {
				plugin.settings.token = val;
			}
		});

		new Setting(containerEl)
			.setName('Current token source')
			.setDesc(describeTokenSource(settingsValues.token));

		addHeading(containerEl, 'Repositories');

		new Setting(containerEl)
			.setName('Add repository')
			.setDesc(
				'Each repository appears in the sidebar dropdown. Use the owner or org name and the repository name, not a URL.'
			)
			.addButton((button) =>
				button
					.setButtonText('Add')
					.setCta()
					.onClick(async () => {
						settingsValues.repos = [
							...settingsValues.repos,
							{ owner: '', repo: '', code: '' }
						];
						await plugin.saveSettings();
						this.display();
					})
			);

		settingsValues.repos.forEach((repo, idx) => {
			const repoLabel =
				repo.owner && repo.repo ? `${repo.owner}/${repo.repo}` : `Repository ${idx + 1}`;

			addHeading(containerEl, repoLabel);

			createFormSetting(plugin, containerEl, {
				name: 'Owner',
				description: 'GitHub user or organization.',
				placeholder: 'dgrebb',
				value: repo.owner,
				onChange: (val) => {
					plugin.settings.repos[idx].owner = val.trim();
					plugin.settings.repos[idx].code =
						`${val.trim()}|${plugin.settings.repos[idx].repo}`;
				}
			});

			createFormSetting(plugin, containerEl, {
				name: 'Repository',
				description: 'Repository name only.',
				placeholder: 'dgrebb.com',
				value: repo.repo,
				onChange: (val) => {
					plugin.settings.repos[idx].repo = val.trim();
					plugin.settings.repos[idx].code =
						`${plugin.settings.repos[idx].owner}|${val.trim()}`;
				}
			});

			new Setting(containerEl)
				.setName('Remove repository')
				.setDesc('Remove this repository from the sidebar dropdown.')
				.addButton((button) =>
					button
						.setButtonText('Remove')
						.setWarning()
						.onClick(async () => {
							settingsValues.repos = settingsValues.repos.filter(
								(_, sIdx) => sIdx !== idx
							);
							await plugin.saveSettings();
							this.display();
						})
				);
		});

		const howto = containerEl.createEl('details', { cls: 'githobs-settings-details' });
		howto.open = this.howtoOpen;
		howto.createEl('summary', { text: 'How to use' });
		howto.addEventListener('toggle', () => {
			this.howtoOpen = howto.open;
		});

		howto.createDiv({
			cls: 'githobs-settings-guide',
			text: 'Create a new "GitHub Issues" folder in your vault (the name does not matter), create a new note, and open the GitHobs sidebar to turn that note into an issue. The note name becomes the issue title, and the note body becomes the issue body.'
		});

		addHeading(howto, 'Create a new issue');
		addGuideList(howto, [
			'Create a new "GitHub Issues" folder in your vault. The folder name does not matter.',
			'Create a new note in that folder. Name the note what you want the GitHub issue title to be, then write the issue body.',
			'Keep that note open. The sidebar stays empty until a markdown note is open.',
			'Open the sidebar with the GitHub ribbon icon.',
			'Choose the repository. Leave issue number empty for a new issue.',
			'Select Push. GitHobs creates the issue, writes github_issue and github_repo into the note, and renames the note to the issue title.'
		]);

		addHeading(howto, 'Open an existing issue');
		addGuideList(howto, [
			'Create or open a markdown note, then open the GitHobs sidebar.',
			'Choose the repository, enter the GitHub issue number, and select the crosshair button.',
			'GitHobs pulls that issue into the note. Each note tracks one issue.'
		]);

		addHeading(howto, 'Keep the note and GitHub in sync');
		addGuideList(howto, [
			'Fetch checks whether the note or the issue is newer.',
			'Pull copies the current GitHub issue into the note.',
			'Push sends the note name and body back to GitHub. If the note is not linked yet, Push creates a new issue.',
			'A linked note stores github_issue and github_repo in frontmatter, for example github_issue: 12 and github_repo: dgrebb|dgrebb.com.'
		]);

		addHeading(howto, 'Token');
		howto.createDiv({
			cls: 'githobs-settings-guide',
			text: 'GitHobs needs a GitHub token with repo scope. Plugin settings are saved in .obsidian/plugins/githobs/data.json, which lives in the vault. A pasted token is stored there in plain text and may be copied by sync, backups, or git.'
		});
		howto.createDiv({
			cls: 'githobs-settings-guide',
			text: 'A plain text token is still supported. To keep the secret out of .obsidian, store only a reference in the token source field. GitHobs resolves the real token when it talks to GitHub and keeps it in memory.'
		});
		addGuideList(howto, [
			'Leave the field blank to use GH_TOKEN, then GITHUB_TOKEN, then gh auth token if the GitHub CLI is logged in.',
			'Enter $GH_TOKEN, ${GITHUB_TOKEN}, or a custom name such as MY_GITHUB_TOKEN to read an environment variable.',
			'Enter a command such as $(pass my/path/to/ghtoken) or echo $(pass my/path/to/ghtoken) to read a password manager.',
			'Paste a personal access token only if you want it stored in plugin settings.',
			'If a token was pasted earlier, replace or clear the field after switching to a hidden source so the old secret is removed from data.json.'
		]);
		howto.createDiv({
			cls: 'setting-item-description',
			text: 'On macOS, apps launched from the Dock often do not inherit shell exports. GitHobs also checks a login shell. If auto mode cannot see GH_TOKEN, gh auth login is usually enough.'
		});
	}
}
