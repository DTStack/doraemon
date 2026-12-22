const test = require('node:test');
const assert = require('node:assert/strict');

const skillFingerprint = require('../contracts/skill-fingerprint');
const goldenVectors = require('../contracts/skill-fingerprint/golden-vectors.v1.json');
const { isValidVersion, readSkillVersion } = require('../app/utils/skill-version');

// Mock app and ctx helpers
function createMockApp(models = {}) {
    return {
        model: Object.assign(
            {
                transaction: async (cb) => cb({}),
            },
            models
        ),
        Sequelize: {
            Op: {
                like: 'like',
                or: 'or',
                lt: 'lt',
                eq: 'eq',
                in: 'in',
                ne: 'ne',
            },
            literal: (v) => v,
        },
        utils: {
            response: (success, data) => ({ success, data }),
        },
    };
}

function createMockCtx(query = {}, params = {}, body = {}, files = []) {
    return {
        query,
        params,
        request: { body, files, headers: {} },
        throw(status, message) {
            const err = new Error(message);
            err.status = status;
            throw err;
        },
        logger: { warn: () => {}, info: () => {} },
        set: () => {},
        status: 200,
        body: null,
    };
}

// Load the service module
const SkillsRegistryService = require('../app/service/skillsRegistry');

// ============================================================
// Phase 2: Foundation Tests (T005)
// ============================================================

test('SkillsRegistryService can be instantiated with mock app and ctx', () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp();
    service.ctx = createMockCtx();
    assert.equal(typeof service.getRegistryMetadata, 'function');
});

// ============================================================
// Phase 3: US1 Discovery Tests (T006-T011)
// ============================================================

test('getRegistryMetadata returns well-known config', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp();
    service.ctx = createMockCtx();

    const meta = await service.getRegistryMetadata('http://10.0.0.8:7001');
    assert.equal(meta.apiBase, 'http://10.0.0.8:7001');
    assert.equal(meta.authBase, null);
    assert.equal(meta.minCliVersion, '0.9.0');
});

test('searchSkills returns flat results with score 1.0', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findAll: async () => [
                {
                    slug: 'react-skill',
                    name: 'React Skill',
                    description: 'React description',
                    version: '1.0.0',
                    stars: 5,
                    updated_at: new Date('2026-05-21T10:00:00Z'),
                },
            ],
        },
    });
    service.ctx = createMockCtx();

    const results = await service.searchSkills('react', 10);
    assert.equal(results.length, 1);
    assert.equal(results[0].slug, 'react-skill');
    assert.equal(results[0].displayName, 'React Skill');
    assert.equal(results[0].summary, 'React description');
    assert.equal(results[0].version, '1.0.0');
    assert.equal(results[0].score, 1.0);
    assert.equal(results[0].updatedAt, new Date('2026-05-21T10:00:00Z').getTime());
    assert.equal(results[0].ownerHandle, null);
    assert.equal(results[0].owner, null);
});

test('searchSkills with empty query returns all skills', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findAll: async () => [],
        },
    });
    service.ctx = createMockCtx();

    const results = await service.searchSkills('', 10);
    assert.equal(results.length, 0);
});

test('listSkills returns items with cursor pagination', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findAll: async () => [
                {
                    id: 2,
                    slug: 'skill-b',
                    name: 'Skill B',
                    description: 'Desc B',
                    version: '1.0.0',
                    tags: '["test"]',
                    stars: 3,
                    downloads: 7,
                    created_at: new Date('2026-05-21T10:00:00Z'),
                    updated_at: new Date('2026-05-21T10:00:00Z'),
                },
                {
                    id: 1,
                    slug: 'skill-a',
                    name: 'Skill A',
                    description: 'Desc A',
                    version: '2.0.0',
                    tags: '[]',
                    stars: 10,
                    downloads: 2,
                    created_at: new Date('2026-05-21T09:00:00Z'),
                    updated_at: new Date('2026-05-21T09:00:00Z'),
                },
            ],
        },
    });
    service.ctx = createMockCtx();

    const data = await service.listSkills(null, 'stars', 2);
    assert.equal(data.items.length, 2);
    assert.ok(Array.isArray(data.items));
    assert.ok('nextCursor' in data);

    const first = data.items[0];
    assert.equal(first.slug, 'skill-b');
    assert.equal(first.displayName, 'Skill B');
    assert.equal(first.summary, 'Desc B');
    assert.deepEqual(first.tags, ['test']);
    assert.deepEqual(first.stats, { stars: 3, downloads: 7 });
    assert.equal(first.createdAt, new Date('2026-05-21T10:00:00Z').getTime());
    assert.equal(first.updatedAt, new Date('2026-05-21T10:00:00Z').getTime());
    assert.deepEqual(first.latestVersion, {
        version: '1.0.0',
        createdAt: new Date('2026-05-21T10:00:00Z').getTime(),
        changelog: '',
        license: null,
    });
});

test('listSkills sort=downloads orders by downloads field (not stars)', async () => {
    const calls = [];
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findAll: async (options) => {
                calls.push(options);
                return [
                    {
                        id: 2,
                        slug: 'hot-skill',
                        name: 'Hot',
                        tags: '[]',
                        stars: 1,
                        downloads: 99,
                        created_at: new Date('2026-05-21T10:00:00Z'),
                        updated_at: new Date('2026-05-21T10:00:00Z'),
                    },
                ];
            },
        },
    });
    service.ctx = createMockCtx();

    const data = await service.listSkills(null, 'downloads', 10);
    assert.deepEqual(calls[0].order, [
        ['downloads', 'DESC'],
        ['id', 'DESC'],
    ]);
    assert.deepEqual(data.items[0].stats, { stars: 1, downloads: 99 });
});

