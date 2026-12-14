# 首次启动与引导

瞬旅采用「部署即用」：容器首次启动会自动完成安装，不再需要手工走七步向导。

## 自动完成的事项

1. **主密钥**：未设置 `FLASHTRIP_SECRET_KEY` 时自动生成 `secrets.token_urlsafe(48)` 并写入 `/data/config.json`；后续启动复用，绝不输出到日志。
2. **管理员账号**：创建 `owner` 账号（用户名默认 `admin`），随机初始密码仅在首次启动日志中输出一次，并标记为敏感信息。
3. **安装状态**：写入 `config.json`（`installed=true`、`install_id`）与 `/data/.installed` 标记；服务端 `bootstrap` 接口据此返回安装状态，重启不会重复初始化。
4. **数据库**：固定为 SQLite（`/data/flashtrip.db`），零配置；Redis 可选，只填一个连接串，详见[部署与安装](/guide/quickstart)。

## 首次登录流程

1. 从部署日志复制初始账号与密码登录。
2. **强制改密**：弹出不可关闭的密码重置弹窗；改密成功后才发放正式业务令牌。
3. **AI 连接配置**：首次进入弹出配置弹窗，填写供应商、接口地址、密钥与模型（模型名通过 `/models` 动态探测）。可点「稍后配置」跳过，之后在「设置 → 人工智能」补配。

## 为什么刷新不再重复探测安装状态

- 服务端持久化：`installed` + `install_id` 落盘，配置读取按文件 mtime 缓存，请求热路径无额外 IO。
- `GET /api/v1/bootstrap` 一次返回安装 / 登录 / 改密 / 首次引导状态，并带强 `ETag`；前端用 `localStorage` 快照在冷加载时立即决策，再用 `If-None-Match` 廉价校验，未变化时服务端返回 `304` 空体。
- 状态变化（登录、登出、改密、安装完成）时前端主动失效快照，避免脏状态。

## 安装向导还保留吗

保留。`/install` 仅在已解锁（`python -m app.cli wizard:unlock` 或解锁接口）后用于高级重配置；日常部署与首次使用不再依赖它。

## 配置存放在哪里

| 位置 | 内容 |
| --- | --- |
| `/data/config.json` | 权威配置：数据库连接、安装状态、`install_id`、`secret_key`、首次引导状态等（原子写入 + DB 镜像） |
| 数据库 `app_config` 表 | 配置镜像，config.json 丢失时用于恢复 |
| 环境变量 | 仅引导级参数，见[部署与安装](/guide/quickstart) |

::: warning
LLM / 地图 / 邮件 / 天气的密钥均以 Fernet 加密落盘，主密钥来自 config.json 的 `secret_key` 或环境变量 `FLASHTRIP_SECRET_KEY`。API Key 只在首次引导或设置页填写，不进镜像、不进仓库。
:::
