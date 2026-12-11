# Doraemon 开发和发布流程

#### 本地开发启动

``` javascript
1、 git clone
2、 git checkout - b
3、 yarn
4、 git branch - b //开发分支命名feat_,bug分支hotfix
5、 npm run dev
```

#### 访问链接

``` javascript
http: //127.0.0.1:7001
```

#### 开发数据库

``` javascript
database: 'doraemon_test' //publish database: doraemon
host: ''
port: 3306

表同步
开发阶段所有表变更在测试库doraemon_test
开发结束测试后navicat同步变更到doraemon
```

#### 建表方式

``` javascript
手动建表 //navicat直接操作
```

#### 发布流程

1. 将 `release` 分支合入 `master`，确认本地工作区干净。
2. 在项目根目录运行 `yarn release`，交互选择 `major`、`minor` 或 `patch`，默认选择 `patch`，标签默认使用 `v` 前缀。命令在本地更新 `package.json` 和根目录 `CHANGELOG.md`，生成版本提交和 Git 标签。需预演时运行 `yarn release --dry-run`。
3. 确认版本提交和标签后，手动推送 `master` 和本次标签，再发送版本发布通知。
4. 登录服务所在机器，进入 `/home/app/doraemon`，执行 `git checkout master`、`git pull` 和 `yarn start`。
5. 上线验证通过后，发送版本发布成功通知。

#### Doraemon GIT 工作流

``` javascript
一.分支管理

1. master // 主分支，上线分支
2. dev 开发分支 // 所有临时分支(feat, hotfix)都要合到dev上
3. feat 新特性分支
4. hotfix 常规bug修复分支
5. release 预发布分支

二.Workflow

1. 本次迭代要上的

master
    -> feat/hotfix 
    -> dev & release（ 注： dev和release都要合， 测试用哪个分支都可以） 
    -> 预上线前release终测 
    -> 合到master后运行 yarn release，在本地生成版本提交和 tag

2. 本次迭代不上， 但已经预先开发的

master
    -> feat/hotfix 
    -> dev 
    -> 等到要上的那个版本在合到release
```
