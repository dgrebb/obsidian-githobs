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

export class SettingTab extends PluginSettingTab {
	plugin: GitHobs;

	constructor(app: App, plugin: GitHobs) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl, plugin } = this;
		const settingsValues = plugin.settings;

		containerEl.empty();

		const tokenDescription = document.createDocumentFragment();
		tokenDescription.appendText(
			'Leave blank to use GH_TOKEN, then GITHUB_TOKEN, then gh auth token. You can also enter an environment variable such as $GH_TOKEN, a command such as $(pass my/path/to/ghtoken), or a personal access token. '
		);
		tokenDescription.createEl('a', {
			href: 'https://github.com/settings/tokens/new',
			text: 'Create a token'
		});

		createFormSetting(plugin, containerEl, {
			name: 'GitHub token source',
			description: tokenDescription,
			placeholder: 'Leave blank, or enter $GH_TOKEN or $(pass path)',
			value: settingsValues.token,
			onChange: (val) => (plugin.settings.token = val)
		});

		new Setting(containerEl)
			.setName('Current token source')
			.setDesc(describeTokenSource(settingsValues.token));

		const div = containerEl.createDiv({ cls: 'setting-item' });
		const div1 = div.createDiv({ cls: 'setting-item-info' });
		div1.createEl('strong', { text: 'Repos Manager' });
		const div2 = div.createDiv({ cls: 'settings-item-control' });
		const addRepoBtn = div2.createEl('button', { text: 'Add', cls: 'mod-cta' });

		addRepoBtn.onclick = async () => {
			settingsValues.repos = [...settingsValues.repos, { owner: '', repo: '', code: '' }];
			await plugin.saveSettings();
			this.display();
		};

		settingsValues.repos.forEach((repo, idx) => {
			createFormSetting(plugin, containerEl, {
				name: 'Owner',
				value: repo.owner,
				onChange: (val) => {
					plugin.settings.repos[idx].owner = val.trim();
				}
			});

			createFormSetting(plugin, containerEl, {
				name: 'Repo',
				value: repo.repo,
				onChange: (val) => {
					plugin.settings.repos[idx].repo = val.trim();
					plugin.settings.repos[idx].code = `${plugin.settings.repos[idx].owner}|${val}`;
				}
			});

			const containerRemoveBtn = containerEl.createEl('div', { cls: 'setting-item' });

			const removeRepoBtn = containerRemoveBtn.createEl('button', {
				text: 'Remove',
				cls: ['mod-warning', 'githobs-delete-repo-btn']
			});

			removeRepoBtn.onclick = async () => {
				settingsValues.repos = settingsValues.repos.filter((_, sIdx) => sIdx !== idx);
				await plugin.saveSettings();
				this.display();
			};
		});
	}
}
