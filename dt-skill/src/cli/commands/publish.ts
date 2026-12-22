import AdmZip from 'adm-zip';
import { lstat, readdir, readFile, stat } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import semver from 'semver';

import { apiRequest, apiRequestForm } from '../../http.js';
import {
    ApiRoutes,
    ApiV1PublishResponseSchema,
    ApiV1SkillResponseSchema,
    normalizeClawScanNote,
} from '../../schema/index.js';
import { hashSkillFiles, listPublishFiles } from '../../skills.js';
import { resolvePublishContributor } from '../gitContributor.js';
import { searchMultiselect } from '../prompts/search-multiselect.js';
import { getRegistry } from '../registry.js';
import { findSkillFolders } from '../scanSkills.js';
import { SKILL_CATEGORY_OPTIONS, SKILL_CATEGORY_SET } from '../skillCategories.js';
import { sanitizeSlug } from '../slug.js';
import type { GlobalOpts } from '../types.js';
import {
    createSpinner,
    fail,
    formatError,
    isInteractive,
    promptConfirm,
    selectCategory,
} from '../ui.js';

/** Re-export shared market category list (contracts/skill-categories). */
export { SKILL_CATEGORY_OPTIONS };

/**
 * Resolve contributor from cwd git user.name (Decision: local publish only).
 * Logs when set; silent when unset; fails when name exceeds server length limit.
 */
function resolveContributorForPublish(): string | null {
    try {
        const contributor = resolvePublishContributor(process.cwd());
        if (contributor) {
            console.log(`contributor: ${contributor} (from git user.name)`);
        }
        return contributor;
    } catch (error) {
        fail(formatError(error));
    }
}

export type PublishOptions = {
    slug?: string;
    name?: string;
    owner?: string;
    version?: string;
    changelog?: string;
    tags?: string;
    forkOf?: string;
    clawscanNote?: string;
    migrateOwner?: boolean;
    all?: boolean;
    category?: string;
    /**
     * Optional market card summary.
     * Omit: create uses SKILL.md; re-publish keeps existing card (empty → SKILL.md backfill).
     */
    description?: string;
    yes?: boolean;
};

function isValidPublishVersion(version: unknown): version is string {
    return (
        typeof version === 'string' &&
        /^\d/.test(version) &&
        version.length <= 128 &&
        !!semver.valid(version)
    );
}

export async function cmdPublish(
    opts: GlobalOpts,
    folderArg: string | string[],
    options: PublishOptions
) {
    const version = options.version?.trim();
    if (version !== undefined && !isValidPublishVersion(version)) {
        fail('--version must be valid semver (up to 128 characters)');
    }
    options = { ...options, version };

    const folders = (Array.isArray(folderArg) ? folderArg : [folderArg]).filter(Boolean);
    if (folders.length === 0) fail('Path required');

    if (folders.length === 1) {
        await cmdPublishOne(opts, folders[0] as string, options);
        return;
    }

    await cmdPublishMany(opts, folders, options);
}

async function cmdPublishOne(opts: GlobalOpts, folderArg: string, options: PublishOptions) {
    // Resolve folder path against the project base (parent of the canonical
    // .agents workdir), falling back to cwd so relative paths work from anywhere.
    const folder = folderArg ? await resolveFolderPath(dirname(opts.workdir), folderArg) : null;
    if (!folder) fail('Path required');
    const folderStat = await stat(folder).catch(() => null);
    if (!folderStat || !folderStat.isDirectory()) fail('Path must be a folder');
    if (await looksLikePluginFolder(folder)) {
        fail('This folder looks like a code plugin, not a skill. Use a folder with SKILL.md.');
    }

    // Detect batch mode: if folder does NOT contain SKILL.md directly,
    // but contains subdirectories with SKILL.md, switch to batch upload
    const directSkillMd = await stat(join(folder, 'SKILL.md')).catch(() => null);
    if (!directSkillMd?.isFile()) {
        const skillFolders = await findSkillFolders(folder);
        if (skillFolders.length > 0) {
            return cmdPublishBatch(opts, folder, skillFolders, options);
        }
    }

    await publishSingleSkill(opts, folder, options);
}