test('listSkills uses a composite cursor that matches newest sorting', async () => {
    const calls = [];
    const rows = [
        {
            id: 9,
            slug: 'skill-b',
            name: 'Skill B',
            tags: '[]',
            stars: 2,
            created_at: new Date('2026-05-21T10:00:00Z'),
            updated_at: new Date('2026-05-21T10:00:00Z'),
        },
        {
            id: 8,
            slug: 'skill-a',
            name: 'Skill A',
            tags: '[]',
            stars: 1,
            created_at: new Date('2026-05-21T10:00:00Z'),
            updated_at: new Date('2026-05-21T10:00:00Z'),
        },
    ];
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findAll: async (options) => {
                calls.push(options);
                return rows;
            },
        },
    });
    service.ctx = createMockCtx();

    const firstPage = await service.listSkills(null, 'newest', 1);
    await service.listSkills(firstPage.nextCursor, 'newest', 1);

    assert.deepEqual(calls[0].order, [
        ['updated_at', 'DESC'],
        ['id', 'DESC'],
    ]);
    assert.deepEqual(calls[1].where.or, [
        { updated_at: { lt: new Date('2026-05-21T10:00:00Z') } },
        {
            updated_at: new Date('2026-05-21T10:00:00Z'),
            id: { lt: 9 },
        },
    ]);
});

test('listSkills uses a composite cursor that matches stars sorting', async () => {
    const calls = [];
    const rows = [
        {
            id: 7,
            slug: 'skill-b',
            name: 'Skill B',
            tags: '[]',
            stars: 12,
            created_at: new Date('2026-05-21T10:00:00Z'),
            updated_at: new Date('2026-05-21T10:00:00Z'),
        },
        {
            id: 6,
            slug: 'skill-a',
            name: 'Skill A',
            tags: '[]',
            stars: 12,
            created_at: new Date('2026-05-21T09:00:00Z'),
            updated_at: new Date('2026-05-21T09:00:00Z'),
        },
    ];
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findAll: async (options) => {
                calls.push(options);
                return rows;
            },
        },
    });
    service.ctx = createMockCtx();

    const firstPage = await service.listSkills(null, 'stars', 1);
    await service.listSkills(firstPage.nextCursor, 'stars', 1);

    assert.deepEqual(calls[0].order, [
        ['stars', 'DESC'],
        ['id', 'DESC'],
    ]);
    assert.deepEqual(calls[1].where.or, [
        { stars: { lt: 12 } },
        {
            stars: 12,
            id: { lt: 7 },
        },
    ]);
});

test('getSkillDetail returns full skill object', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => ({
                slug: 'my-skill',
                name: 'My Skill',
                description: 'A test skill',
                version: '1.2.3',
                tags: '["test"]',
                stars: 42,
                downloads: 11,
                created_at: new Date('2026-05-21T10:00:00Z'),
                updated_at: new Date('2026-05-21T10:00:00Z'),
            }),
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    const data = await service.getSkillDetail('my-skill');
    assert.ok(data);
    assert.equal(data.skill.slug, 'my-skill');
    assert.equal(data.skill.displayName, 'My Skill');
    assert.equal(data.skill.summary, 'A test skill');
    assert.equal(data.skill.version, '1.2.3');
    assert.deepEqual(data.skill.tags, ['test']);
    assert.deepEqual(data.skill.stats, { stars: 42, downloads: 11 });
    assert.equal(data.skill.createdAt, new Date('2026-05-21T10:00:00Z').getTime());
    assert.equal(data.skill.updatedAt, new Date('2026-05-21T10:00:00Z').getTime());
    assert.equal(data.skill.fingerprint, null);
    // fingerprint is only on skill (single-slot current content)
    assert.deepEqual(data.latestVersion, {
        version: '1.2.3',
        createdAt: new Date('2026-05-21T10:00:00Z').getTime(),
        changelog: '',
        license: null,
    });
    assert.equal(data.owner, null);
    assert.equal(data.moderation, null);
});

test('getSkillDetail returns null for missing skill', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => null,
        },
    });
    service.ctx = createMockCtx();

    const data = await service.getSkillDetail('nonexistent');
    assert.equal(data, null);
});

test('getSkillDetail returns children for a package skill', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => ({
                slug: 'my-pack',
                name: 'My Pack',
                description: 'A package',
                version: '1.0.0',
                tags: '[]',
                stars: 5,
                is_package: 1,
                created_at: new Date('2026-05-21T10:00:00Z'),
                updated_at: new Date('2026-05-21T10:00:00Z'),
            }),
            findAll: async (options) => {
                if (options.where.parent_slug === 'my-pack') {
                    return [
                        {
                            id: 2,
                            slug: 'sub-a',
                            name: 'Sub A',
                            description: 'Sub desc',
                            version: '1.0.0',
                            tags: '[]',
                            stars: 3,
                            is_package: 0,
                            parent_slug: 'my-pack',
                            created_at: new Date('2026-05-21T10:00:00Z'),
                            updated_at: new Date('2026-05-21T10:00:00Z'),
                        },
                    ];
                }
                return [];
            },
        },
    });
    service.ctx = createMockCtx();

    const data = await service.getSkillDetail('my-pack');
    assert.ok(data);
    assert.equal(data.skill.isPackage, true);
    assert.equal(data.skill.children.length, 1);
    assert.equal(data.skill.children[0].slug, 'sub-a');
    assert.equal(data.skill.children[0].displayName, 'Sub A');
});

test('listSkillVersions returns single version list', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => ({
                slug: 'my-skill',
                version: '1.0.0',
                updated_at: new Date('2026-05-21T10:00:00Z'),
            }),
        },
    });
    service.ctx = createMockCtx();

    const data = await service.listSkillVersions('my-skill');
    assert.ok(data);
    assert.equal(data.items.length, 1);
    assert.equal(data.items[0].version, '1.0.0');
    assert.equal(data.items[0].createdAt, new Date('2026-05-21T10:00:00Z').getTime());
    assert.equal(data.items[0].changelog, '');
    assert.equal(data.items[0].changelogSource, null);
    assert.equal(data.nextCursor, null);
});

