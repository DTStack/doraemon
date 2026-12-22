const yaml = require('yaml');
const { Alias, YAMLMap } = require('yaml/types');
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

// metadata 和 version 都可能通过 YAML 别名引用其他节点
function resolveYamlNode(node) {
    return node instanceof Alias ? node.source : node;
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
    const topLevel = document.has('version');
    const fields = topLevel ? document : resolveYamlNode(document.get('metadata', true));
    if (!topLevel && (!(fields instanceof YAMLMap) || !fields.has('version'))) return undefined;

    const version = resolveYamlNode(fields.get('version', true));
    const source = topLevel ? 'SKILL.md 文件头的 version' : 'SKILL.md 文件头的 metadata.version';
    // 旧文件头的描述等字段可能包含未转义的冒号，只拦截影响所选版本的语法错误
    const invalid = document.errors.some((error) => {
        const location = error.source?.range;
        const range = version?.range;
        return !range || !location || (location.start < range[1] && location.end > range[0]);
    });
    if (invalid) throw new Error(`${source} 无法读取，请检查 YAML 格式`);
    return requireVersion(version?.value, source);
}

// 缺少声明时沿用已保存的有效版本，新技能使用兼容默认值
function resolveStoredVersion(declaredVersion, currentVersion) {
    return declaredVersion ?? (isValidVersion(currentVersion) ? currentVersion : DEFAULT_VERSION);
}

module.exports = { DEFAULT_VERSION, isValidVersion, readSkillVersion, resolveStoredVersion };
