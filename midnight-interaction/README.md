# 零点证词 · 第一案双轨校时与推理白板

本目录是完整独立的第一案白板模块，包含舞台、校时、三题白板及数据库后端。不是整部游戏。使用本地 PostgreSQL，无需外部模型服务。服务只监听 127.0.0.1。

## 双轨校时

打开页面后点击「双轨校时」。上层校报录像 U 为 35 秒 875 帧，下层检修录像 L 为 10 秒 250 帧。两段都是 800 × 400、25 fps、无声的原创 WebM / VP9 动画重现。请使用支持 VP9 的现代浏览器。顶部时码以「秒:帧」表示，帧号 00 至 24。案例光源来自两机共用的回执灯。

1. 选「定位击打帧」，将下层停在 04:00。白线移动播放头，青轨改变下层片段起点。试排不改变先前保存的证据。
2. 拖动青轨或用 ±1 秒粗调。用 ±1 帧或 Shift 加左右键微调。方向键单独按移动播放头。键盘焦点在滑杆或倍速框时，方向键操作该控件。
3. 同步播放支持 0.25、0.5、1、2 倍速。两机用同一计时器，按帧中心请求画面，两侧解码完成后共同更新。慢设备上实时预览可能跳帧，暂停后使用逐帧键复核。下层片段外显示无记录，切页自动暂停。
4. 提交后每行依次显示下层投影到上层的帧、最近的上层亮灯帧、两者之差。点击任一行复查。只有完整灯序匹配才可通过。容差一帧，系统归位至真实起点。停在击打帧再钉回白板。只保存已核验的校时结果，不保留未提交的偏移或播放头。

### 接口及测试

POST /api/comparetracksapi 输入 JSON 包含 userToken 和 origin。origin 为下层首帧相对上层的帧数，取 0 至 625 整数。返回 origin、rows 和 canonical。rows 含 local、projected、nearest 和 delta，单位均为帧，delta = nearest − projected。比对失败时 canonical 为空，通过时它是归一后的起点帧。比对不写库，钉回后由 saveboardapi 保存 offset，沿用旧版整数秒存档，后端重新验证。正式服务与离线页面分别使用 Alignment.scala 与 frames.ts 中的纯函数。

- Scala 测试遍历 626 种偏移。试排 250 帧时第三闪相差 25 帧。499、500、501 归一到 500。下层第 100 帧对应上层第 600 帧。此处为测试答案。
- `npm test` 验证前端纯函数。服务启动后 `node tests/api.test.mjs` 验证访客隔离、保存冲突和帧比对。安装 FFmpeg 或设置 FFMPEG 为可执行文件路径后，可运行 `node tests/media.test.mjs` 独立解码并核对实际像素。
- 两段成品在 src/assets，正常运行不需安装视频工具。要重制布景与角色合成录像，在项目根目录运行 `npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100`，确保 FFmpeg 支持 libvpx-vp9，先建 dist 目录，再运行 `node media/render.cjs` 和 `npm run build`。media/hall.png 为本案新生成的原创分层剧场布景。影片无真实演员或录音。

## 调查方法

1. 抓纸片主体拖动，点一下引用或取消。抓图钉拖到推论卡生成红线。两张纸之间用虚线作旁注，重复连接可撤销。也可点图钉再点终点，Esc 取消。
2. 空白处拖动平移，滚轮围绕指针缩放，缩放范围 65% 至 200%。全景恢复视角，整理卡片恢复坐标，不删除证明。聚焦卡片后用方向键微调。
3. 选择说法后核验。每题有独立布局。第二题需要两种升降结果，第三题需要三闪吻合并钉回。选择证据和答案会使旧核验失效，纯移动不改变证明。
4. 右上角显示已保存版本后可关闭。只保存已钉回的工具结果，试排中的播放头和未提交的实验不入库。

## 从源码启动

