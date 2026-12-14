# 常见问题

## 部署与访问

### 反向代理返回 502？

容器内端口与映射 / 反代目标不一致。用以下命令确认容器内实际监听端口：

```bash
docker exec flashtrip curl -fsS http://127.0.0.1:8000/api/v1/health/live
```

如使用了 `FLASHTRIP_PORT` 修改容器内端口，反向代理目标必须同步修改。

### 数据库短暂不可用会导致容器反复重启吗？

不会。健康检查分两个口径：

| 端点 | 检查内容 | 用途 |
| --- | --- | --- |
| `GET /api/v1/health/live` | 只确认进程能响应 HTTP，不碰数据库与磁盘 | 镜像内置的 `HEALTHCHECK`，失败才重启容器 |
| `GET /api/v1/health/ready` | 数据库 `SELECT 1` + 前端产物存在 | 反代 / 编排系统摘流，未就绪返回 503 |
| `GET /api/v1/health` | 全部明细（含数据库延迟、迁移版本） | 设置页展示与排障 |

取舍：SQLite 单文件在数据卷挂载、迁移或磁盘抖动时会短暂不可用，这并不代表进程死了。
若存活检查也要求数据库可用，容器会被判定不健康并反复重启，反而拖慢恢复；
因此重启只看存活，可用性交给就绪探针。

### 访问 `/api/*` 返回了前端页面？

静态托管注册顺序必须为 API → `/assets` → catch-all。官方镜像已内置正确顺序；若自行构建，请勿改为 `app.mount("/", StaticFiles(html=True))`。

### SSE 流式输出中断？

反向代理需要：

```nginx
proxy_buffering off;
proxy_read_timeout 300s;
proxy_http_version 1.1;
```

### 重启后安装状态丢失 / 管理员被重新创建？

初始化只在服务端 `installed=false` 时执行一次。出现重复初始化时，先确认 `/data` 卷持久化且 `config.json` 未丢失：

```bash
docker volume inspect flashtrip-data
docker exec flashtrip ls -la /data
```

`config.json` 中包含 `installed`、`install_id` 与 `secret_key`；丢失后可从数据库 `app_config` 镜像恢复，二者都丢失则视为全新部署。

## 数据与迁移

### SQLite 报 `database is locked`？

容器保持单进程 uvicorn（SQLite 单写者约束），禁止 `--workers > 1`。默认启用 WAL。仍频繁出现时先排查是否有外部脚本同时写同一个 `.db` 文件。

### 切换底图后标记消失了？

`setStyle()` 是破坏性操作，覆盖层需要重放；刷新页面即可恢复。

### 还能用 MySQL / PostgreSQL 吗？

不能。新版本已移除 MySQL / PostgreSQL 支持，数据库固定为 `/data/flashtrip.db` 单文件；Redis 也只剩一个连接串 `FLASHTRIP_REDIS_URL`。旧部署若仍配置了外部数据库连接串，启动时会明确报错（不会静默回退），请把数据迁移回 SQLite 后再启动。

### 离线时为什么不再跳到安装向导？

旧版本在拿不到 `/api/v1/bootstrap` 时会按「未安装」处理。现在「服务器不可达」与「未安装」严格区分：有本地快照就按快照展示并提示离线，完全没有快照则进入 `/offline` 离线页，恢复网络后自动继续。详见[离线与缓存](/guide/offline)。

## 密钥与安全

### 忘记初始管理员密码？

在容器内重置为新的随机密码（仅输出一次，并强制下次登录改密）：

```bash
docker exec -it flashtrip /app/.venv/bin/python -m app.cli admin:reset
```

### 主密钥丢了怎么办？

`FLASHTRIP_SECRET_KEY`（或 config.json 的 `secret_key`）丢失后，已加密的 LLM / 地图 / 邮件 / 天气密钥**无法解密**，只能在各设置页重新填写。这就是为什么必须备份主密钥。

### API Key 会不会进镜像或仓库？

不会。API Key 只在首次引导弹窗或设置页填写，经 Fernet 加密后存入 `/data/config.json`，不进镜像、不进仓库、不进日志（日志仅记录异常类型名）。

## 文档站

### 文档站地址是什么？

访问 [https://docs.nxxy335.top/FlashTrip/](https://docs.nxxy335.top/FlashTrip/)。文档已迁移到独立的 NY 文档中心仓库维护，不再随镜像发布，也不再占用实例的 `/FlashTrip/` 路径。
