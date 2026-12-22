const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const AdmZip = require('adm-zip');

const skillsModule = require('../app/service/skills');

function createImportService() {
    const service = Object.create(skillsModule.prototype);
    const rows = new Map();
    const model = {
        transaction: async (run) => run({}),
        SkillsItem: {
            findAll: async () => [...rows.values()],
            findOne: async ({ where }) => rows.get(where.slug),
            create: async (payload) => {
                const row = {
                    ...payload,
                    id: rows.size + 1,
                    update: async (patch) => Object.assign(row, patch),
                };
                rows.set(payload.slug, row);
                return row;
            },
        },
        SkillsFile: { destroy: async () => {}, bulkCreate: async () => {} },
    };
    Object.assign(service, {
        app: { model, Sequelize: { Op: {} } },
        ctx: {
            throw(status, message) {
                throw Object.assign(new Error(message), { status });
            },
        },
        ensureStorageReady: async () => {},
        ensureSkillCache: async () => {},
        upsertSourceRecord: async () => ({ id: 1, update: async () => {} }),
        assertSkillNamesUnique: async () => {},
        fetchStarsBySourceRepo: async () => null,
    });
    return service;
}

test('ZIP import keeps individual skill versions and supports a batch override', async (t) => {
    const service = createImportService();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-version-zip-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const filepath = path.join(dir, 'version-test.zip');
    const zip = new AdmZip();
    zip.addFile('alpha/SKILL.md', Buffer.from('---\nname: alpha\nversion: 2.0.0\n---\n'));
    zip.addFile('alpha/metadata.json', Buffer.from('{"version":"1.1.0"}'));
    zip.addFile('alpha/.dt-skillignore', Buffer.from('metadata.json\n'));
    zip.addFile(
        'beta/SKILL.md',
        Buffer.from('---\nname: beta\ndescription: 分类: 示例\nmetadata: { version: 3.0.0 }\n---\n')
    );
    zip.addFile('gamma/SKILL.md', Buffer.from('---\nname: gamma\ndescription: 分类: 示例\n---\n'));
    zip.addFile('gamma/examples/metadata.json', Buffer.from('{"version":"9.9.9"}'));
    zip.writeZip(filepath);

    const file = { filename: 'version-test.zip', filepath };
    const versions = ({ importedSkills }) =>
        Object.fromEntries(
            importedSkills
                .filter((skill) => skill.version)
                .map((skill) => [skill.name, skill.version])
        );

    assert.deepEqual(versions(await service.importSkillFile({}, file)), {
        alpha: '1.1.0',
        beta: '3.0.0',
        gamma: '0.0.0',
    });
    assert.deepEqual(versions(await service.importSkillFile({ version: '4.0.0' }, file)), {
        alpha: '4.0.0',
        beta: '4.0.0',
        gamma: '4.0.0',
    });
    assert.deepEqual(versions(await service.importSkillFile({}, file)), {
        alpha: '1.1.0',
        beta: '3.0.0',
        gamma: '4.0.0',
    });
    await assert.rejects(service.importSkillFile({ version: 'bad' }, file), {
        status: 400,
        message: /SemVer/,
    });
});

test('Git import uses version declarations from each checkout and keeps a valid version on re-import', async () => {
    const service = createImportService();
    const source = 'https://github.com/example/version-test.git';
    let skillMd = '---\nname: git-skill\ndescription: 分类: 示例\nversion: 2.0.0\n---\n';
    service.cloneSourceRepo = async (parsed, dir) => {
        assert.equal(parsed.sourceType, 'github');
        fs.writeFileSync(path.join(dir, 'SKILL.md'), skillMd);
    };

    await service.importSkill({ source });
    const { importedSkills } = await service.importSkill({ source });
    const skill = await service.app.model.SkillsItem.findOne({
        where: { slug: importedSkills[0].slug },
    });
    assert.equal(skill.version, '2.0.0');

    skillMd = '---\nname: git-skill\ndescription: 分类: 示例\n---\nUpdated content';
    await service.importSkill({ source });
    assert.equal(skill.version, '2.0.0');
    assert.equal(skill.skill_md, skillMd);

    skillMd = '---\nname: git-skill\nversion: latest\n---\n';
    await assert.rejects(service.importSkill({ source }), {
        status: 400,
        message: /SKILL.md.*version/,
    });
    assert.equal(skill.version, '2.0.0');
});

test('isLikelyBinary treats invalid UTF-8 as binary so original bytes are preserved', () => {
    const service = Object.create(skillsModule.prototype);

    assert.equal(service.isLikelyBinary(Buffer.from('valid utf8', 'utf8')), false);
    assert.equal(service.isLikelyBinary(Buffer.from([0xff, 0xfe, 0xfd])), true);
    assert.equal(service.isLikelyBinary(Buffer.from([0x61, 0x00, 0x62])), true);
});

test('isLikelyBinary does not reject valid UTF-8 split at the 4096-byte sample boundary', () => {
    const service = Object.create(skillsModule.prototype);
    const prefix = 'a'.repeat(4094);
    const buffer = Buffer.from(`${prefix}答后续内容`, 'utf8');

    assert.equal(buffer.subarray(0, 4096).toString('hex').endsWith('e7ad'), true);
    assert.equal(service.isLikelyBinary(buffer), false);
});