test('getSkillVersionDetail returns version for matching current version', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => ({
                slug: 'my-skill',
                name: 'My Skill',
                version: '1.0.0',
                updated_at: new Date('2026-05-21T10:00:00Z'),
            }),
        },
    });
    service.ctx = createMockCtx();

    const data = await service.getSkillVersionDetail('my-skill', '1.0.0');
    assert.ok(data);
    assert.equal(data.version.version, '1.0.0');
    assert.equal(data.version.createdAt, new Date('2026-05-21T10:00:00Z').getTime());
    assert.equal(data.version.changelog, '');
    assert.equal(data.version.changelogSource, null);
    assert.equal(data.version.license, null);
    assert.equal(data.skill.slug, 'my-skill');
    assert.equal(data.skill.displayName, 'My Skill');
});

test('getSkillVersionDetail returns null for non-matching version', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => ({
                slug: 'my-skill',
                name: 'My Skill',
                version: '1.0.0',
                updated_at: new Date(),
            }),
        },
    });
    service.ctx = createMockCtx();

    const data = await service.getSkillVersionDetail('my-skill', '2.0.0');
    assert.equal(data, null);
});

// ============================================================
// Phase 4: US2 Download Tests (T019-T020)
// ============================================================

test('getSkillFileContent returns file content', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => ({ id: 1, slug: 'my-skill' }),
        },
        SkillsFile: {
            findOne: async () => ({
                file_path: 'SKILL.md',
                content: '# Hello',
                is_binary: 0,
            }),
        },
    });
    service.ctx = createMockCtx();

    const data = await service.getSkillFileContent('my-skill', 'SKILL.md');
    assert.ok(data);
    assert.equal(data.content, '# Hello');
    assert.equal(data.path, 'SKILL.md');
});

test('getSkillFileContent returns null for missing file', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => ({ id: 1, slug: 'my-skill' }),
        },
        SkillsFile: {
            findOne: async () => null,
        },
    });
    service.ctx = createMockCtx();

    const data = await service.getSkillFileContent('my-skill', 'MISSING.md');
    assert.equal(data, null);
});

test('buildSkillZip returns zip buffer', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => ({ id: 1, slug: 'my-skill', version: '1.0.0' }),
        },
        SkillsFile: {
            findAll: async () => [{ file_path: 'SKILL.md', content: '# Hello', is_binary: 0 }],
        },
    });
    service.ctx = createMockCtx();

    const result = await service.buildSkillZip('my-skill');
    assert.ok(result);
    assert.equal(result.slug, 'my-skill');
    assert.ok(result.fileName.includes('my-skill'));
    assert.ok(Buffer.isBuffer(result.content));
    assert.ok(result.content.length > 0);
});

test('buildSkillZip packages skill package nested structure when is_package is 1', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async (options) => {
                if (options.where.slug === 'my-skills-pack') {
                    return { id: 100, slug: 'my-skills-pack', is_package: 1, version: '1.0.0' };
                }
                return null;
            },
            findAll: async (options) => {
                if (options.where.parent_slug === 'my-skills-pack') {
                    return [
                        { id: 101, name: 'sub-skill-1', slug: 'sub-1' },
                        { id: 102, name: 'sub-skill-2', slug: 'sub-2' },
                    ];
                }
                return [];
            },
        },
        SkillsFile: {
            findAll: async (options) => {
                if (options.where.skill_id === 101) {
                    return [{ file_path: 'README.md', content: 'c3ViLTE=', is_binary: 0 }];
                }
                if (options.where.skill_id === 102) {
                    return [{ file_path: 'index.js', content: 'c3ViLTI=', is_binary: 0 }];
                }
                return [];
            },
        },
    });
    service.ctx = createMockCtx();

    const result = await service.buildSkillZip('my-skills-pack');
    assert.ok(result);
    assert.equal(result.slug, 'my-skills-pack');
    assert.ok(result.fileName.includes('my-skills-pack'));
    assert.ok(Buffer.isBuffer(result.content));

    const AdmZip = require('adm-zip');
    const zip = new AdmZip(result.content);
    const entries = zip.getEntries().map((e) => e.entryName);

    assert.ok(entries.includes('my-skills-pack/sub-skill-1/README.md'));
    assert.ok(entries.includes('my-skills-pack/sub-skill-2/index.js'));
});

// ============================================================
// Phase 5: US3 Publish Tests (T024)
// ============================================================

test('skill version accepts valid SemVer', () => {
    assert.equal(isValidVersion('1.0.0'), true);
    assert.equal(isValidVersion('0.1.0'), true);
    assert.equal(isValidVersion('1.2.3-alpha'), true);
    assert.equal(isValidVersion('1.2.3+build.1'), true);
});

test('skill version rejects invalid SemVer', () => {
    for (const value of ['v1.0.0', '1.0', '1.0.0.0', '1.0.0-01', '1.0.0-a..b', '']) {
        assert.equal(isValidVersion(value), false, value);
    }
});

test('skill version resolves explicit, root metadata, top-level and nested declarations in order', () => {
    const skillMd = '---\nversion: "2.0.0" # Current\nmetadata: { version: 3.0.0 }\n---';
    const metadataJson = '{"version":"1.1.0"}';
    assert.equal(readSkillVersion({ explicitVersion: '0.0.0', metadataJson, skillMd }), '0.0.0');
    assert.equal(readSkillVersion({ metadataJson, skillMd }), '1.1.0');
    assert.equal(readSkillVersion({ metadataJson: '{}', skillMd }), '2.0.0');
    assert.equal(
        readSkillVersion({ skillMd: '---\r\nmetadata:\r\n  version: 3.0.0\r\n---\r\n' }),
        '3.0.0'
    );
    assert.equal(
        readSkillVersion({
            skillMd: '---\ninfo: &info { version: 3.1.0 }\nmetadata: *info\n---\n',
        }),
        '3.1.0'
    );
    assert.equal(readSkillVersion({ skillMd: '# No version\nversion: 2.0.0' }), undefined);
    assert.throws(
        () => readSkillVersion({ metadataJson: '{"version":null}', skillMd }),
        /metadata.json 的 version/
    );
    assert.throws(
        () => readSkillVersion({ skillMd: '---\nversion: ""\nmetadata: { version: 3.0.0 }\n---' }),
        /文件头的 version/
    );
});

