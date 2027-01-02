import { Plugin, WorkspaceLeaf } from 'obsidian';
import { migrate } from './helper/migrations';
import { GitHobsSettingTab } from './settings-tab';
import { DEFAULT_SETTINGS, GitHobsSettings } from './settings';
import { GithubIssueControlsView, GithubIssueControlsViewType } from './view';

export default class GitHobs extends Plugin {
	settings: GitHobsSettings = DEFAULT_SETTINGS;

	async onload(): Promise<void> {
		await this.loadSettings();

		this.registerView(
			GithubIssueControlsViewType,
			(leaf: WorkspaceLeaf) => new GithubIssueControlsView(leaf, this)
		);

		this.addRibbonIcon('github', 'Manage a GitHub issue', () => {
			void this.activateView();
		});

		this.addCommand({
			id: 'open-github-issue-controls',
			name: 'Open GitHub issue controls',
			callback: () => {
				void this.activateView();
			}
		});

		this.addSettingTab(new GitHobsSettingTab(this.app, this));

		this.registerEvent(
			this.app.workspace.on('file-open', () => {
				void this.refreshOpenViews();
			})
		);
	}

	async activateView(): Promise<void> {
		const existing = this.app.workspace.getLeavesOfType(GithubIssueControlsViewType);
		const existingLeaf = existing[0];
		if (existingLeaf) {
			await this.app.workspace.revealLeaf(existingLeaf);
			return;
		}

		const leaf = this.app.workspace.getRightLeaf(false);
		if (!leaf) {
			return;
		}

		await leaf.setViewState({
			type: GithubIssueControlsViewType,
			active: true
		});

		const opened = this.app.workspace.getLeavesOfType(GithubIssueControlsViewType)[0];
		if (opened) {
			await this.app.workspace.revealLeaf(opened);
		}
	}

	async loadSettings(): Promise<void> {
		const { newSettings, migrationsApplied } = migrate(await this.loadData());
		this.settings = Object.assign({}, DEFAULT_SETTINGS, newSettings);

		if (migrationsApplied) {
			await this.saveSettings();
		}
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	private async refreshOpenViews(): Promise<void> {
		for (const leaf of this.app.workspace.getLeavesOfType(GithubIssueControlsViewType)) {
			const view = leaf.view;
			if (view instanceof GithubIssueControlsView) {
				await view.refresh();
			}
		}
	}
}
