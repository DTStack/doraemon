const fs = require('node:fs');
const path = require('node:path');
const request = require('request');
const { Logger } = require('egg-logger');
const { homepage, version } = require('./package.json');
const config = require('./env.json');

const sectionTitles = {
    Features: '新功能',
    'Bug Fixes': '问题修复',
    'Performance Improvements': '性能优化',
    'BREAKING CHANGES': '不兼容变更',
};

// 只展示当前版本的更新，避免日志缺失时误发上一版内容
function buildReleaseCard(releaseVersion, changelog, msgSingleUrl) {
    const title = `Doraemon v${releaseVersion} 发布成功 🚀`;
    const lines = [`### ${title}`];
    let matched = false;
    let section = '';
    let count = 0;

    for (const line of changelog.split(/\r?\n/)) {
        // standard-version 的补丁版本和分类标题都使用三级标题
        const release = line.match(/^#{1,3} \[?v?(\d+\.\d+\.\d+[\w.+-]*)/);
        if (release) {
            if (matched) break;
            matched = release[1] === releaseVersion;
            continue;
        }
        if (!matched) continue;

        if (line.startsWith('### ')) {
            section = line.slice(4).trim();
            continue;
        }
        if (!/^[*-] /.test(line)) continue;

        // 省略提交和关联工单链接，完整记录可从按钮查看
        const summary = line
            .slice(2)
            .replace(/^\*\*[^*]+:\*\* /, '')
            .replace(/ \(\[(?:#\d+|[\da-f]+)\]\(https?:\/\/.*/, '');
        if (section) {
            lines.push('', `**${sectionTitles[section] || section}**`, '');
            section = '';
        }
        lines.push(`- ${summary}`);
        count += 1;
        if (count === 5) break;
    }

    return {
        title,
        text: lines.join('\n'),
        btnOrientation: '0',
        singleTitle: '查看更新日志',
        singleURL: msgSingleUrl || `${homepage}/blob/master/CHANGELOG.md`,
    };
}

// 部署目录缺少更新日志时仍发送发布成功通知
function sendReleaseNotification() {
    const logger = new Logger('DingdingBot');
    let changelog = '';
    try {
        changelog = fs.readFileSync(path.join(__dirname, 'CHANGELOG.md'), 'utf8');
    } catch (error) {
        console.warn('读取更新日志失败', error.message);
    }
    const options = {
        headers: { 'Content-Type': 'application/json;charset=utf-8' },
        json: {
            msgtype: 'actionCard',
            actionCard: buildReleaseCard(version, changelog, config.msgSingleUrl),
        },
    };
    for (const webhookUrl of config.webhookUrls || []) {
        // 单个群的 webhook 配置异常时继续通知其他群
        try {
            request.post(webhookUrl, options, (error, response, body) => {
                if (error) {
                    console.error('发送发布通知失败', error.code);
                    return;
                }
                logger.debug(`push msg 发布通知, response: ${JSON.stringify(body)}`);
            });
        } catch (error) {
            console.error('发送发布通知失败', error.code);
        }
    }
}

if (require.main === module) {
    sendReleaseNotification();
}

module.exports = { buildReleaseCard };