test('legacy description syntax does not override version priority or validation', () => {
    const readVersion = (declaration) =>
        readSkillVersion({
            skillMd: `---\nname: legacy\ndescription: 分类: 示例\n${declaration}\n---\n`,
        });
    assert.equal(readVersion('version: 1.1.0\nmetadata: { version: 2.0.0 }'), '1.1.0');
    assert.equal(readVersion('metadata:\n  version: "2.0.0"'), '2.0.0');
    assert.equal(readVersion('info: &info { version: 3.0.0 }\nmetadata: *info'), '3.0.0');
    assert.equal(readVersion('release: &release 4.0.0\nversion: *release'), '4.0.0');
    assert.throws(
        () => readVersion('version: latest\nmetadata: { version: 2.0.0 }'),
        /version.*SemVer/
    );
    assert.throws(() => readVersion('metadata: { version: latest }'), /metadata.version.*SemVer/);
    assert.throws(() => readVersion('version: "1.1.0'), /version.*YAML/);
    assert.throws(() => readVersion('version: 1.1.0\nversion: 2.0.0'), /version.*YAML/);
});

test('legacy frontmatter remains compatible without a version declaration', () => {
    assert.equal(
        readSkillVersion({ skillMd: '---\nname: legacy\ndescription: 分类: 示例\n---\n' }),
        undefined
    );
    assert.equal(
        readSkillVersion({
            skillMd: '---\ndescription: 分类: 示例\nexamples:\n  version: 9.9.9\n---\n',
        }),
        undefined
    );
    assert.throws(
        () => readSkillVersion({ skillMd: '---\nname: legacy\nmetadata: { version: [\n---\n' }),
        /metadata.version.*YAML/
    );
});

test('isBinaryBuffer detects invalid UTF-8 content', () => {
    const service = Object.create(SkillsRegistryService.prototype);

    assert.equal(service.isBinaryBuffer(Buffer.from('valid utf8', 'utf8')), false);
    assert.equal(service.isBinaryBuffer(Buffer.from([0xff, 0xfe, 0xfd])), true);
    assert.equal(service.isBinaryBuffer(Buffer.from([0x61, 0x00, 0x62])), true);
});

test('isBinaryBuffer does not reject valid UTF-8 split at the 4096-byte sample boundary', () => {
    const service = Object.create(SkillsRegistryService.prototype);
    // 4094 ASCII + multi-byte 答 would be truncated mid-sequence if we only decoded 4096 bytes.
    const prefix = 'a'.repeat(4094);
    const buffer = Buffer.from(`${prefix}答后续内容 fan-out：已就绪`, 'utf8');
    assert.equal(buffer.subarray(0, 4096).toString('hex').endsWith('e7ad'), true);
    assert.equal(service.isBinaryBuffer(buffer), false);
});

test('publishSkill rejects missing SKILL.md', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: { findOne: async () => null },
        SkillsSource: {
            findOne: async () => null,
            create: async () => ({ id: 1 }),
            findOrCreate: async () => [{ id: 1 }],
        },
    });
    service.ctx = createMockCtx();
    service.ctx.throw = (status, message) => {
        const err = new Error(message);
        err.status = status;
        throw err;
    };

    await assert.rejects(
        () =>
            service.publishSkill({ slug: 'test', displayName: 'Test', version: '1.0.0' }, [
                { filepath: 'readme.md', content: 'hi' },
            ]),
        /SKILL.md/
    );
});

test('publishSkill returns ok: true and string skillId and versionId', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => null,
            create: async (data) => ({ id: 123, ...data, update: async () => {} }),
        },
        SkillsSource: {
            findOne: async () => ({ id: 1 }),
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            create: async () => ({}),
            update: async () => ({}),
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    const result = await service.publishSkill(
        { slug: 'test-skill', displayName: 'Test Skill', version: '1.0.0' },
        [{ filepath: 'SKILL.md', content: 'test content' }]
    );

    assert.equal(result.ok, true);
    assert.equal(typeof result.skillId, 'string');
    assert.equal(result.versionId, 'v1.0.0');
    assert.equal(typeof result.fingerprint, 'string');
    assert.equal(result.unchanged, false);
});

test('publishSkill rejects invalid category', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp();
    service.ctx = createMockCtx();
    service.ctx.throw = (status, message) => {
        const err = new Error(message);
        err.status = status;
        throw err;
    };

    await assert.rejects(
        () =>
            service.publishSkill(
                {
                    slug: 'bad-cat',
                    displayName: 'Bad',
                    category: 'not-a-real-category',
                },
                [{ filepath: 'SKILL.md', content: '# x\n' }]
            ),
        /category 无效/
    );
});

test('publishSkill accepts missing version (defaults to 0.0.0)', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => null,
            create: async (data) => ({ id: 124, ...data, update: async () => {} }),
        },
        SkillsSource: {
            findOne: async () => ({ id: 1 }),
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            create: async () => ({}),
            update: async () => ({}),
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    const result = await service.publishSkill(
        { slug: 'hash-skill', displayName: 'Hash Skill', category: '工程效率' },
        [{ filepath: 'SKILL.md', content: '---\nname: hash-skill\ndescription: 分类: 示例\n---\n' }]
    );

    assert.equal(result.ok, true);
    assert.equal(result.versionId, 'v0.0.0');
    assert.equal(typeof result.fingerprint, 'string');
});