test('getUploadIdentityKey returns preferredName when provided', () => {
    const result = skillsModule.prototype.getUploadIdentityKey(
        [{ name: 'skill-a' }, { name: 'skill-b' }],
        'my-package'
    );
    assert.equal(result, 'my-package');
});

test('getUploadIdentityKey returns empty string when no preferredName', () => {
    const result = skillsModule.prototype.getUploadIdentityKey(
        [{ name: 'skill-b' }, { name: 'skill-a' }],
        ''
    );
    assert.equal(
        result,
        '',
        'Without preferredName, should return empty string to keep package name clean'
    );
});

test('buildUploadSourceMeta with packageName as identityKey produces readable sourceKey', () => {
    const meta = skillsModule.prototype.buildUploadSourceMeta(
        'demo-multi-skill-folders.zip',
        'demo-multi-skill-folders'
    );
    assert.ok(meta.sourceUrl.includes('demo-multi-skill-folders'));
    assert.equal(meta.repoHost, 'upload');
    assert.equal(meta.sourceType, 'upload');
});

test('buildUploadSourceMeta produces clean repoPath with or without packageName', () => {
    const withPackage = skillsModule.prototype.buildUploadSourceMeta(
        'demo-multi-skill-folders.zip',
        'demo-multi-skill-folders'
    );
    const withoutPackage = skillsModule.prototype.buildUploadSourceMeta('skills-batch.zip', '');
    assert.equal(
        withPackage.repoPath,
        'demo-multi-skill-folders',
        'With packageName, repoPath should equal packageName'
    );
    assert.equal(
        withoutPackage.repoPath,
        'skills-batch',
        'Without packageName, repoPath should equal zip filename'
    );
});

test('persistSkillsForSource accepts preferredPackageName parameter', () => {
    const fnStr = skillsModule.prototype.persistSkillsForSource.toString();
    assert.ok(
        fnStr.includes('preferredPackageName'),
        'persistSkillsForSource should have preferredPackageName parameter'
    );
});

test('importSkillFile multi-skill upload uses clean zip filename as package name (BUG)', () => {
    const service = Object.create(skillsModule.prototype);
    service.sanitizeSlugSegment = skillsModule.prototype.sanitizeSlugSegment;
    service.hashString = skillsModule.prototype.hashString;

    // Simulate web upload: no packageName, no skillName (multi-skill requires empty)
    const fileName = 'test-skill-package.zip';
    const packageName = '';
    const skillName = '';
    const identityKey = packageName || skillName; // ''

    // First build: used for buildSkillSlug
    const parsedSource = service.buildUploadSourceMeta(fileName, identityKey);
    assert.equal(
        parsedSource.repoPath,
        'test-skill-package',
        'First build should have clean repoPath from filename'
    );

    // Skill records from discoverSkillDirs + prepareSkillRecord
    const skillRecords = [{ name: 'web-scraper' }, { name: 'api-tester' }];

    // Second build: used for upsertSourceRecord and persistSkillsForSource
    // This is where the bug manifests
    const uploadSourceMeta = service.buildUploadSourceMeta(
        fileName,
        service.getUploadIdentityKey(skillRecords, identityKey)
    );

    // BUG: currently produces 'test-skill-package-api-tester-web-scraper-b0c3619b'
    // EXPECTED: 'test-skill-package' (just the filename, readable)
    assert.equal(
        uploadSourceMeta.repoPath,
        'test-skill-package',
        `Package name should be clean zip filename, got: ${uploadSourceMeta.repoPath}`
    );
});

test('importSkillFile single-skill upload with custom name uses name in repoPath', () => {
    const service = Object.create(skillsModule.prototype);
    service.sanitizeSlugSegment = skillsModule.prototype.sanitizeSlugSegment;
    service.hashString = skillsModule.prototype.hashString;

    const fileName = 'my-skill.zip';
    const skillName = 'custom-skill-name';
    const identityKey = skillName;

    const skillRecords = [{ name: 'custom-skill-name' }];

    const uploadSourceMeta = service.buildUploadSourceMeta(
        fileName,
        service.getUploadIdentityKey(skillRecords, identityKey)
    );

    assert.equal(
        uploadSourceMeta.repoPath,
        'custom-skill-name',
        'Single-skill upload with custom name should use name as repoPath'
    );
});

test('importSkillFile CLI upload with packageName uses packageName as repoPath', () => {
    const service = Object.create(skillsModule.prototype);
    service.sanitizeSlugSegment = skillsModule.prototype.sanitizeSlugSegment;
    service.hashString = skillsModule.prototype.hashString;

    const fileName = 'skills-batch.zip';
    const packageName = 'my-awesome-pack';
    const identityKey = packageName;

    const skillRecords = [{ name: 'skill-a' }, { name: 'skill-b' }];

    const uploadSourceMeta = service.buildUploadSourceMeta(
        fileName,
        service.getUploadIdentityKey(skillRecords, identityKey)
    );

    assert.equal(
        uploadSourceMeta.repoPath,
        'my-awesome-pack',
        'CLI upload with packageName should use packageName as repoPath'
    );
});
