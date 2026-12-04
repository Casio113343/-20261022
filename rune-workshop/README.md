# 符文工坊 · 寒潮之城

独立的期末游戏。主战役为六天城市救援。玩家在城区地图查看设施状态，在符文调度台分配火能与寒能、预留蓄能、决定是否使用煤晶，试运行后正式部署。上次泵站停机影响下一天炉芯，货运桥决定第 2、4 天是否接到补给。战役日志可回看每个回合，旧四关可以从「符文训练」进入。

## 本地运行

需要 Node.js、JDK 21、sbt 和本地 PostgreSQL。准备独立数据库和可建表的本地账号，通过环境变量提供连接参数。

```powershell
cd rune-workshop/backend
$env:RUNE_DB_URL = 'jdbc:postgresql://127.0.0.1:5432/runecity'
$env:RUNE_DB_USER = 'city'
# 在本机环境中设置 RUNE_DB_PASSWORD
sbt 'runMain services.system.CityMain'
```

另一个终端运行前端。

```powershell
cd rune-workshop/frontend
npm ci
npm run dev
```

打开 [本地试玩](http://127.0.0.1:5186)。Vite 将 `/api/city` 转发至战役服务，将训练接口转发至工坊服务。生产构建使用 `npm run build`。正式部署时按相同规则配置同源反向代理。

## 服务及玩法边界

- 战役服务监听 `8197`，管理存档、试运行、正式部署和回合报告。PostgreSQL 按版本条件原子更新存档，两个窗口不能重复部署同一回合。浏览器只保存随机存档标识。
- 工坊服务监听 `8198`，计算调度分流、转化损耗和储能，继续提供训练棋盘的自由接线验证、依赖顺序模拟与求解接口。
- 求解服务监听 `8196`，枚举能源分配与库存动作，按设施优先级返回可采用的方案。战役服务通过本机 HTTP 请求两个独立服务。
- `CityMain` 用一个 JVM 便捷启动三个监听器。独立部署时，用同一构建产物的运行时类路径分别启动 `services.system.CampaignMain`、`services.system.WorkshopMain` 和 `services.system.SolverMain`，每个入口可在自己的 JVM 中运行。
- 战役使用固定的调度拓扑，玩家操作分流、煤晶和蓄能。自由接线在训练关中提供。未来可以用自由蓝图替换战役中的固定拓扑。
- `sbt test` 验证训练线路的类型、回路与损耗，以及跨回合库存、供能惩罚和战役结局。前端 `npm run build` 执行严格类型检查和生产构建。

## 原创游戏美术

`frontend/public/art/` 的六件装置及工作台沿用符文工坊原版内置 imagegen 美术。此次新增 `cold-city.jpg`，按医院、冷却站和货运桥的玩法布局生成俯视风雪城市图，再加工为 JPEG 并绑定可选城区。

新增地图的提示使用雪中的深色奇幻工业城，左侧为琥珀灯光的医院，中部为青色黄铜运河泵站，右侧为桥梁与铁路货运站，画面采用等距城市地图视角，无文字、标识或界面元素。使用内置 imagegen 生成。