test('publishSkill corrects the legacy placeholder without rewriting files and preserves versions on content updates', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    const skillMd = '# Versioned skill\n';
    const metadataJson = '{"version":"1.1.0"}';
    const skillRow = {
        id: 125,
        is_delete: 0,
        version: '0.0.0',
        description: 'Versioned skill',
        update: async (values) => Object.assign(skillRow, values),
    };
    const stored = [
        { file_path: 'SKILL.md', content: skillMd, is_binary: 0 },
        { file_path: 'metadata.json', content: metadataJson, is_binary: 0 },
    ];
    const files = [
        { filename: 'SKILL.md', content: skillMd },
        { filename: 'metadata.json', content: metadataJson },
    ];
    let fileReplacements = 0;
    service.app = createMockApp({
        SkillsItem: { findOne: async () => skillRow },
        SkillsSource: { findOrCreate: async () => [{ id: 1 }] },
        SkillsFile: {
            findAll: async () => stored,
            update: async () => {
                fileReplacements += 1;
                stored.length = 0;
            },
            create: async (file) => stored.push(file),
        },
    });
    service.ctx = createMockCtx();
    const payload = { slug: 'versioned-skill', displayName: 'Versioned', version: '0.0.0' };
    const corrected = await service.publishSkill(payload, files);
    assert.equal(corrected.versionId, 'v1.1.0');
    assert.equal(corrected.versionChanged, true);
    assert.equal(corrected.unchanged, false);
    assert.equal(skillRow.version, '1.1.0');
    assert.equal(fileReplacements, 0);

    const repeated = await service.publishSkill(payload, files);
    assert.equal(repeated.unchanged, true);
    assert.equal(repeated.fingerprint, corrected.fingerprint);

    const replacement = [{ filename: 'SKILL.md', content: '# Content changed' }];
    const updated = await service.publishSkill(payload, replacement);
    assert.equal(updated.versionId, 'v1.1.0');
    assert.equal(skillRow.version, '1.1.0');
    assert.notEqual(updated.fingerprint, corrected.fingerprint);
    assert.equal(fileReplacements, 1);

    const reset = await service.publishSkill({ ...payload, versionExplicit: true }, replacement);
    assert.equal(reset.versionId, 'v0.0.0');
    assert.equal(reset.versionChanged, true);
    assert.equal(skillRow.version, '0.0.0');
    assert.equal(fileReplacements, 1);
});

test('publishSkill re-publish without category keeps existing category', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    const updatePayloads = [];
    const skillRow = {
        id: 51,
        slug: 'keep-cat',
        name: 'Keep Cat',
        version: '0.0.0',
        category: '安全',
        is_delete: 0,
        update: async (data) => {
            updatePayloads.push(data);
            Object.assign(skillRow, data);
        },
    };
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => skillRow,
        },
        SkillsSource: {
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            findAll: async () => [
                {
                    file_path: 'SKILL.md',
                    content: '# old\n',
                    is_binary: 0,
                },
            ],
            create: async () => ({}),
            update: async () => ({}),
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    const result = await service.publishSkill({ slug: 'keep-cat', displayName: 'Keep Cat' }, [
        { filepath: 'SKILL.md', content: '# new content\n' },
    ]);

    assert.equal(result.ok, true);
    assert.equal(result.unchanged, false);
    const mainUpdate = updatePayloads.find((p) => Object.prototype.hasOwnProperty.call(p, 'name'));
    assert.ok(mainUpdate, 'skill.update should run the main re-publish payload');
    assert.equal(mainUpdate.category, '安全');
});

test('publishSkill updates installKey-aliased skill without creating new slug', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    const updatePayloads = [];
    const createCalls = [];
    const longSlug = 'upload-weekly-report-weekly-report-7bfcdc00-default-weekly-report';
    const skillRow = {
        id: 91,
        slug: longSlug,
        name: 'weekly-report',
        description: 'old market copy',
        version: '0.0.0',
        category: '其他',
        is_delete: 0,
        update: async (data) => {
            updatePayloads.push(data);
            Object.assign(skillRow, data);
        },
    };
    service.app = createMockApp({
        SkillsItem: {
            findOne: async (options) => {
                const whereSlug = options?.where?.slug;
                if (whereSlug === 'weekly-report') return null;
                if (whereSlug === longSlug) return skillRow;
                return null;
            },
            create: async (data) => {
                createCalls.push(data);
                return { id: 999, ...data, update: async () => {} };
            },
        },
        SkillsSource: {
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            findAll: async () => [
                {
                    file_path: 'SKILL.md',
                    content: '# old\n',
                    is_binary: 0,
                },
            ],
            create: async () => ({}),
            update: async () => ({}),
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };
    service.ctx.service = {
        skills: {
            ensureSkillCache: async () => ({
                byInstallKey: new Map([
                    ['weekly-report', { slug: longSlug, installKey: 'weekly-report' }],
                ]),
            }),
        },
    };

    const result = await service.publishSkill(
        { slug: 'weekly-report', displayName: 'weekly-report' },
        [
            {
                filename: 'SKILL.md',
                content: '---\nname: weekly-report\ndescription: from frontmatter\n---\n\n# Body\n',
            },
        ]
    );

    assert.equal(result.ok, true);
    assert.equal(result.unchanged, false);
    assert.equal(createCalls.length, 0, 'must not create a second skill row');
    assert.ok(updatePayloads.length > 0, 'must update existing aliased skill');
    assert.equal(skillRow.slug, longSlug, 'remote primary slug must stay unchanged');
    // Content-changing publish without payload.description → keep existing market card
    assert.equal(skillRow.description, 'old market copy');
});

test('publishSkill uses payload.filePaths to preserve nested directories', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    const createdFiles = [];
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => null,
            create: async (data) => ({
                id: 90,
                ...data,
                update: async (fields) => Object.assign(data, fields),
            }),
        },
        SkillsSource: {
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            findAll: async () => [],
            create: async (row) => {
                createdFiles.push(row);
                return row;
            },
            update: async () => ({}),
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    // Multipart often delivers basename-only filenames; filePaths restores nesting.
    const result = await service.publishSkill(
        {
            slug: 'nested-skill',
            displayName: 'nested-skill',
            filePaths: ['SKILL.md', 'agents/openai.yaml'],
        },
        [
            { filename: 'SKILL.md', content: '# nested\n' },
            { filename: 'openai.yaml', content: 'interface: {}\n' },
        ]
    );

    assert.equal(result.ok, true);
    assert.equal(result.unchanged, false);
    const paths = createdFiles.map((f) => f.file_path).sort();
    assert.deepEqual(paths, ['SKILL.md', 'agents/openai.yaml']);
});