async function cmdPublishMany(opts: GlobalOpts, folderArgs: string[], options: PublishOptions) {
    if (
        options.slug ||
        options.name ||
        options.forkOf ||
        options.description ||
        options.migrateOwner
    ) {
        fail('--slug/--name/--fork-of/--description/--migrate-owner require a single skill path');
    }

    const expanded: Array<{ folder: string; slug: string }> = [];
    const seen = new Set<string>();
    for (const f of folderArgs) {
        const folder = await resolveFolderPath(dirname(opts.workdir), f);
        const folderStat = await stat(folder).catch(() => null);
        if (!folderStat || !folderStat.isDirectory()) {
            fail(`Path must be a folder: ${f}`);
        }
        if (await looksLikePluginFolder(folder)) {
            fail('This folder looks like a code plugin, not a skill. Use a folder with SKILL.md.');
        }
        const found = await findSkillFolders(folder);
        for (const sf of found) {
            if (seen.has(sf.slug)) continue;
            seen.add(sf.slug);
            expanded.push({ folder: sf.folder, slug: sf.slug });
        }
    }
    if (expanded.length === 0) {
        fail('No skills found in the given paths');
    }

    // 批量发布前校验共用分类，避免逐个报相同错误
    const category = options.category?.trim() || '';
    if (category && !SKILL_CATEGORY_SET.has(category)) {
        fail(`--category must be one of: ${SKILL_CATEGORY_OPTIONS.join(', ')}`);
    }

    const contributor = resolveContributorForPublish();

    let published = 0;
    let unchanged = 0;
    const failed: Array<{ slug: string; error: string }> = [];
    for (const sf of expanded) {
        try {
            const outcome = await publishSingleSkill(opts, sf.folder, options, contributor);
            if (outcome === 'unchanged') unchanged += 1;
            else published += 1;
        } catch (error) {
            failed.push({ slug: sf.slug, error: formatError(error) });
        }
    }

    console.log('');
    console.log(
        `Upload summary: ${published} published, ${unchanged} up to date, ${failed.length} failed`
    );
    for (const f of failed) {
        console.log(`  failed ${f.slug}: ${f.error}`);
    }
    if (failed.length > 0) {
        fail(`Failed to upload ${failed.length} skill(s)`);
    }
}

