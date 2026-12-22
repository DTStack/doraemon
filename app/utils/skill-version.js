const yaml = require('yaml');
const semver = require('semver');

const DEFAULT_VERSION = '0.0.0';

function isValidVersion(value) {
    return (
        typeof value === 'string' &&
        value.length <= 128 &&
        /^\d/.test(value) &&
        !!semver.valid(value)
    );
}

function requireVersion(value, source) {
    const version = typeof value === 'string' ? value.trim() : value;
    if (!isValidVersion(version)) {
        throw new Error(`${source} 必须是有效的 SemVer 格式（最多 128 个字符）`);
    }
    return version;
}

// 按声明优先级读取版本，命中的值无效时直接报错
function readSkillVersion({ explicitVersion, metadataJson, skillMd }) {
    if (explicitVersion !== undefined) return requireVersion(explicitVersion, 'version');

    if (metadataJson !== undefined) {
        let metadata;
        try {
            metadata = JSON.parse(metadataJson.replace(/^\uFEFF/, ''));
        } catch {
            throw new Error('metadata.json 不是有效的 JSON');
        }
        if (Object.prototype.hasOwnProperty.call(metadata ?? {}, 'version')) {
            return requireVersion(metadata.version, 'metadata.json 的 version');
        }
    }

    const frontmatter = skillMd.match(/^\uFEFF?---[ \t]*\r?\n([\s\S]*?)^---[ \t]*\r?$/m);
    if (!frontmatter || frontmatter.index !== 0) return undefined;
    const document = yaml.parseDocument(frontmatter[1]);
    if (document.errors.length > 0) {
        // 旧技能文件头中的其他字段可能不符合 YAML 语法，未声明版本时继续使用原有回退
        if (document.has('version') || document.hasIn(['metadata', 'version'])) {
            throw new Error(
                'SKILL.md 文件头的 version 或 metadata.version 无法读取，请检查 YAML 格式'
            );
        }
        return undefined;
    }
    const fields = document.toJSON();
    if (Object.prototype.hasOwnProperty.call(fields ?? {}, 'version')) {
        return requireVersion(fields.version, 'SKILL.md 文件头的 version');
    }
    if (Object.prototype.hasOwnProperty.call(fields?.metadata ?? {}, 'version')) {
        return requireVersion(fields.metadata.version, 'SKILL.md 文件头的 metadata.version');
    }
    return undefined;
}

// 缺少声明时沿用已保存的有效版本，新技能使用兼容默认值
function resolveStoredVersion(declaredVersion, currentVersion) {
    return declaredVersion ?? (isValidVersion(currentVersion) ? currentVersion : DEFAULT_VERSION);
}

module.exports = { DEFAULT_VERSION, isValidVersion, readSkillVersion, resolveStoredVersion };