test('publishSkill rejects filePaths length mismatch', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: { findOne: async () => null, create: async () => ({ id: 1 }) },
        SkillsSource: { findOrCreate: async () => [{ id: 1 }] },
        SkillsFile: { findAll: async () => [], create: async () => ({}), update: async () => ({}) },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    await assert.rejects(
        () =>
            service.publishSkill(
                {
                    slug: 'bad-paths',
                    displayName: 'bad-paths',
                    filePaths: ['SKILL.md'],
                },
                [
                    { filename: 'SKILL.md', content: '# a\n' },
                    { filename: 'extra.md', content: '# b\n' },
                ]
            ),
        (err) => err.status === 400 && /filePaths 数量/.test(err.message)
    );
});

test('publishSkill rejects non-array filePaths', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: { findOne: async () => null, create: async () => ({ id: 1 }) },
        SkillsSource: { findOrCreate: async () => [{ id: 1 }] },
        SkillsFile: { findAll: async () => [], create: async () => ({}), update: async () => ({}) },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    await assert.rejects(
        () =>
            service.publishSkill(
                {
                    slug: 'bad-type',
                    displayName: 'bad-type',
                    filePaths: 'SKILL.md',
                },
                [{ filename: 'SKILL.md', content: '# a\n' }]
            ),
        (err) => err.status === 400 && /filePaths 必须是字符串数组/.test(err.message)
    );
});

test('publishSkill rejects filePaths with path traversal', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: { findOne: async () => null, create: async () => ({ id: 1 }) },
        SkillsSource: { findOrCreate: async () => [{ id: 1 }] },
        SkillsFile: { findAll: async () => [], create: async () => ({}), update: async () => ({}) },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    await assert.rejects(
        () =>
            service.publishSkill(
                {
                    slug: 'evil-path',
                    displayName: 'evil-path',
                    filePaths: ['SKILL.md', '../etc/passwd'],
                },
                [
                    { filename: 'SKILL.md', content: '# a\n' },
                    { filename: 'passwd', content: 'x\n' },
                ]
            ),
        (err) => err.status === 400 && /非法文件路径/.test(err.message)
    );
});

test('publishSkill create without description uses SKILL.md frontmatter', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    let created = null;
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => null,
            create: async (data) => {
                created = {
                    id: 60,
                    ...data,
                    update: async () => {},
                };
                return created;
            },
        },
        SkillsSource: {
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            findAll: async () => [],
            create: async () => ({}),
            update: async () => ({}),
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    const skillMd =
        '---\nname: zentao-api\ndescription: 通过禅道 HTTP API 获取 Bug 详情。\n---\n\n# Body\n';
    const result = await service.publishSkill(
        { slug: 'from-fm', displayName: 'from-fm', category: '前端' },
        [{ filename: 'SKILL.md', content: skillMd }]
    );

    assert.equal(result.ok, true);
    assert.equal(created.description, '通过禅道 HTTP API 获取 Bug 详情。');
});

test('publishSkill re-publish without description keeps existing market card', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    const updatePayloads = [];
    const skillRow = {
        id: 52,
        slug: 'keep-desc',
        name: 'Keep Desc',
        description: 'original card summary',
        version: '0.0.0',
        category: '通用',
        is_delete: 0,
        update: async (data) => {
            updatePayloads.push(data);
            Object.assign(skillRow, data);
        },
    };
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => skillRow,
        },
        SkillsSource: {
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            findAll: async () => [
                {
                    file_path: 'SKILL.md',
                    content: '# old\n',
                    is_binary: 0,
                },
            ],
            create: async () => ({}),
            update: async () => ({}),
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    // CLI-shaped payload: no description field → keep market card (sticky override).
    const result = await service.publishSkill({ slug: 'keep-desc', displayName: 'Keep Desc' }, [
        {
            filepath: 'SKILL.md',
            content: '---\nname: keep-desc\ndescription: refreshed from package\n---\n\n# new\n',
        },
    ]);

    assert.equal(result.ok, true);
    assert.equal(result.unchanged, false);
    const mainUpdate = updatePayloads.find((p) => Object.prototype.hasOwnProperty.call(p, 'name'));
    assert.ok(mainUpdate, 'skill.update should run the main re-publish payload');
    assert.equal(mainUpdate.description, 'original card summary');
    assert.equal(skillRow.description, 'original card summary');
});

test('publishSkill re-publish without description backfills empty card from SKILL.md', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    const updatePayloads = [];
    const skillRow = {
        id: 56,
        slug: 'empty-desc',
        name: 'Empty Desc',
        description: '',
        version: '0.0.0',
        category: '通用',
        is_delete: 0,
        update: async (data) => {
            updatePayloads.push(data);
            Object.assign(skillRow, data);
        },
    };
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => skillRow,
        },
        SkillsSource: {
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            findAll: async () => [
                {
                    file_path: 'SKILL.md',
                    content: '# old\n',
                    is_binary: 0,
                },
            ],
            create: async () => ({}),
            update: async () => ({}),
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    const result = await service.publishSkill({ slug: 'empty-desc', displayName: 'Empty Desc' }, [
        {
            filepath: 'SKILL.md',
            content: '---\nname: empty-desc\ndescription: filled from package\n---\n\n# new\n',
        },
    ]);

    assert.equal(result.ok, true);
    assert.equal(result.unchanged, false);
    const mainUpdate = updatePayloads.find((p) => Object.prototype.hasOwnProperty.call(p, 'name'));
    assert.ok(mainUpdate);
    assert.equal(mainUpdate.description, 'filled from package');
    assert.equal(skillRow.description, 'filled from package');
});