async function publishSingleSkill(
    opts: GlobalOpts,
    folder: string,
    options: PublishOptions,
    contributorOverride?: string | null
): Promise<'published' | 'unchanged'> {
    // Single skill mode (existing logic)
    const registry = await getRegistry(opts, { cache: true });
    const contributor =
        contributorOverride !== undefined ? contributorOverride : resolveContributorForPublish();

    // Requested identity from folder / --slug. May be rewritten to remote slug if registry
    // already has this skill under another primary key (installKey alias / legacy upload-*).
    const requestedSlug = options.slug ?? sanitizeSlug(basename(folder));
    let slug = requestedSlug;
    // Display name follows folder name as-is (no Title Case / 大驼峰转换).
    const displayName = options.name?.trim() || basename(folder);
    const ownerHandle = options.owner?.trim().replace(/^@+/, '');
    const changelog = options.changelog ?? '';
    let clawScanNote: string | undefined;
    try {
        clawScanNote = normalizeClawScanNote(options.clawscanNote);
    } catch (error) {
        fail(formatError(error));
    }
    const tagsValue = options.tags ?? 'latest';
    const tags = tagsValue
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);

    const forkOfRaw = options.forkOf?.trim();
    const forkOf = forkOfRaw ? parseForkOf(forkOfRaw) : undefined;

    if (!slug) fail('--slug required');
    if (!displayName) fail('--name required');

    // Optional market override. Omit → server fills from SKILL.md on create / empty card only.
    const descriptionOption = options.description;
    const hasDescription = typeof descriptionOption === 'string';
    const description = hasDescription ? descriptionOption.trim() : undefined;

    // Detect whether slug already exists on registry (first publish needs category).
    // GET resolves installKey aliases — if remote slug differs, keep it (do not create a second skill).
    let existingCategory: string | null = null;
    let existingFingerprint: string | null = null;
    let skillExists = false;
    try {
        const existing = await apiRequest(
            registry,
            { method: 'GET', path: `${ApiRoutes.skills}/${encodeURIComponent(requestedSlug)}` },
            ApiV1SkillResponseSchema
        );
        skillExists = Boolean(existing?.skill);
        if (existing?.skill?.category) existingCategory = String(existing.skill.category);
        // Canonical: skill.fingerprint only (single-slot current content)
        existingFingerprint = existing?.skill?.fingerprint ?? null;
        const remoteSlug = String(existing?.skill?.slug || '').trim();
        if (skillExists && remoteSlug && remoteSlug !== requestedSlug) {
            console.log(
                `Remote skill already exists as "${remoteSlug}" (matched "${requestedSlug}"); keeping remote slug on overwrite.`
            );
            slug = remoteSlug;
        }
    } catch {
        skillExists = false;
    }

    let category = options.category?.trim() || '';
    if (category && !SKILL_CATEGORY_SET.has(category)) {
        fail(`--category must be one of: ${SKILL_CATEGORY_OPTIONS.join(', ')}`);
    }
    if (!skillExists && !category) {
        if (isInteractive()) {
            const picked = await selectCategory(SKILL_CATEGORY_OPTIONS);
            if (!picked) fail('Category required for first publish');
            category = picked;
        } else {
            fail('First publish requires --category <category> in non-interactive mode');
        }
    }
    if (skillExists && !category && existingCategory) {
        category = existingCategory;
    }

    const spinner = createSpinner(`Preparing ${slug}`);
    try {
        const filesOnDisk = await ensureRootManifestFile(folder, await listPublishFiles(folder));
        if (filesOnDisk.length === 0) fail('No files found');
        if (
            !filesOnDisk.some((file) => {
                const lower = file.relPath.toLowerCase();
                return lower === 'skill.md' || lower === 'skills.md';
            })
        ) {
            fail('SKILL.md required');
        }

        // Confirm overwrite only when remote exists AND content hash differs (Decision 18).
        const localFingerprint = hashSkillFiles(
            filesOnDisk.map((file) => ({
                relPath: file.relPath,
                bytes: file.bytes,
            }))
        ).fingerprint;
        const contentChanged =
            skillExists && Boolean(existingFingerprint) && localFingerprint !== existingFingerprint;
        if (contentChanged && isInteractive() && !options.yes) {
            spinner.stop();
            const ok = await promptConfirm(
                `Skill "${slug}" exists and content changed. Overwrite remote?`
            );
            if (!ok) {
                console.log('Publish cancelled');
                return 'unchanged';
            }
            spinner.start(`Publishing ${slug}`);
        }

        // Explicit paths: multipart filename often strips directories (agents/foo → foo).
        const filePaths = filesOnDisk.map((file) => file.relPath);
        const version =
            options.version ??
            (filePaths.includes('metadata.json')
                ? undefined
                : await readExcludedMetadataVersion(folder));

        const form = new FormData();
        form.set(
            'payload',
            JSON.stringify({
                slug,
                displayName,
                ...(ownerHandle ? { ownerHandle } : {}),
                ...(options.migrateOwner ? { migrateOwner: true } : {}),
                ...(version !== undefined ? { version, versionExplicit: true } : {}),
                changelog,
                ...(clawScanNote ? { clawScanNote } : {}),
                acceptLicenseTerms: true,
                tags,
                ...(category ? { category } : {}),
                ...(forkOf ? { forkOf } : {}),
                ...(contributor ? { contributor } : {}),
                ...(hasDescription ? { description: description ?? '' } : {}),
                filePaths,
            })
        );

        let index = 0;
        for (const file of filesOnDisk) {
            index += 1;
            spinner.text = `Uploading ${file.relPath} (${index}/${filesOnDisk.length})`;
            const blob = new Blob([Buffer.from(file.bytes)], {
                type: file.contentType ?? 'text/plain',
            });
            // Keep basename in multipart filename; real path is in payload.filePaths[i].
            form.append('files', blob, basename(file.relPath));
        }

        spinner.text = `Publishing ${slug}`;
        const result = await apiRequestForm(
            registry,
            { method: 'POST', path: ApiRoutes.skills, form },
            ApiV1PublishResponseSchema
        );

        if (result.versionChanged) {
            spinner.succeed(
                `OK. Updated version of ${slug} to ${result.versionId} (files unchanged)`
            );
            return 'published';
        }
        if (result.unchanged) {
            spinner.succeed(
                `OK. Already up to date ${slug}${
                    result.fingerprint ? ` (${result.fingerprint.slice(0, 12)}…)` : ''
                }`
            );
            return 'unchanged';
        } else {
            spinner.succeed(
                `OK. Published ${slug}${
                    result.fingerprint ? ` hash=${result.fingerprint.slice(0, 12)}…` : ''
                } (${result.versionId})`
            );
            return 'published';
        }
    } catch (error) {
        spinner.fail(formatError(error));
        throw error;
    }
}

