# GitHobs 🦤

### 📝 Use Obsidian as Github issue editor!

A simple plugin to create Github issues directly from Obsidian **with Git logic**. <br>
Be friendly with: 
- 🔄 **fetch**
- ⬇️ **pull**
- ⬆️ **push**

---

# How to use 🤷‍♂️

## 1️⃣ Install plugin 

<img width="100%" alt="githobs install" src="https://github.com/GabAlpha/obsidian-githobs/assets/3099816/38ce74a5-9dab-4c04-b079-a55a54116580">

Browse Community plugins: 
- open _Settings_
- selct _Community plugins_
- click _Browse_ and search **`githobs`**
- _Install_ it and _Enable_ it 

Find us on [Obsidian Plugins](https://obsidian.md/plugins?search=githobs). 

### 🤲 Manual installation
Alternatively, you ca install manually:
- download from the [releases page](https://github.com/GabAlpha/obsidian-githobs/releases/latest/): 
	- **main.js** 
	- **manifest.json**
    - **styles.css**  
- in your Obsidian vaults **.obsidian/plugins/** folder, create **`githobs`** folder
- paste here those 3 files

## 2️⃣ Set up your plugin

<img width="100%" alt="githobs setting" src="https://github.com/GabAlpha/obsidian-githobs/assets/3099816/fc72b722-35e5-4b33-9ed6-dc4b7671088f">

Under the **settings** page, you need to insert those information:
1. a **GitHub token source**. Plugin settings are saved in `.obsidian/plugins/githobs/data.json`, which lives in the vault. A pasted token is stored there in plaintext and may be copied by sync or backups. Plaintext tokens are still supported.
   To keep the secret out of `.obsidian`, store only a reference in the token field:
   - **blank**: automatically use `GH_TOKEN`, then `GITHUB_TOKEN`, then `gh auth token` from the GitHub CLI
   - **environment variable**: `$GH_TOKEN`, `${GITHUB_TOKEN}`, or a bare name such as `MY_GITHUB_TOKEN`
   - **password-manager command**: `$(pass my/path/to/ghtoken)`, `` `pass my/path/to/ghtoken` ``, or `echo $(pass my/path/to/ghtoken)`
   - **plaintext token**: paste a token created [here](https://github.com/settings/tokens). Required scope remains **repo** (repo:status, repo_deployment, public_repo, repo:invite, security_events)

   Resolved tokens stay in memory only. Commands run locally on desktop when GitHobs talks to GitHub. After switching away from a pasted token, clear or replace the field so the old secret is removed from `data.json`.

<img width="50%" alt="Github Token" src="https://github.com/GabAlpha/obsidian-githobs/assets/3099816/7690b706-38d0-4ce0-b05f-6c10ce213db5">

2. the **owner name** of the repository (es. _GabAlpha_)
3. the **repository name** (es. _obsidian-githobs_)

## 3️⃣ Enjoy the plugin

<img width="100%" alt="githobs screen" src="https://github.com/GabAlpha/obsidian-githobs/assets/3099816/7770efc5-13db-4583-9e19-9657144b467a">

Open and **edit your issue** directly from Obsidian. The settings page includes the same how-to.

Create a new "GitHub Issues" folder in your vault (the name does not matter), create a new note, and open the GitHobs sidebar to turn that note into an issue. The note title is the issue title, and the note body is the issue body.

Create a new issue:
1. add a token source and at least one repo in settings
2. create a new "GitHub Issues" folder in your vault (the name does not matter)
3. create a new note and keep it open in the main pane
4. open the GitHobs sidebar with the GitHub ribbon icon
5. choose the repo, leave **Issue number** empty, and **push**
6. GitHobs creates the issue, writes `github_issue` and `github_repo` into the note, and renames the note to the issue title

Open an existing issue in a note:
1. open a markdown note and the sidebar
2. choose the repo
3. enter the GitHub **issue number** and click the crosshair button to pull it into the note
4. **fetch** to compare dates, **pull** to copy GitHub into the note, or **push** to send note edits back to the issue

---

# Support the project ❤️
> [!TIP]
> I'm **[Gabriele](https://github.com/GabAlpha)**, web developer from Milan 🇮🇹 <br>
> Linux & Open Source enthusiast 🎉
> 
> If you like this plugin, feel free to **support the development**... thanks! 🙏 <br>
> 
> <a href="https://www.buymeacoffee.com/gabalpha" target="_blank"><img src="https://github.com/GabAlpha/obsidian-githobs/assets/3099816/1f72f589-59b1-4e57-8c3a-9b5903c6f6f1" width="200" /></a>
> 
> [![gabalpha - obsidian-githobs](https://img.shields.io/static/v1?label=gabalpha&message=obsidian-githobs&color=ffdd04&logo=github)](https://github.com/gabalpha/obsidian-githobs "Go to GitHub repo")
> [![GitHub release](https://img.shields.io/github/release/gabalpha/obsidian-githobs?include_prereleases=&sort=semver&color=ffdd04)](https://github.com/gabalpha/obsidian-githobs/releases/)
> [![License](https://img.shields.io/badge/License-MIT-ffdd04)](https://github.com/gabalpha/obsidian-githobs/blob/main/LICENSE)
> [![stars - obsidian-githobs](https://img.shields.io/github/stars/gabalpha/obsidian-githobs?style=social)](https://github.com/gabalpha/obsidian-githobs)
> [![forks - obsidian-githobs](https://img.shields.io/github/forks/gabalpha/obsidian-githobs?style=social)](https://github.com/gabalpha/obsidian-githobs)