test('publishSkill re-publish with description updates description', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    const updatePayloads = [];
    const skillRow = {
        id: 53,
        slug: 'set-desc',
        name: 'Set Desc',
        description: 'old summary',
        version: '0.0.0',
        is_delete: 0,
        update: async (data) => {
            updatePayloads.push(data);
            Object.assign(skillRow, data);
        },
    };
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => skillRow,
        },
        SkillsSource: {
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            findAll: async () => [
                {
                    file_path: 'SKILL.md',
                    content: '# old\n',
                    is_binary: 0,
                },
            ],
            create: async () => ({}),
            update: async () => ({}),
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    const result = await service.publishSkill(
        { slug: 'set-desc', displayName: 'Set Desc', description: '  new summary  ' },
        [{ filepath: 'SKILL.md', content: '# new content\n' }]
    );

    assert.equal(result.ok, true);
    assert.equal(result.unchanged, false);
    const mainUpdate = updatePayloads.find((p) => Object.prototype.hasOwnProperty.call(p, 'name'));
    assert.ok(mainUpdate);
    assert.equal(mainUpdate.description, 'new summary');
    assert.equal(skillRow.description, 'new summary');
});

test('publishSkill same content backfills empty card from SKILL.md', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    let metaUpdate = null;
    const skillMd = '---\nname: backfill\ndescription: card should fill\n---\n\n# Title\n';
    const skillRow = {
        id: 55,
        slug: 'backfill-desc',
        name: 'Backfill',
        description: '',
        version: '0.0.0',
        is_delete: 0,
        update: async (payload) => {
            metaUpdate = payload;
            Object.assign(skillRow, payload);
        },
    };
    const files = [
        {
            file_path: 'SKILL.md',
            content: skillMd,
            is_binary: 0,
        },
    ];
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => skillRow,
        },
        SkillsSource: {
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            findAll: async () => files,
            create: async () => {
                throw new Error('should not create on no-op');
            },
            update: async () => {
                throw new Error('should not soft-delete on no-op');
            },
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    const result = await service.publishSkill({ slug: 'backfill-desc', displayName: 'Backfill' }, [
        { filepath: 'SKILL.md', content: skillMd },
    ]);

    assert.equal(result.ok, true);
    assert.equal(result.unchanged, true);
    assert.deepEqual(metaUpdate, { description: 'card should fill' });
    assert.equal(skillRow.description, 'card should fill');
});

test('publishSkill same content is unchanged no-op', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    const skillRow = {
        id: 50,
        slug: 'same-skill',
        name: 'Same',
        version: '0.0.0',
        is_delete: 0,
        update: async () => {
            throw new Error('should not update when content unchanged and no contributor');
        },
    };
    const files = [
        {
            file_path: 'SKILL.md',
            content: '# same\n',
            is_binary: 0,
        },
    ];
    let findAllOptions = null;
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => skillRow,
        },
        SkillsSource: {
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            findAll: async (options) => {
                findAllOptions = options;
                return files;
            },
            create: async () => {
                throw new Error('should not create on no-op');
            },
            update: async () => {
                throw new Error('should not soft-delete on no-op');
            },
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    const result = await service.publishSkill({ slug: 'same-skill', displayName: 'Same' }, [
        { filepath: 'SKILL.md', content: '# same\n' },
    ]);

    assert.equal(result.ok, true);
    assert.equal(result.unchanged, true);
    assert.equal(typeof result.fingerprint, 'string');
    // Fingerprint read must join the publish transaction (mock tx is {}).
    assert.ok(findAllOptions);
    assert.ok(Object.prototype.hasOwnProperty.call(findAllOptions, 'transaction'));
});

test('publishSkill same content still updates contributor when provided', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    let metaUpdate = null;
    const skillRow = {
        id: 51,
        slug: 'same-contrib',
        name: 'Same',
        version: '0.0.0',
        is_delete: 0,
        contributor: '旧署名',
        update: async (payload) => {
            metaUpdate = payload;
        },
    };
    const files = [
        {
            file_path: 'SKILL.md',
            content: '# same\n',
            is_binary: 0,
        },
    ];
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => skillRow,
        },
        SkillsSource: {
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            findAll: async () => files,
            create: async () => {
                throw new Error('should not create on content no-op');
            },
            update: async () => {
                throw new Error('should not soft-delete on content no-op');
            },
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    const result = await service.publishSkill(
        {
            slug: 'same-contrib',
            displayName: 'Same',
            contributor: '新署名',
        },
        [{ filepath: 'SKILL.md', content: '# same\n' }]
    );

    assert.equal(result.ok, true);
    assert.equal(result.unchanged, true);
    assert.deepEqual(metaUpdate, { contributor: '新署名' });
});

test('publishSkill stores contributor on create when payload includes it', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    let createdPayload = null;
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => null,
            create: async (data) => {
                createdPayload = data;
                return { id: 201, ...data, update: async () => {} };
            },
        },
        SkillsSource: {
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            create: async () => ({}),
            update: async () => ({}),
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    const result = await service.publishSkill(
        {
            slug: 'with-contributor',
            displayName: 'With Contributor',
            version: '1.0.0',
            contributor: '  张三  ',
        },
        [{ filepath: 'SKILL.md', content: '# c\n' }]
    );

    assert.equal(result.ok, true);
    assert.equal(createdPayload.contributor, '张三');
});

test('publishSkill does not set contributor on create when payload omits it', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    let createdPayload = null;
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => null,
            create: async (data) => {
                createdPayload = data;
                return { id: 202, ...data, update: async () => {} };
            },
        },
        SkillsSource: {
            findOrCreate: async () => [{ id: 1 }],
        },
        SkillsFile: {
            create: async () => ({}),
            update: async () => ({}),
        },
    });
    service.ctx = createMockCtx();
    service.ctx.logger = { warn: () => {}, info: () => {}, error: () => {} };

    await service.publishSkill(
        { slug: 'no-contributor', displayName: 'No Contributor', version: '1.0.0' },
        [{ filepath: 'SKILL.md', content: '# n\n' }]
    );

    assert.equal(Object.prototype.hasOwnProperty.call(createdPayload, 'contributor'), false);
});

test('publishSkill rejects contributor longer than 50 characters', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp();
    service.ctx = createMockCtx();
    service.ctx.throw = (status, message) => {
        const err = new Error(message);
        err.status = status;
        throw err;
    };

    await assert.rejects(
        () =>
            service.publishSkill(
                {
                    slug: 'long-contributor',
                    displayName: 'Long',
                    contributor: 'x'.repeat(51),
                },
                [{ filepath: 'SKILL.md', content: '# x\n' }]
            ),
        /贡献者不能超过 50/
    );
});