// 根元数据被忽略时只读取版本值，文件及其他字段仍不随单目录上传
async function readExcludedMetadataVersion(folder: string) {
    const metadataPath = join(folder, 'metadata.json');
    const entry = await lstat(metadataPath).catch((error: NodeJS.ErrnoException) => {
        if (error.code === 'ENOENT') return null;
        throw error;
    });
    if (!entry?.isFile()) return undefined;

    const content = await readFile(metadataPath, 'utf8');
    let metadata: { version?: unknown } | null;
    try {
        metadata = JSON.parse(content.replace(/^\uFEFF/, ''));
    } catch {
        fail('metadata.json 不是有效的 JSON');
    }
    if (!Object.prototype.hasOwnProperty.call(metadata ?? {}, 'version')) return undefined;
    const version =
        typeof metadata?.version === 'string' ? metadata.version.trim() : metadata?.version;
    if (!isValidPublishVersion(version)) {
        fail('metadata.json 的 version 必须是有效的 SemVer 格式（最多 128 个字符）');
    }
    return version;
}

async function ensureRootManifestFile(
    folder: string,
    files: Awaited<ReturnType<typeof listPublishFiles>>
) {
    if (
        files.some((file) => {
            const lower = file.relPath.toLowerCase();
            return lower === 'skill.md' || lower === 'skills.md';
        })
    ) {
        return files;
    }

    const entries = await readdir(folder, { withFileTypes: true }).catch(() => []);
    const manifest = entries.find((entry) => {
        const lower = entry.name.toLowerCase();
        return entry.isFile() && (lower === 'skill.md' || lower === 'skills.md');
    });
    if (!manifest) return files;

    return [
        ...files,
        {
            relPath: manifest.name,
            bytes: new Uint8Array(await readFile(join(folder, manifest.name))),
            contentType: 'text/markdown',
        },
    ];
}

async function looksLikePluginFolder(folder: string) {
    const checks = [
        join(folder, 'openclaw.plugin.json'),
        join(folder, 'package.json'),
        join(folder, '.codex-plugin', 'plugin.json'),
        join(folder, '.claude-plugin', 'plugin.json'),
        join(folder, '.cursor-plugin', 'plugin.json'),
    ];
    const stats = await Promise.all(checks.map((candidate) => stat(candidate).catch(() => null)));
    if (stats[0]?.isFile() || stats[2]?.isFile() || stats[3]?.isFile() || stats[4]?.isFile()) {
        return true;
    }
    if (!stats[1]?.isFile()) {
        return false;
    }
    try {
        const raw = JSON.parse(await readFile(checks[1], 'utf8')) as { openclaw?: unknown };
        return Boolean(
            raw && typeof raw === 'object' && raw.openclaw && typeof raw.openclaw === 'object'
        );
    } catch {
        return false;
    }
}

function parseForkOf(value: string) {
    const trimmed = value.trim();
    const [slugRaw, versionRaw] = trimmed.split('@');
    const slug = (slugRaw ?? '').trim().toLowerCase();
    if (!slug) fail('--fork-of must be <slug> or <slug@version>');
    const version = (versionRaw ?? '').trim();
    if (version && !semver.valid(version)) fail('--fork-of version must be valid semver');
    return { slug, version: version || undefined };
}

