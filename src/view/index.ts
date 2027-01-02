import { ItemView, MarkdownView, Notice, Setting, TFile, WorkspaceLeaf } from 'obsidian';
import type GitHobs from '../main';
import { PROPERTIES, writeFrontmatterValue } from '../helper/frontmatter';
import { sanitize } from '../helper/title';
import {
	changeIssueId,
	fetchIssue,
	pullIssue,
	pushIssue,
	readIssueId,
	readRepoCode
} from './actions';
import { GitHubIssueStatus, GithubIssueControlsViewType } from './constants';

export { GithubIssueControlsViewType };

export class GithubIssueControlsView extends ItemView {
	private fetchDate: string | undefined;
	private status: GitHubIssueStatus | undefined;
	private issueId: string | undefined;
	private selectedRepo: string | undefined;

	constructor(
		leaf: WorkspaceLeaf,
		private readonly plugin: GitHobs
	) {
		super(leaf);
	}

	getViewType(): string {
		return GithubIssueControlsViewType;
	}

	getDisplayText(): string {
		return 'GitHub issue controls';
	}

	getIcon(): string {
		return 'github';
	}

	async onOpen(): Promise<void> {
		await this.refresh();
	}

	async refresh(): Promise<void> {
		this.fetchDate = undefined;
		this.status = undefined;
		this.issueId = undefined;
		this.selectedRepo = undefined;
		await this.draw();
	}

	private getActiveMarkdownFile(): TFile | null {
		return this.app.workspace.getActiveViewOfType(MarkdownView)?.file ?? this.app.workspace.getActiveFile();
	}

	private async draw(): Promise<void> {
		this.contentEl.empty();

		const activeFile = this.getActiveMarkdownFile();
		if (!activeFile) {
			return;
		}

		this.issueId = readIssueId(this.app, activeFile);
		this.selectedRepo = readRepoCode(this.app, activeFile);

		if (!this.plugin.settings.token || this.plugin.settings.repos.length === 0) {
			new Setting(this.contentEl).setName('Missing configuration').setHeading();
			new Setting(this.contentEl).setDesc('Add a GitHub token and at least one repository first.');
			new Setting(this.contentEl).addButton((button) =>
				button.setButtonText('Reload').onClick(() => {
					void this.refresh();
				})
			);
			return;
		}

		const repo = this.plugin.settings.repos.find((item) => item.code === this.selectedRepo);
		const issueUrl =
			repo && this.issueId
				? `https://github.com/${repo.owner}/${repo.repo}/issues/${this.issueId}`
				: undefined;

		const header = new Setting(this.contentEl).setName('Issue editor').setHeading();
		if (issueUrl) {
			header.setDesc(
				createIssueLink(sanitize(activeFile.basename), issueUrl)
			);
		}

		new Setting(this.contentEl).setName('Repository').addDropdown((dropdown) => {
			dropdown.addOption('', '');
			for (const item of this.plugin.settings.repos) {
				dropdown.addOption(item.code, item.repo);
			}
			dropdown.setValue(this.selectedRepo ?? '');
			dropdown.onChange(async (value) => {
				this.selectedRepo = value;
				await writeFrontmatterValue(this.app, activeFile, PROPERTIES.repo, value);
			});
		});

		new Setting(this.contentEl)
			.setName('Issue number')
			.addText((text) => {
				text.inputEl.type = 'number';
				text.setValue(this.issueId?.trim() ?? '');
				text.onChange((value) => {
					this.issueId = value;
				});
			})
			.addExtraButton((button) =>
				button
					.setIcon('crosshair')
					.setTooltip('Load issue')
					.onClick(async () => {
						if (!this.issueId) {
							new Notice('Select an issue number.');
							return;
						}
						if (!this.selectedRepo) {
							new Notice('Select a repository.');
							return;
						}
						await changeIssueId(
							this.app,
							this.issueId,
							activeFile,
							this.plugin.settings,
							this.selectedRepo
						);
						await this.draw();
					})
			);

		new Setting(this.contentEl)
			.setName('Fetch')
			.setDesc(this.issueId ? (this.fetchDate ?? '') : 'First push')
			.addButton((button) =>
				button.setButtonText('Fetch').onClick(async () => {
					if (!this.issueId || !this.selectedRepo) {
						return;
					}

					const fetchedIssue = await fetchIssue(
						this.app,
						this.issueId,
						this.plugin.settings,
						activeFile,
						this.selectedRepo
					);
					this.fetchDate = fetchedIssue.date;
					this.status = fetchedIssue.status;
					await this.draw();
				})
			);

		new Setting(this.contentEl)
			.setName('Push')
			.setDesc(this.status === GitHubIssueStatus.CanPush ? 'Local changes can be pushed.' : '')
			.addButton((button) =>
				button.setButtonText('Push').setCta().onClick(async () => {
					if (!this.selectedRepo) {
						new Notice('Select a repository.');
						return;
					}

					await pushIssue(
						this.app,
						this.issueId,
						activeFile,
						this.plugin.settings,
						this.selectedRepo
					);
					this.status = undefined;
					await this.refresh();
				})
			);

		if (this.issueId) {
			new Setting(this.contentEl)
				.setName('Pull')
				.setDesc(this.status === GitHubIssueStatus.CanPull ? 'A newer issue is available.' : '')
				.addButton((button) =>
					button.setButtonText('Pull').onClick(async () => {
						if (!this.issueId || !this.selectedRepo) {
							new Notice('Select a repository.');
							return;
						}

						await pullIssue(
							this.app,
							this.issueId,
							activeFile,
							this.plugin.settings,
							this.selectedRepo
						);
						this.status = undefined;
						await this.refresh();
					})
				);
		}
	}
}

function createIssueLink(label: string, href: string): DocumentFragment {
	const fragment = activeDocument.createDocumentFragment();
	fragment.appendText('Original: ');
	fragment.createEl('a', { text: label, href });
	return fragment;
}
