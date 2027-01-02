import { App, PluginSettingTab, type SettingDefinitionItem } from 'obsidian';
import type GitHobs from './main';
import { repoCode } from './settings';
import { AddRepoModal } from './ui/add-repo-modal';

export class GitHobsSettingTab extends PluginSettingTab {
	plugin: GitHobs;

	constructor(app: App, plugin: GitHobs) {
		super(app, plugin);
		this.plugin = plugin;
	}

	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: 'GitHub token',
				desc: tokenDescription(),
				control: {
					type: 'secret',
					key: 'token'
				}
			},
			{
				type: 'list',
				heading: 'Repositories',
				emptyState: 'No repositories added yet.',
				addItem: {
					name: 'Add repository',
					action: () => {
						new AddRepoModal(this.app, async (repo) => {
							this.plugin.settings.repos = [...this.plugin.settings.repos, repo];
							await this.plugin.saveSettings();
							this.update();
						}).open();
					}
				},
				onDelete: (index) => {
					this.plugin.settings.repos = this.plugin.settings.repos.filter(
						(_, repoIndex) => repoIndex !== index
					);
					void this.plugin.saveSettings().then(() => {
						this.update();
					});
				},
				items: this.plugin.settings.repos.map((repo, index) => ({
					type: 'page' as const,
					id: `repo-${index}`,
					name:
						repo.owner && repo.repo
							? `${repo.owner}/${repo.repo}`
							: `Repository ${index + 1}`,
					items: [
						{
							name: 'Owner',
							render: (setting) => {
								setting.addText((text) =>
									text.setValue(repo.owner).onChange(async (value) => {
										repo.owner = value.trim();
										repo.code = repoCode(repo.owner, repo.repo);
										await this.plugin.saveSettings();
									})
								);
							}
						},
						{
							name: 'Repository',
							render: (setting) => {
								setting.addText((text) =>
									text.setValue(repo.repo).onChange(async (value) => {
										repo.repo = value.trim();
										repo.code = repoCode(repo.owner, repo.repo);
										await this.plugin.saveSettings();
									})
								);
							}
						}
					]
				}))
			}
		];
	}
}

function tokenDescription(): DocumentFragment {
	const fragment = activeDocument.createDocumentFragment();
	fragment.appendText('Add a GitHub token. Alternately, ');
	fragment.createEl('a', {
		href: 'https://github.com/settings/tokens/new',
		text: 'Create one'
	});
	fragment.appendText('. The repo scope is required.');
	return fragment;
}