工具版本为 Node 24、JDK 21、sbt 1.10.7、PostgreSQL 16。先进入含 package.json 的 midnight-interaction 目录。首次安装依赖需要联网。使用单独的 PostgreSQL 数据库和具备建表权限的本地用户。以下命令假定已有名为 midnight 的库和同名用户，可按本机配置修改。

```powershell
npm ci
npm test
npm run build
Set-Location backend
$env:MIDNIGHT_DB_URL = 'jdbc:postgresql://127.0.0.1:5432/midnight'
$env:MIDNIGHT_DB_USER = 'midnight'
$env:MIDNIGHT_DB_PASSWORD = Read-Host '数据库密码' -MaskInput
sbt test
sbt run
```

Read-Host -MaskInput 需要 PowerShell 7.1 以上。打开 http://127.0.0.1:8216/ 。服务自动建表，GET /health 可查看就绪状态。根路由从 ../dist 读取构建结果，不要直接从仓库根目录启动 Main。开发时也可在前端目录另运行 npm run dev，通过 Vite 转发 /api。直接用 file 协议打开 dist 下中文 HTML 则进入离线模式，逻辑在前端计算，刷新重置。

服务运行时在前端目录执行 `node tests/api.test.mjs` 验证真实 API。只在测试库运行，该脚本创建两个访客。首次打开页面会根据当前站点 localStorage 的访客令牌载入本人的案卷。不要共享令牌。清掉浏览器数据后无法自动找回案卷。此版为单机课程演示，没有账号恢复、线上部署、限流和管理后台。

## 后端如何工作

课程 sample.zip 的 backend-sample/src/main/scala/system 提供 APIMessage、APIMessageRouter、HttpError 与 ErrorResponse。已调整包路径并隐藏内部异常信息。业务、数据库会话、事务边界、表封装和规则另写。没有引入期中项目业务。项目不依赖其他工程的源码、数据库或相对工具链。

| POST JSON 接口 | 输入 | 输出 |
| --- | --- | --- |
| /api/createboardapi | {} | userToken 与 board |
| /api/loadboardapi | userToken | revision、state、verdicts |
| /api/saveboardapi | userToken、revision、state | 新快照，含三题重新计算的 verdicts |

调用时取创建或读取返回的 state 修改后传回。布局点及平移单位为画板百分比，卡片从 0 编号。每项布局有 positions 四点、zoom、pan 和 pairs。pairs 为不重复的升序索引对，只代表旁注。三题 notes 分别含 links、answer、checked。checked 是请求核验的意图。routes 为留在板上和走入返场道两种记录 stay、leave，未钉回为空数组。offset 为空或下轨起点秒数。第一案数据版本与三题卡片顺序固定，调整素材时须同步两端规则和存档版本。

- services/board/utils/Rules.scala 只读取不可变参数，校验返回 Either，核验结果从快照派生。灯光由已知两组序列重新匹配，按击打当帧从封闭名单排除在场三人。错误答案可以正常保存，但 verdicts 不会通过。
- services/board/api 的 plan 返回 IO。路由通过访客令牌覆盖请求中的 userId。services/board/tables/Board 封装参数绑定与 JSONB，owner_id 主键、token 唯一、revision 非负。DatabaseSession 在统一事务内运行身份解析和消息，失败或取消回滚并释放连接。
- 400 表示结构或规则错误，401 表示凭据无效，409 表示已有其他更新。相同旧版本的同内容重试直接返回上次结果。发生版本冲突先保留本页草稿，刷新会丢弃本页未保存内容，没有自动合并。数据库保存的是玩家提交的实验结果，服务可检验组合及时间关系，不能证明客户端是否实际逐步操作。
- 画布拖动、缩放和连线使用 React 局部状态与不可变快照。停止操作约 320 毫秒后串行保存。源图 cork.png 与 prints.png 为本案生成的原创软木板和四格情境图，CSS 取景，不作为鉴定原件。为允许离线打开，图片随页面内联，因此构建体积较大。
