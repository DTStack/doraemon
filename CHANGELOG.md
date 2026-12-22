# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [2.1.2](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v2.1.1...v2.1.2) (2026-12-22)


### Bug Fixes

* **skills:** keep legacy version parsing compatible ([b1b76bf](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b1b76bff82700786f7f3fa0e68d59e5b697bfcee))
* **skills:** preserve declared versions on publish ([c65cf89](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/c65cf8928111c4d909a7b8c708ccb6cfb554f4e9))
* **skills:** read valid versions from legacy frontmatter ([6f9d4f3](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6f9d4f3ba6d446841335164fbc52179ed8b7df19))

### [2.1.1](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v2.1.0...v2.1.1) (2026-12-11)


### Features

* display version in header ([cc7c390](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/cc7c3906bf933e29d6d7f43da40e9c007a68f993))
* improve metrics reporting and charts ([cedc068](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/cedc068b4541ea1294c094da72053f13a4bc93dd))

## [2.1.0](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v2.0.0...v2.1.0) (2026-12-11)


### Features

* add agent usage metrics ([cfdd053](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/cfdd053eba4c29ec55ef69811b06932494057b4b))
* **agents:** add gitlab repo link and fix card hover cursor jitter ([fd2f761](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/fd2f7618ad8021687768db5dc4383b86b051f733))
* **agents:** add market uninstall script ([cc88b9d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/cc88b9d3b905ccf1e4329e6f06c2818a88e579ca))
* **agents:** enhance market install script ([5f094b6](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/5f094b69bc24ba500e41193a31e55fbe0f988158))
* **agents:** restore agent git settings and sync ([7ee7c48](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7ee7c48ab065f1a7c58af53d1bc550f2e9f8165c))
* **agents:** simplify install script and prompts ([44e3435](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/44e34351c8d4bb8a144042ae4353e3918fe61186))
* **agents:** support click prompt text to copy in codex quick use ([6144e95](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6144e95feb8dcbddf9cddfb4f338735967fde229))
* **agents:** support git repository rename and smooth migration ([c2883a6](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/c2883a65f13463603c0745622871b2e8439eb5cd))
* **agents:** support gitlab repo import, gitops sync and agent market plugin distribution ([#97](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/97)) ([4d753d7](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/4d753d78241aff30354fc3fb018c993ecb26c1ca))
* **agents:** support logo hover zoom preview ([4456dd0](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/4456dd0be9f1c540373231c8aa663e3b6c73e79c))
* **agents:** update sync tooltip and set hourly sync schedule ([b02def7](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b02def792b70caeeaf96fff4a3ac3a0dcef702c5))
* **install:** compare diff to distinguish up-to-date and updated state ([f21b3bb](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/f21b3bb29ced79d2c508ff0c629d03fd29d971d8))
* integrate Zentao work calendar ([0e8e0f2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0e8e0f2f7d70a37ce45f800b92859983a1420fe9))
* restore skills count on card ([7e8f898](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7e8f89850c94d74338119aef23625fefd66e2d22))
* show task hours and subtask badges ([610cc38](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/610cc38b44f52d41eab606b447817c66643f3c4d))
* widen and link proxy target addresses ([4706166](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/47061664b413d7ea5a7f331340a1c5c344fc6eb0))


### Bug Fixes

* **agents:** allow manifest name to differ from git repository name (#UED-310) ([8b640ae](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/8b640aef814a7a2d0c154fb031146ab88d992047)), closes [#UED-310](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/UED-310)
* **agents:** relax version format check, add logo fallback, and protect notification error handling ([64784dd](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/64784ddc243aac37d7dc73662cf4cf562c17e27f))
* **agents:** support optional claude agents ([43a32ff](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/43a32ff6662ac267bab8b74b6392efaa79a30f09))
* allow underscores in agent repositories ([b7f47b7](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b7f47b7633d143f3a9571aae3bc1d4f148a0aaf0))
* **skills:** prevent updating skill updated_at on zip download ([1776302](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/17763027b391d7f4f79e25b869ff47cb1c0e1838))
* **web:** update socket.io connection port to 7001 ([b196f66](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b196f6690f5aeadd86fe32d7eac8f0d92a616b53))

## [2.0.0](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.8.0...v2.0.0) (2026-09-09)


### Features

* add agent marketplace ([#93](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/93)) ([ac7640a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/ac7640a4f00c89594953555ff690b762f25961d2))
* add batch commands and codex install ([#95](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/95)) ([333bdb8](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/333bdb8358ef99b36275ead284843cee22a7887f))
* add contributor field to skills ([#88](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/88)) ([b2b57ea](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b2b57eade04b6925eacce49a20647b4c7b184aea))
* **agents:** add agent-market static file serving config ([e5da89c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/e5da89c28dd3ca9f02a159d25e2682af6d1eed33))
* **agents:** add index numbers to capability cards in detail page ([bd55508](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/bd55508981510623c777bfef583ecea359cfd7ac))
* **agents:** agent 市场迁移为 codex-plugin 元数据并增强技能关联展示 ([#96](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/96)) ([ddf2cca](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/ddf2ccab47f85a23e7ca60f0d85e855a832e62b5))
* **agents:** resolve built-in skill descriptions from agent SKILL.md ([feb73c1](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/feb73c1b536d5ec67415701d2c1c3f5bf11b7c1f))
* Doraemon Skills kit — dt-skill CLI, registry API, and marketplace UISkills kit support ([#86](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/86)) ([7210d5e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7210d5ebbb10c139719ec45051884d8d43429779))
* **skills:** content-hash publish/update, hide user-facing version ([#87](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/87)) ([5132137](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/5132137caa34619957c4e805bdafb6b58a86e06e))
* **skills:** downloads count/sort, update scope, and Skills Hub docs ([#91](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/91)) ([203a3fd](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/203a3fd24e0e72c0d7ee175f2ca9180c507b5f50))
* **skills:** Skills 市场 UI 优化与搜索防抖 ([#90](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/90)) ([7c1d50c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7c1d50c922ad93a4d0a9af5ec4fdf518be31a92c))
* support spec.privateSkills for built-in skills ([06f099a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/06f099acca9aa22cd7e85a6da9ad908cbb0b3f4c))


### Bug Fixes

* **agent-market:** add buffer:false and dynamic:true for hot-reload ([2b673f8](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2b673f82bfb330ea977942b300c91acd274e24ed))
* **agent-market:** disable caching for agent-market static files ([135df4c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/135df4c669fed31e17ec0a11627a6c9b74d280b1))
* **agents:** add missing description field to entrypoint in agent detail ([1a95d2e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/1a95d2ea96d50f33cc79f4a5198d37c3b66bbd1d))
* fix logo upload handling ([#92](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/92)) ([4fd7496](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/4fd74966c745f2abe11e2b1198634311f7d95be7))
* **skills:** market card sticky desc, nested paths + dt-skill Node 18 / 0.18.6 ([#89](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/89)) ([6ed4811](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6ed48110f2c0c9bc414406f6174da92216f8785b))
* switch terminal/command surfaces to light theme ([e66d1d0](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/e66d1d0d1deeb75953115d8767b315f5d6eae7c8))

## [1.8.0](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.7.2...v1.8.0) (2026-03-25)


### Features

* add MCP ([46b6b99](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/46b6b99228c5fe6d5de290193da885ceae7063fe))


### Bug Fixes

* [#81](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/81) sql file sync with the db model ([1f58698](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/1f586982a6929c78d0bc1fb4a96b06f2071e3f6a))

### [1.7.2](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.7.1...v1.7.2) (2024-12-04)


### Features

* optimize env ([#80](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/80)) ([8a36438](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/8a36438df8d5bfa046c14703de3e9c9f200edae0))


### Bug Fixes

* use remote img when dev ([4aafa57](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/4aafa57b298b302451304bb562132768e6c36d14))

### [1.7.1](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.7.0...v1.7.1) (2024-12-03)

## [1.7.0](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.6.1...v1.7.0) (2024-12-03)


### Features

* env management ([#76](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/76)) ([f1eed82](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/f1eed82cc6bb6fa05263dba777d186838540ca51))
* env management support location params ([#78](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/78)) ([e0af28a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/e0af28a3b51c184bb2b9cf7f8636d9af6174963a))
* new article sub scriptions ([#73](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/73)) ([0bbe5ef](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0bbe5ef426fc89a5a8a8cfdf6c46cc19278682c2))
* optimize mysql pool config ([#72](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/72)) ([94662df](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/94662dfe1fb31e42184e04dad9d41af091c06e1e))
* show chrome tool ([#77](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/77)) ([790d64c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/790d64c52e4b5903f8506bb824cb761eb45c5846))
* use CommonJS ([a1eb06d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a1eb06ddb03688ac56485a93fbe35f6424faa9e9))


### Bug Fixes

* [#74](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/74) use other cdn link ([#75](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/75)) ([8f838a5](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/8f838a582d2e82363e4a9c05e611d060bce67c8a))

### [1.6.1](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.6.0...v1.6.1) (2024-05-27)


### Features

* log proxy error content ([#71](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/71)) ([0e327a2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0e327a2c314787914bc25960d99159ce78fc7391))

## [1.6.0](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.5.1...v1.6.0) (2024-05-27)


### Features

* [#55](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/55) delete project and collect ([3a999c6](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/3a999c6f8eb8fe07315bea2d643ee8fed6dd370e))
* [#60](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/60) ([6c3c347](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6c3c347cf6cd261d278b5fc3fdab9a6f83704645))
* add sequelize pool ([e131c4a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/e131c4a5d4b16526692053fbda859993c5032696))
* add target address valid ([7af22b0](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7af22b0a7cefac24a2b18c5cb9fcaff17acd6d20))
* hide terminal ([340f407](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/340f40751202c0838533a973da4bc7489b259d34))
* send custom message to dingtalk rebot ([#69](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/69)) ([7b3765c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7b3765cb45e979d8a5f687d9fd387119d30373e9))


### Bug Fixes

* [#32](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/32) web terminal prefix ([0775ff5](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0775ff573bf01c4829c76785800faa2fba57efee))
* [#60](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/60) add service address keyword check ([71a7933](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/71a79338e0f5f25e4ed35083b2b5f117c2374942))
* mysql pool ([a814b1d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a814b1dfefdfcf05bb7ec412b24d639acdf94471))

### [1.5.1](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.5.0...v1.5.1) (2022-12-14)

## [1.5.0](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.4.5...v1.5.0) (2022-12-13)


### Features

* add get projectList by user IP api ([#42](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/42)) ([b9f9a96](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b9f9a96023130c0d571a5ece0a3b713793b4df78))
* collect use Object and max is 6 ([6954dec](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6954dec5c5319e3596de004d86ae3d74f1e096bc))
* collect use Object and max is 6 ([#44](https://github.com/easy-team/egg-react-webpack-boilerplate/issues/44)) ([5ea62a0](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/5ea62a061b65ecce20b6d0d441d22e03ea7d5fd7))
* form error msg ([c857eda](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/c857eda5375955c6a25428271ca2c3d8610c35ae))
* node-sass@6 for node v16 ([57299d8](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/57299d80163d9d0598c281f34ce7936d2fe6c606))
* proxy changeOrigin ([c749949](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/c7499495dcd132dd3ed8c50b736d8f43de32f283))
* proxy list with projectId ([7f633c6](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7f633c627cb995e71299f7cef1a6400ff39511c7))
* remove selectedTagId ([62f4c30](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/62f4c3067aedd59c0821a18079e17a60e7918da3))
* with projectId ([4308cc2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/4308cc24bfe8e81e97a6a1dbdb6657838194e70c))

### [1.4.5](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.4.4...v1.4.5) (2022-06-12)


### Features

* change api url ([c48fb14](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/c48fb143101f3943828a93e12e6022ae6d7af7f7))
* change github api url ([e59323f](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/e59323fcedb7cccd58f7d7c0bbd0f8e1c5982945))
* change text ([bea3dbd](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/bea3dbd2e91f7d877188981335a78aa21351359e))
* **configcenter:** add filename and ip search ([3a50a8f](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/3a50a8f1740a4f39e6650fcc15a16b0e3f0a358b))
* get github from serverless done ([2edec7d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2edec7d67a831ebe7d518de3b59125df42b8df82))
* get github trending from juejin ([0cbd245](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0cbd24572d639675a7cd62168454e2e27e46e35a))
* get github trendinng from serverless ([0775fad](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0775fad32656523c6975a0873c5f3cf176c8502c))
* **hostmanagemant:** add name and ip search ([d826bd8](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/d826bd896a862dff0a3942a45d9376ec89ea2b81))
* logs add id ([57f541d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/57f541dbb540e4fdac116885f01f4aa688f44396))
* proxy add addr search ([3e26cef](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/3e26cef004fe7965887e893da8113345918d691b))
* refresh local ip by user ([08d41f2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/08d41f2521ac275157f4f952ef3678f412560c8d))
* send msg when failed ([bbe7d0a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/bbe7d0ab24db4f8205401ed85a55db5225401d43))

### [1.4.4](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.4.3...v1.4.4) (2021-12-10)


### Features

* improve timed task result log ([2964379](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/296437940d2648bd63e2a87973f0e27ca1ad0454))

### [1.4.3](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.4.2...v1.4.3) (2021-12-09)


### Features

* change log text ([ec5be56](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/ec5be56ba1d1dd55294ac3be2895270fb5c001aa))
* juejin type ([42db48d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/42db48d3e6ca657e7bf44a0fed97a9b85f238edd))

### [1.4.2](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.4.1...v1.4.2) (2021-11-19)


### Features

* change timed task ([0b182c5](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0b182c58ecd9c8072f884691b912a05290e2c994))
* config and remove rsshub ([7f439e1](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7f439e1598dfd973816f623f1fc434c56cab44b6))
* egg schedule ([212557a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/212557a292aab0755360542d0a084ca4b88d84ed))
* get timed task list ([391bb2e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/391bb2e19439957d2142bf6946687cc469a33c83))
* get timedTask when app start ([40ba602](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/40ba60295332096e45ff2da79ab6f219b14d0968))
* move timedTask to agent from worker ([6a03148](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6a03148132efa489527bbbaea8791fe6b9b6ce20))

### [1.4.1](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.4.0...v1.4.1) (2021-10-25)

## [1.4.0](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.3.2...v1.4.0) (2021-10-22)


### Features

* add help docs icon in proxy server page ([2f4cf65](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2f4cf65389cd935c41573af1057a057d868a11ff))
* add key action ([2f80e79](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2f80e797902428fabebfd08d348d3ed8ce7bf6a5))
* add ssh for ternimal ([facb9f5](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/facb9f5fb9a1d398be53d8d625d8e4f9b5dd5a42))
* add ssh2 to deal with command ([6a1740c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6a1740c80fb1df9df7bbe3fd0fe08239363a914b))
* add terminal default focus ([0edc8ae](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0edc8ae2cb4fd27b2cdb4bf20858881e1bb9b86b))
* add webTerminal ctrl + z and optimized input ([79b5a2d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/79b5a2d54b56db7781a5a46151f7f4d83cd5ffa5))
* article help doc ([fd98ee7](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/fd98ee78c70be3d616edc9d176b783b6bc7a6b58))
* article help icon ([2b8c9d9](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2b8c9d9b4d62df83f152a3c5c35dbcd7422e4010))
* article subscription ([890a9c0](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/890a9c0dd66265a5d447f14ef1b7668a9e056418))
* article subscription controller ([d36d454](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/d36d454d4c174cf3135f48e13df856c2bfc6b108))
* cancel and create timed task when update articleSubscription ([d7f1472](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/d7f1472b31bf669115d024a43fd453a99cb47426))
* change proxy-server collections stored, from cookie to localStorage ([31627dc](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/31627dc6343d5673500642a76414f7cb064ab0fb))
* choose send time component ([bdb8233](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/bdb8233502d55cb6a1653ece64560c50881086bb))
* configDetail introduce terminal component ([004eed3](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/004eed3c6ff6bf78251b30ec8ed356ddc660a378))
* crud complete ([7bae31e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7bae31e0111158853f273478c0523083365bd6cb))
* default expand collection record ([967c88f](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/967c88fa1f7ae54b825e0b68818ae740dc7e5048))
* delete unnecessary webTerminal route ([ad6f5d7](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/ad6f5d7af1f5b6b7951a54197aaffa4457f10682))
* delete unused file ([fe0961e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/fe0961e684777073c8e864f5ae86d037f95a6c35))
* destroy terminal and socket after destroy terminnal ([e8af685](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/e8af685213b0d193cdf09ba71f757e4778593f5b))
* get topic list ([4988c0e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/4988c0e6263231b96ff69e801cf85e4534256c8f))
* github trending test done ([8e15b3a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/8e15b3a5ab44ce831630d23af8433ddc7f8ba500))
* host-management add webTerminal ([b223584](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b223584f9b57d14c4ad5e92e0c589e13b3f4c36b))
* initail socket for terminal ([dc84854](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/dc8485487a1300338f8445d7652de95c6fb37795))
* initail web terminal ([18ee09d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/18ee09dbfb4ab33f3eea30066d12db7ab4d163d9))
* juejin and github can be sended ([614e7b3](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/614e7b3914d0e581ef133daabb695176a82cbcb1))
* local database name ([ac96c0a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/ac96c0aa79083bbdbc9374b72e5c43c268065f76))
* optimized terminal command display ([14dab38](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/14dab3802e8bca15d02308b361d779b0d695feaa))
* optimized terminal crtl Z ([05f5543](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/05f554303f5c892cfcca83a7add1f38cd58f8055))
* proxy help doc url ([7b50cba](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7b50cbaa05b5b0e83a328ff3e8646b5cef340b9c))
* recover configDetail ([45d0b3e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/45d0b3ea639e29818d317998ee9b4b4a036037c6))
* remove api useless ([e70ab17](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/e70ab17530510f02003ebeb3b87ca9bd03652dea))
* remove cheerio from yarn.lock ([7229306](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7229306d424a02da60411ec1149591a35270aca1))
* remove timed task when articleSubscription status is close ([f899a92](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/f899a9287db9dd89d8e8cba53f37307f28170e34))
* repalce message info ([1de98d4](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/1de98d4e8396a4417d89ecc356fa067c0862111b))
* set loading component default props ([c45723d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/c45723da6f05016bc9358754bfe532e005ebf727))
* timed task ([977e0b7](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/977e0b78709003ba286475fbac44ddbeab47174f))
* timed task done ([d70c2e8](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/d70c2e8006737aa9e3aef5b8402b2ef21e5eb9db))
* timed task when start ([f557181](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/f5571819c3d206a12aaefaa2611346493052c2f1))
* update sql ([ca00b91](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/ca00b91b3d8d6699cc46a383007e308f1b108c13))
* use url from env.json ([0967709](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0967709444cb457e4fd4992b5c7b7521a50129f9))


### Bug Fixes

* delete sensitive information for server ([5feb2ff](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/5feb2ff1c404d2daf59d95512fb47bc4dc7b8d58))
* moment and folder rename ([3cdd746](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/3cdd746780810e3ac72c1de40b31519dfdf5389a))
* style and doc, some small changes ([1df0817](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/1df0817548c5ea984b6e6a5c79b7cbc14f55a44b))

### [1.3.2](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.3.1...v1.3.2) (2021-06-30)


### Features

* add config to set prod msyql link ([88bab5f](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/88bab5f219ce7ed2103e2b9e4e3a151475523724))


### Bug Fixes

* (?.) can not use under node.js v14.15.0 ([f4e1f62](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/f4e1f62f31ff99115ac7e83790ca52ae175193eb))

### [1.3.1](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.3.0...v1.3.1) (2021-06-30)


### Features

* **env.json:** data desensitization ([7152fdf](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7152fdf7574424d7c76c893c27950b50e746d460))
* add help link ([dd63daf](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/dd63daf1a0cd81684c01db3ca35175489e68e891))
* change help_doc_url ([5d7db31](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/5d7db31d4c10101bbcd12ba3ebcf098485124472))
* pull out the configuration and document it ([dcf11ac](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/dcf11ac590fa19fe6d0d8776bc294fee845f587f))

## [1.3.0](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.2.3...v1.3.0) (2021-04-16)


### Features

* 哆啦A梦配置中心-配置详情应用配置发送钉钉消息到群 ([414ee5c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/414ee5ced6b2e5a18d5f192a55ee03e8d182d44f))
* 哆啦A梦配置中心-配置详情钉钉提示url增删处理 ([2add30d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2add30d33d476e82e1685ae5d0d7ccf61ef99250))
* 修改url验正，提示格式 ([618f455](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/618f4558255e3147ca52d93acdd8a3bf77904127))
* 编辑/删除发送钉钉消息到群处理 ([b691cc4](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b691cc49dc42be2434c14918b7415084d967b693))
* add type to config_notice_url table ([96f355e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/96f355e4cb73cc07daee0c964ee0a023709e2146))
* antd4.0 ([f69932b](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/f69932bd6b6d2645268ee00eed6afcabaf6e1c58))
* antd4.x upgrade ([01aba09](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/01aba09d1d99a61c8c96d6e68c4227b2c32789b4))
* antd4.x upgrade stash ([08eb9a7](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/08eb9a7972675c4337f43431e9d67410096e55f8))
* change untils dingTalk send message function ([df39d50](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/df39d500e8920fd163c54d0568077edc78d4b6a7))
* finished hosts Dingtalk config ([6c61dc1](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6c61dc1272009f3c431f0be6d7548dca3c30a7a2))
* init hosts webhooks layout ([e789360](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/e7893606ea507c612e6b22821f01b238157a563d))
* lint-fix and transfer dingTalk config ([6379344](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6379344b77c66e21b64e130df2399ebe0f1f1d60))
* merge dev ([9813252](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/9813252c1e358901222156ac2963744c928f63bb))
* migrate to ts ([9e5edc9](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/9e5edc9d671380e87d39b76237664b2926f88fdf))
* optimize ([89bd163](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/89bd16385b26129431faa601c183489148dae7e7))
* remove @ant-design/compatible ([f6e8860](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/f6e88603e82a20280c0afed0653405ddbc7f597f))
* update api and config_notice_url table ([f2fef24](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/f2fef243c6e77d1c0c9e154a528aa4e073611cb1))
* **hostmanagement:** host management antd4.x upgrade, and bugfix ([68be760](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/68be760011d4b191dbec200edc5b73daff625e16))
* **proxyserver:** proxy server antd4.x upgrade, fix form bug ([34c7f92](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/34c7f928cea80a6d80aaf450216995201ce1dee9))
* **switchhosts:** switch hosts antd4.x upgrade ([1c6ee51](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/1c6ee51c6c033662293f91d6ce51f91d6823b943))
* **toolbox:** toolbox antd4.x upgrade and bugfix ([8a5c163](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/8a5c163726cb9f06706cf0bd0888cd2fb0d33778))


### Bug Fixes

* fix ts bug ([4743cd5](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/4743cd546e8b075f6385514579ca56a8c663a078))
* update package version ([f867310](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/f867310dd4f36745f6f85a183b05f88064cfd91e))

### [1.2.3](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.2.2...v1.2.3) (2021-01-22)


### Features

* **path:** optimize routing redirection ([955f1aa](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/955f1aa283bd304ed98ec63ff6b70d83324140bb))


### Bug Fixes

* **proxy:** fix the domain name broker ([8feeb3f](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/8feeb3f0beef21a780add4a163c6a8c60c4397a1))
* **toolbox:** fix host file edits ([003cc63](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/003cc63a36c0cad3bfde8df8bcc962ed169f7ac0))

### [1.2.2](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.2.1...v1.2.2) (2021-01-19)


### Features

* **layout:** update layout select header ([954738e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/954738ed338ba12145d3f5fd34c71b04c228eca2))
* **proxy:** adds the current user agent identity ([b47fe28](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b47fe28b9a28b29802b7e6378367f5cff4ce2947))


### Bug Fixes

* **proxy:** fix proxy change origin ([d6c4486](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/d6c44866816b1375bceef70fc7aa01586c11f2b5))

### [1.2.1](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.2.0...v1.2.1) (2021-01-16)


### Features

* **dingbot:** update ding bot ([d425c09](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/d425c09cb4db29415fc97c2089b47034396f9a26))
* **file:** update file system ([de48fad](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/de48fad563d11d0e354da29d2cc6e753cec645a7))
* **proxy server:** update proxy server list ([334ae5a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/334ae5aa6b2d867f23c3cdbc8bee5e9e797d04cd))
* **public:** update static public resources ([108f81a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/108f81acb8d9ad6640a2b7ec579733d8269f53d4))
* **resources:** add resources file ([0e02672](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0e02672894d45367f7d83e2074dbd97c5bac5b29))

### [1.2.1](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.2.0...v1.2.1) (2021-01-15)


### Features

* **dingbot:** update ding bot ([d425c09](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/d425c09cb4db29415fc97c2089b47034396f9a26))
* **file:** update file system ([de48fad](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/de48fad563d11d0e354da29d2cc6e753cec645a7))
* **proxy server:** update proxy server list ([334ae5a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/334ae5aa6b2d867f23c3cdbc8bee5e9e797d04cd))
* **resources:** add resources file ([0e02672](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0e02672894d45367f7d83e2074dbd97c5bac5b29))

## [1.2.0](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.1.1...v1.2.0) (2020-12-31)


### Features

* **ding bot:** add ding bot and update test shell ([770f36d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/770f36dae23c3342e784ca9dce332bcadccc1e4d))
* **dttag:** reset antd tag ([ec879cb](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/ec879cbb71c93d7b6740f492da1627b1a427d4ee))
* **proxy rules:** allowed to choose target addr ([6540ab1](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6540ab16af34150b786c2a7caf0d8a3ea49e34f8))
* **proxy service:** add proxy service addrs ([5d5e65c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/5d5e65cfa8454bf338925b059b874790b6eee78e))
* **proxyserver:** add api_doc_url ([01506f3](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/01506f3f91f2f997c6c9f3285a31af356715b9bf))
* **toolbox:** add tags and tags filter ([b3f6fb2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b3f6fb2151080e54ad020808a3fa1afae6629e24))
* **upload:** upload logo and save(use stream) ([a15e829](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a15e829ff99f2c90abaf719bd8f6b25378fe0443))


### Bug Fixes

* **webpack.config.js:** fix imagemini plugin ([607d8c4](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/607d8c4d2729a5314163afaa52be79a21b74ea9f))
* bugfix ([7279d06](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7279d06a8d56fc43d6ac500fe42c6a60a06e22fb))
* bugfix ([2632e68](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2632e68f6d25a49dbb525b78ec5c47b29ca51cf9))
* fix data month ([bb80631](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/bb806313d8a6041454602da024338b5346265251))
* **appcenter:** inner app save into database, style change ([424448f](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/424448ff4f3f957d252090f222d6cd59d99ff49d))
* bugfix ([2d033b9](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2d033b9960d27ef3b8f2374b76e0efc35328d293))
* **proxyaddrstable:** fix row selected bug ([9f992c2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/9f992c242a57aa06dc0859ecf4e726d21f964291))
* **switchhost:** change file storage path ([83383e8](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/83383e8a09f09a7d3820e54ac948ad9d2d6941c3))

## [1.2.0](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.1.1...v1.2.0) (2020-12-31)


### Features

* **ding bot:** add ding bot and update test shell ([770f36d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/770f36dae23c3342e784ca9dce332bcadccc1e4d))
* **dttag:** reset antd tag ([ec879cb](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/ec879cbb71c93d7b6740f492da1627b1a427d4ee))
* **proxy rules:** allowed to choose target addr ([6540ab1](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6540ab16af34150b786c2a7caf0d8a3ea49e34f8))
* **proxy service:** add proxy service addrs ([5d5e65c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/5d5e65cfa8454bf338925b059b874790b6eee78e))
* **proxyserver:** add api_doc_url ([01506f3](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/01506f3f91f2f997c6c9f3285a31af356715b9bf))
* **toolbox:** add tags and tags filter ([b3f6fb2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b3f6fb2151080e54ad020808a3fa1afae6629e24))
* **upload:** upload logo and save(use stream) ([a15e829](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a15e829ff99f2c90abaf719bd8f6b25378fe0443))


### Bug Fixes

* **webpack.config.js:** fix imagemini plugin ([607d8c4](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/607d8c4d2729a5314163afaa52be79a21b74ea9f))
* bugfix ([7279d06](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7279d06a8d56fc43d6ac500fe42c6a60a06e22fb))
* bugfix ([2632e68](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2632e68f6d25a49dbb525b78ec5c47b29ca51cf9))
* fix data month ([bb80631](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/bb806313d8a6041454602da024338b5346265251))
* **appcenter:** inner app save into database, style change ([424448f](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/424448ff4f3f957d252090f222d6cd59d99ff49d))
* bugfix ([2d033b9](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2d033b9960d27ef3b8f2374b76e0efc35328d293))
* **proxyaddrstable:** fix row selected bug ([9f992c2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/9f992c242a57aa06dc0859ecf4e726d21f964291))
* **switchhost:** change file storage path ([83383e8](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/83383e8a09f09a7d3820e54ac948ad9d2d6941c3))

## [1.2.0](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.1.1...v1.2.0) (2020-12-31)


### Features

* **ding bot:** add ding bot and update test shell ([770f36d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/770f36dae23c3342e784ca9dce332bcadccc1e4d))
* **dttag:** reset antd tag ([ec879cb](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/ec879cbb71c93d7b6740f492da1627b1a427d4ee))
* **proxy rules:** allowed to choose target addr ([6540ab1](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6540ab16af34150b786c2a7caf0d8a3ea49e34f8))
* **proxy service:** add proxy service addrs ([5d5e65c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/5d5e65cfa8454bf338925b059b874790b6eee78e))
* **proxyserver:** add api_doc_url ([01506f3](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/01506f3f91f2f997c6c9f3285a31af356715b9bf))
* **toolbox:** add tags and tags filter ([b3f6fb2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b3f6fb2151080e54ad020808a3fa1afae6629e24))
* **upload:** upload logo and save(use stream) ([a15e829](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a15e829ff99f2c90abaf719bd8f6b25378fe0443))


### Bug Fixes

* **webpack.config.js:** fix imagemini plugin ([607d8c4](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/607d8c4d2729a5314163afaa52be79a21b74ea9f))
* bugfix ([7279d06](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/7279d06a8d56fc43d6ac500fe42c6a60a06e22fb))
* bugfix ([2632e68](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2632e68f6d25a49dbb525b78ec5c47b29ca51cf9))
* fix data month ([bb80631](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/bb806313d8a6041454602da024338b5346265251))
* **appcenter:** inner app save into database, style change ([424448f](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/424448ff4f3f957d252090f222d6cd59d99ff49d))
* bugfix ([2d033b9](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2d033b9960d27ef3b8f2374b76e0efc35328d293))
* **proxyaddrstable:** fix row selected bug ([9f992c2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/9f992c242a57aa06dc0859ecf4e726d21f964291))
* **switchhost:** change file storage path ([83383e8](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/83383e8a09f09a7d3820e54ac948ad9d2d6941c3))

### [1.1.1](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.1.0...v1.1.1) (2020-12-12)


### Features

* **script:** add scripts ([559fd30](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/559fd30e1e62dd920b693c1a85b48b18d57360ef))
* **test:** add test database ([08936df](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/08936dfc3880f503f369434463eeb75ec9aaf7cd))


### Bug Fixes

* change link url ([c99f85c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/c99f85c28cc9982d8578cba2f158507517b27b23))
* **config center:** fix config center tag filter ([770c2f2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/770c2f2a00cb6147b778c6932b18176883d56772))
* **tag management:** fix updata tag color ([c15c90e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/c15c90e4cadb4eaed9cf1e10af80f13d54e2cabc))

# [1.1.0](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/v1.0.0...v1.1.0) (2020-12-04)

### 🌟 新功能
范围|描述|commitId
--|--|--
 api | server info api | [d6810c8](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/d6810c8)
 app | update app center | [8a0973a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/8a0973a)
 feedback | add feedback code | [0250c2d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0250c2d)
 feedback | add feedback code | [d3ff4ab](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/d3ff4ab)
 label management | fix the impact of tag management | [3fbcdad](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/3fbcdad)
 label management | fix the impact of tag management | [a8a729d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a8a729d)
 layout | updata layout for app | [804d59d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/804d59d)
 layout | updata layout for global styles | [a4e1c9f](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a4e1c9f)
 logo | updata logo for header | [45e091a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/45e091a)
 proxy | update proxy server and create server rules | [76fc4d6](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/76fc4d6)
 proxy server | add proxy server collection | [9df1419](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/9df1419)
 proxy server | add proxy server collection | [5cf1bf4](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/5cf1bf4)
 proxy server | add proxy server common link | [1df947c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/1df947c)
 proxy server | add proxy server common link | [5912f34](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/5912f34)
 remote host | updata remote host docs | [c096a86](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/c096a86)
 switchhosts | add switchhosts model | [2c3fdc2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2c3fdc2)
 switchhosts | push, delete actions, and bugfix | [977cfed](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/977cfed)
 tags | add host management tags filter | [bb3a93e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/bb3a93e)
 tags | add host management tags filter | [3513047](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/3513047)
 tags | add tag management page | [e0b06bd](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/e0b06bd)
 - | add help link | [9af674d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/9af674d)
 - | add help link | [4db43dd](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/4db43dd)
 switchhosts | hosts edit page | [a841b1e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a841b1e)
 tags | add tag management page | [a2046aa](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a2046aa)
 themes | updata themes for layout | [450514c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/450514c)
 - | add and update appcenter | [d45ca82](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/d45ca82)
 - | hosts add and udpate api | [0bcb4d4](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0bcb4d4)
 - | write switchhosts back-end logic | [552995d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/552995d)
 toobox | add toolbox app center | [dd0e5f6](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/dd0e5f6)


### 🎨 代码样式
范围|描述|commitId
--|--|--
 toolbox | upate toolbox for help icon styles | [75df841](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/75df841)
 toolbox | upate toolbox for help icon styles | [721c40d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/721c40d)
 - | change to common style | [0d05488](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0d05488)
 - | reset style | [749f2d7](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/749f2d7)
 - | style optimize | [151d9e5](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/151d9e5)


### 🐛 Bug 修复
范围|描述|commitId
--|--|--
 switchhosts | rename and fix exist dir bug | [cfb102a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/cfb102a)
 switchhosts | rename and fix exist dir bug | [6dfe4e7](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6dfe4e7)
 - | add order params and fix add app | [bed8e06](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/bed8e06)
 - | api response | [65a3e8a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/65a3e8a)
 - | bugfix | [a49c8a0](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a49c8a0)
 - | bugfix and optimize | [0c1eb5c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0c1eb5c)
 - | fix create app | [ba0d02d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/ba0d02d)
 - | merge serverinfo api, save into store | [d274c81](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/d274c81)
 switch hsots | get server info and optimize | [240c407](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/240c407)
 - | hosts file store locally | [2b70e29](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2b70e29)
 switchhosts | fix hosts file save and read | [fca1261](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/fca1261)


### 📝 文档
范围|描述|commitId
--|--|--
 docs | updata docs Introduction | [0da4158](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0da4158)
 version | update doraemon version v1.1.0 | [4aa994b](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/4aa994b)
 - | add Introduction and RemoteHosts | [a423ba6](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a423ba6)
 - | add logo | [877a3c1](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/877a3c1)
 - | align image center | [27ec7b2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/27ec7b2)
 - | update Introduction | [ff28753](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/ff28753)
 packagejson | update packagejson version and changelog | [03e0aa3](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/03e0aa3)


### 📦 持续集成
范围|描述|commitId
--|--|--
 - | lint | [a952d77](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a952d77)


### 🚀 性能优化
范围|描述|commitId
--|--|--
 public | public folder add hosts file | [1999bf7](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/1999bf7)
 switchhost | modify the hosts manage title name | [36bda4c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/36bda4c)

# [1.0.0](https://github.com/easy-team/egg-react-webpack-boilerplate/compare/f116e4c...v1.0.0) (2020-09-04)

### 🌟 新功能
范围|描述|commitId
--|--|--
 animate | updata doraemon animate | [4d0dbc8](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/4d0dbc8)
 commit | 优化代码提交控制流程 | [954a7c3](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/954a7c3)
 config | 修改mysql数据源配置 | [b938f04](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b938f04)


范围|描述|commitId
--|--|--
 - | Update config.prod.js 修改数据库密码 | [4fcfca8](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/4fcfca8)
 - | 优化列表删除 | [b6e2e59](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b6e2e59)
 - | 修改package.json | [cb4111b](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/cb4111b)
 - | 版本控制 | [ab9a10d](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/ab9a10d)
 - | 锁定安装包 | [08a8cfa](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/08a8cfa)
 - | 优化欢迎页 | [a2d6f7c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a2d6f7c)
 - | 优化界面 | [e158523](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/e158523)
 - | feat:优化eslint | [8bf8274](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/8bf8274)
 - | 修改主题布局及全局列表默认排序方式 | [e5d3a73](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/e5d3a73)
 - | 去掉服务端文件操作命令错误提示 | [333317c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/333317c)
 - | 添加默认ip | [76722a2](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/76722a2)
 - | 优化远程nginx配置创建 | [102ae4f](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/102ae4f)
 - | 配置详情修复配置问题修复 | [a36d2d0](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a36d2d0)
 - | 优化远程操作指令rm | [def58fd](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/def58fd)
 - | 支持配置文件的远程更新 | [4f367cf](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/4f367cf)
 - | webpack配置调整 | [5ac8169](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/5ac8169)
 - | 新增配置中心 | [6df7e76](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6df7e76)
 - | 部分react组件该用hook的方式去写 | [30d109b](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/30d109b)
 - | shell脚本调整 | [0f621e3](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/0f621e3)
 - | 获取本机IP的方式改变 | [78d7d9c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/78d7d9c)
 - | start.sh脚本更新 | [d009ec6](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/d009ec6)
 - | 新增主机失败问题修复 | [9db1c89](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/9db1c89)
 - | 加入主机管理功能 | [a30a559](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a30a559)
 - | Revert "Revert "加入本机ip的获取"" | [6f8146b](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6f8146b)
 - | Revert "加入本机ip的获取" | [e2bd908](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/e2bd908)
 - | 获取本机ip函数调整 | [92cda1e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/92cda1e)
 - | 加入本机ip的获取 | [02422de](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/02422de)
 - | 代理服务正则表达式校验改成宽松校验 | [11779b1](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/11779b1)
 - | 代理规则加入备注这一字段 | [59d5256](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/59d5256)
 - | 打包问题修复 | [77673c5](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/77673c5)
 - | 添加邮件签名制作 | [15d3d1c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/15d3d1c)
 - | 样式调整 | [d8ffd00](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/d8ffd00)
 - | 加入工具箱和内部网址导航 | [05fa606](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/05fa606)
 - | 新增默认需求本机Ip | [8536a9a](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/8536a9a)
 - | serverId获取方式调整 | [e0833cd](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/e0833cd)
 - | 修改.gitignore | [053c71c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/053c71c)
 - | 忽略config/manifest.json | [96347b4](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/96347b4)
 - | 标题链接首页 | [6b9c4e7](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/6b9c4e7)
 - | 把名字改回去 | [2cdf326](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2cdf326)
 - | 再次改 | [b2cf9d7](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/b2cf9d7)
 - | 改到你成 | [554d1fc](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/554d1fc)
 - | 名字再次调整 | [2ee8b85](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2ee8b85)
 - | 名字调整测试 | [a0a7541](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a0a7541)
 - | 重定向问题修复以及加入目标服务地址的格式校验 | [def1895](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/def1895)
 - | 塌陷问题修复 | [aad39b0](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/aad39b0)
 - | 启动命令调整 | [efcb39c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/efcb39c)
 - | 生产环境数据库地址调整 | [66b0ea1](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/66b0ea1)
 - | 修复代理不支持post类型 | [2ac75ad](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/2ac75ad)
 - | bug fix | [a5de1cd](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a5de1cd)
 - | 查询model改变 | [34de349](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/34de349)
 - | 编辑问题修复 | [a71f297](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a71f297)
 - | 更换数据库地址 | [c376c70](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/c376c70)
 - | 生产环境加入数据配置 | [1ef4d15](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/1ef4d15)
 - | 删除test.js | [a6ac981](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/a6ac981)
 - | 代理功能完成 | [1d52b7e](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/1d52b7e)
 - | 代理服务操作 | [c984fbf](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/c984fbf)
 - | 项目初始化 | [f116e4c](https://github.com/easy-team/egg-react-webpack-boilerplate/commit/f116e4c)
