const test = require('node:test');
const assert = require('node:assert/strict');
const { buildReleaseCard } = require('../DingBot');

const changelog = `## [2.2.0](https://example.com/compare)
### Features
* 新版功能
### [2.1.2](https://example.com/compare)
### Features
* 新增搜索 ([#97](https://example.com/issues/97)) ([abc1234](https://example.com/commit/abc1234))
### Bug Fixes
* **skills:** 修复版本号 ([b1b76bf](https://example.com/commit/b1b76bf))
### [2.1.2-beta.0](https://example.com/compare)
### Features
* 预发布功能
`;

test('发布卡片只展示当前版本的分组和摘要，默认跳转到仓库更新日志', () => {
    const card = buildReleaseCard('2.1.2', changelog);
    assert.equal(
        card.text,
        '### Doraemon v2.1.2 发布成功 🚀\n\n**新功能**\n\n- 新增搜索\n\n**问题修复**\n\n- 修复版本号'
    );
    assert.equal(card.singleTitle, '查看更新日志');
    assert.equal(card.singleURL, 'https://github.com/DTStack/doraemon/blob/master/CHANGELOG.md');
});

test('预发布版本精确匹配并保留自定义跳转地址', () => {
    const url = 'https://example.com/releases';
    const card = buildReleaseCard('2.1.2-beta.0', changelog, url);
    assert.equal(card.singleURL, url);
    assert.equal(card.text, '### Doraemon v2.1.2-beta.0 发布成功 🚀\n\n**新功能**\n\n- 预发布功能');
});

test('缺失或空白版本不展示相邻版本的更新', () => {
    for (const log of ['', changelog, `### [2.1.1](https://example.com)\n${changelog}`]) {
        assert.equal(buildReleaseCard('2.1.1', log).text, '### Doraemon v2.1.1 发布成功 🚀');
    }
});

test('较长的更新日志只显示前五条', () => {
    const log = '## 2.2.0\r\n### Features\r\n- 1\r\n- 2\r\n- 3\r\n- 4\r\n- 5\r\n- 6';
    const { text } = buildReleaseCard('2.2.0', log);
    assert.deepEqual(text.match(/^- .+$/gm), ['- 1', '- 2', '- 3', '- 4', '- 5']);
});