// ============================================================
// Phase 6: US4 Resolve Tests (T028)
// ============================================================

test('computeSkillFingerprint returns consistent hex string', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsFile: {
            findAll: async () => [
                { file_path: 'a.md', content: 'hello', is_binary: 0 },
                { file_path: 'b.md', content: 'world', is_binary: 0 },
            ],
        },
    });
    service.ctx = createMockCtx();

    const fp1 = await service.computeSkillFingerprint(1);
    const fp2 = await service.computeSkillFingerprint(1);
    assert.equal(typeof fp1, 'string');
    assert.equal(fp1.length, 64);
    assert.equal(fp1, fp2);
});

test('computeSkillFingerprint matches shared golden vectors', async () => {
    const testCase = goldenVectors.cases.find((entry) => entry.name === 'basic-markdown-pair');
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsFile: {
            findAll: async () => [
                ...(testCase.ignoreFiles || []).map((file) => ({
                    file_path: file.path,
                    content: file.content,
                    is_binary: 0,
                })),
                ...testCase.files.map((file) => ({
                    file_path: file.path,
                    content: file.content,
                    is_binary: file.isBinary ? 1 : 0,
                })),
            ],
        },
    });
    service.ctx = createMockCtx();

    const fingerprint = await service.computeSkillFingerprint(1);
    assert.equal(fingerprint, testCase.fingerprint);
});

test('computeSkillFingerprint uses the same text-file set as the CLI', async () => {
    const testCase = goldenVectors.cases.find((entry) => entry.name === 'text-file-set-filtering');
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsFile: {
            findAll: async () => [
                ...(testCase.ignoreFiles || []).map((file) => ({
                    file_path: file.path,
                    content: file.content,
                    is_binary: 0,
                })),
                ...testCase.files.map((file) => ({
                    file_path: file.path,
                    content: file.content,
                    is_binary: file.isBinary ? 1 : 0,
                })),
            ],
        },
    });
    service.ctx = createMockCtx();

    const fingerprint = await service.computeSkillFingerprint(1);
    assert.equal(fingerprint, skillFingerprint.fingerprintFromGoldenCase(testCase));
});

test('computeSkillFingerprint applies stored ignore files like the CLI', async () => {
    const testCase = goldenVectors.cases.find((entry) => entry.name === 'stored-ignore-files');
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsFile: {
            findAll: async () => [
                ...(testCase.ignoreFiles || []).map((file) => ({
                    file_path: file.path,
                    content: file.content,
                    is_binary: 0,
                })),
                ...testCase.files.map((file) => ({
                    file_path: file.path,
                    content: file.content,
                    is_binary: file.isBinary ? 1 : 0,
                })),
            ],
        },
    });
    service.ctx = createMockCtx();

    const fingerprint = await service.computeSkillFingerprint(1);
    assert.equal(fingerprint, skillFingerprint.fingerprintFromGoldenCase(testCase));
});

test('resolveFingerprint returns match and latestVersion for matching fingerprint', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => ({ id: 1, slug: 'skill-a', version: '1.0.0' }),
        },
        SkillsFile: {
            findAll: async () => [{ file_path: 'SKILL.md', content: 'test', is_binary: 0 }],
        },
    });
    service.ctx = createMockCtx();

    const fp = await service.computeSkillFingerprint(1);
    const result = await service.resolveFingerprint('skill-a', fp);
    assert.ok(result);
    assert.deepEqual(result.match, { version: '1.0.0', fingerprint: fp });
    assert.deepEqual(result.latestVersion, { version: '1.0.0', fingerprint: fp });
});

test('resolveFingerprint returns null match for unmatched fingerprint but valid slug', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => ({ id: 1, slug: 'skill-a', version: '1.0.0' }),
        },
        SkillsFile: {
            findAll: async () => [{ file_path: 'SKILL.md', content: 'test', is_binary: 0 }],
        },
    });
    service.ctx = createMockCtx();

    const fp = await service.computeSkillFingerprint(1);
    const result = await service.resolveFingerprint('skill-a', 'wrong_hash');
    assert.ok(result);
    assert.equal(result.match, null);
    assert.deepEqual(result.latestVersion, { version: '1.0.0', fingerprint: fp });
});

test('resolveFingerprint returns null values for missing slug', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => null,
        },
    });
    service.ctx = createMockCtx();

    const result = await service.resolveFingerprint('nonexistent', 'any_hash');
    assert.ok(result);
    assert.equal(result.match, null);
    assert.equal(result.latestVersion, null);
});

// ============================================================
// Phase 7: US5 Management Tests (T032-T033)
// ============================================================

test('deleteSkill sets is_delete to 1', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    const skill = { update: async (data) => Object.assign(skill, data) };
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => skill,
        },
    });
    service.ctx = createMockCtx();

    const result = await service.deleteSkill('my-skill');
    assert.equal(result.ok, true);
    assert.equal(skill.is_delete, 1);
});

test('undeleteSkill sets is_delete to 0', async () => {
    const service = Object.create(SkillsRegistryService.prototype);
    const skill = { is_delete: 1, update: async (data) => Object.assign(skill, data) };
    service.app = createMockApp({
        SkillsItem: {
            findOne: async () => skill,
        },
    });
    service.ctx = createMockCtx();

    const result = await service.undeleteSkill('my-skill');
    assert.equal(result.ok, true);
    assert.equal(skill.is_delete, 0);
});

// ============================================================
// Controller Tests
// ============================================================

test('SkillsRegistryController returns flat JSON (no wrapper)', async () => {
    const SkillsRegistryController = require('../app/controller/skillsRegistry');
    const controller = Object.create(SkillsRegistryController.prototype);
    controller.ctx = createMockCtx();
    controller.ctx.service = {
        skillsRegistry: {
            getRegistryMetadata: async () => ({ apiBase: '/api/v1' }),
        },
    };

    await controller.registryMetadata();
    assert.deepEqual(controller.ctx.body, { apiBase: '/api/v1' });
});
