import { App, Modal, Setting } from 'obsidian';
import { Repo, repoCode } from '../settings';

export class AddRepoModal extends Modal {
	private owner = '';
	private repo = '';

	constructor(
		app: App,
		private readonly onSubmit: (repo: Repo) => Promise<void>
	) {
		super(app);
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.empty();
		this.setTitle('Add repository');

		new Setting(contentEl).setName('Owner').addText((text) =>
			text.setPlaceholder('Owner').onChange((value) => {
				this.owner = value.trim();
			})
		);

		new Setting(contentEl).setName('Repository').addText((text) =>
			text.setPlaceholder('Repository').onChange((value) => {
				this.repo = value.trim();
			})
		);

		new Setting(contentEl).addButton((button) =>
			button
				.setButtonText('Add')
				.setCta()
				.onClick(async () => {
					if (!this.owner || !this.repo) {
						return;
					}

					await this.onSubmit({
						owner: this.owner,
						repo: this.repo,
						code: repoCode(this.owner, this.repo)
					});
					this.close();
				})
		);
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
