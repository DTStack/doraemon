const { execFileSync, spawnSync } = require('node:child_process');
const inquirer = require('inquirer');

function ensureCleanWorktree() {
    if (execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim()) {
        throw new Error('工作区还有未提交的改动，请提交后再升级版本');
    }
}

async function release() {
    const flags = process.argv.slice(2);
    if (flags.some((flag) => flag !== '--dry-run')) {
        throw new Error('仅支持 --dry-run 参数，请在交互菜单中选择版本');
    }

    // 先检查提交历史和工作区，避免把未完成的改动混入版本提交
    if (spawnSync('git', ['rev-parse', '--verify', 'HEAD'], { stdio: 'ignore' }).status !== 0) {
        throw new Error('仓库还没有初始提交，请先提交项目文件');
    }
    ensureCleanWorktree();

    const { bumpType, prereleaseType, tagPrefix } = await inquirer.prompt([
        {
            type: 'list',
            name: 'bumpType',
            message: '选择版本增量',
            choices: ['major', 'minor', 'patch'],
            default: 'patch',
            loop: false,
        },
        {
            type: 'confirm',
            name: 'isPrerelease',
            message: '是否发布预发布版本',
            default: false,
        },
        {
            type: 'list',
            name: 'prereleaseType',
            message: '选择预发布阶段',
            choices: ['alpha', 'beta'],
            when: ({ isPrerelease }) => isPrerelease,
            loop: false,
        },
        {
            type: 'input',
            name: 'tagPrefix',
            message: 'Git 标签前缀',
            default: 'v',
            filter: (value) => value.trim(),
            validate: (prefix) =>
                (!prefix.startsWith('-') &&
                    spawnSync('git', ['check-ref-format', `refs/tags/${prefix}0.0.0`], {
                        stdio: 'ignore',
                    }).status === 0) ||
                '请输入有效的 Git 标签前缀',
        },
    ]);

    const args = [
        '--release-as',
        bumpType,
        '--tag-prefix',
        tagPrefix,
        '--infile',
        'CHANGELOG.md',
        ...flags,
    ];
    if (prereleaseType) args.push('--prerelease', prereleaseType);

    // 交互期间工作区可能有新改动，写入版本前再检查一次
    ensureCleanWorktree();
    execFileSync(process.execPath, [require.resolve('standard-version/bin/cli.js'), ...args], {
        stdio: 'inherit',
    });
}

release().catch((error) => {
    console.error(error.status ? `升级版本失败，退出码 ${error.status}` : error.message);
    process.exitCode = error.status || 1;
});