export async function cmdPublishBatch(
    opts: GlobalOpts,
    folder: string,
    discoveredSkills: Array<{ folder: string; slug: string; displayName: string }>,
    options: {
        all?: boolean;
        category?: string;
        tags?: string;
        name?: string;
        version?: string;
    }
) {
    const registry = await getRegistry(opts, { cache: true });
    const contributor = resolveContributorForPublish();

    let selectedSkills = discoveredSkills;

    // Interactive selection when not --all and terminal supports interaction
    if (!options.all && isInteractive()) {
        const items = discoveredSkills.map((s) => ({
            value: s.slug,
            label: s.displayName,
            hint: s.folder.split('/').pop() ?? '',
        }));
        const selected = await searchMultiselect({
            message: `Select skills to publish (${discoveredSkills.length} found):`,
            items,
            initialSelected: discoveredSkills.map((s) => s.slug),
            required: true,
        });

        if (typeof selected === 'symbol') {
            console.log('Upload cancelled');
            return;
        }

        const selectedSlugs = selected as string[];
        selectedSkills = discoveredSkills.filter((s) => selectedSlugs.includes(s.slug));

        if (selectedSkills.length === 0) {
            console.log('No skills selected');
            return;
        }
    }

    // Derive package name from folder basename (e.g. "demo-multi-skill-folders")
    const packageBaseName = options.name?.trim() || basename(folder);
    const zipFileName = `${packageBaseName}.zip`;

    // Pack selected skills into a ZIP
    const spinner = createSpinner(`Packing ${selectedSkills.length} skill(s) into ZIP`);
    const zip = new AdmZip();

    for (const skill of selectedSkills) {
        zip.addLocalFolder(skill.folder, skill.slug);
    }

    const zipBuffer = zip.toBuffer();
    spinner.text = `Uploading ${selectedSkills.length} skill(s) as ${zipFileName}`;

    // Upload via /api/skills/import-file
    try {
        const form = new FormData();
        const blob = new Blob([zipBuffer], { type: 'application/zip' });
        form.set('file', blob, zipFileName);
        if (packageBaseName) form.set('packageName', packageBaseName);
        if (options.category) form.set('category', options.category);
        if (options.tags) form.set('tags', options.tags);
        if (options.version !== undefined) form.set('version', options.version);
        if (contributor) form.set('contributor', contributor);

        const result = await apiRequestForm<{
            success: boolean;
            data: {
                importedCount: number;
                refreshedCount: number;
                importedSkills: Array<{ slug: string; name: string; version?: string }>;
            };
        }>(registry, {
            method: 'POST',
            path: '/api/skills/import-file',
            form,
        });

        const data = result.data;
        spinner.succeed(
            `✓ Uploaded ${data.importedCount} skill(s)` +
                (data.importedCount > 1 ? ` (package created)` : '')
        );

        for (const skill of data.importedSkills) {
            console.log(
                `  - ${skill.name} (${skill.slug})${skill.version ? ` v${skill.version}` : ''}`
            );
        }
    } catch (error) {
        spinner.fail(formatError(error));
        throw error;
    }
}

/**
 * Resolve folder argument: try workdir-relative first, then cwd-relative.
 * This ensures `dt-skill publish ./my-folder` works regardless of whether
 * workdir points to a clawdbot workspace or cwd.
 */
async function resolveFolderPath(workdir: string, folderArg: string): Promise<string> {
    const fromWorkdir = resolve(workdir, folderArg);
    const workdirStat = await stat(fromWorkdir).catch(() => null);
    if (workdirStat?.isDirectory()) return fromWorkdir;

    const fromCwd = resolve(process.cwd(), folderArg);
    const cwdStat = await stat(fromCwd).catch(() => null);
    if (cwdStat?.isDirectory()) return fromCwd;

    // Return the workdir-relative path so the original "Path must be a folder" error fires
    return fromWorkdir;
}
