import { defineConfig, globalIgnores } from 'eslint/config';
import obsidianmd from 'eslint-plugin-obsidianmd';
import globals from 'globals';

export default defineConfig(
	globalIgnores([
		'node_modules',
		'dist',
		'main.js',
		'esbuild.config.mjs',
		'version-bump.mjs',
		'versions.json',
		'package.json',
		'package-lock.json',
		'tsconfig.json'
	]),
	{
		languageOptions: {
			globals: {
				...globals.browser
			},
			parserOptions: {
				projectService: {
					allowDefaultProject: ['eslint.config.mjs', 'manifest.json']
				},
				tsconfigRootDir: import.meta.dirname,
				extraFileExtensions: ['.json']
			}
		}
	},
	...obsidianmd.configs.recommended,
	{
		rules: {
			'obsidianmd/ui/sentence-case': [
				'error',
				{
					brands: ['GitHub', 'Obsidian', 'GitHobs'],
					acronyms: ['API', 'URL', 'HTTP', 'HTTPS', 'YAML']
				}
			]
		}
	}
);
