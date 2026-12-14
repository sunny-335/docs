# 部署与首次引导

瞬旅 FlashTrip 以单镜像交付：前端构建产物与后端 API 由同一个 FastAPI 进程托管。数据库固定为 SQLite（落在 `/data` 卷中），**不需要也不能再额外启动 MySQL / PostgreSQL**；Redis 为可选项，默认零配置即可运行。

## Docker 运行（默认 SQLite 零配置）

```bash
docker run -d --name flashtrip \
  -p 8000:8000 \
  -v flashtrip-data:/data \
  -e TZ=Asia/Shanghai \
  --restart unless-stopped \
  ghcr.io/sunny-335/flashtrip:latest
```

浏览器打开 `http://localhost:8000/` 即可使用。首次启动会自动：

1. 生成并持久化主密钥到 `/data/config.json`（**不会出现在日志中**，后续启动复用）；
2. 创建管理员账号，并在部署日志中输出一次初始密码（标记为敏感信息）；
3. 在 `/data/flashtrip.db` 建库并执行迁移，之后启动不再重复初始化。

```bash
docker logs flashtrip | grep -A5 "首次启动初始化完成"
```

```
==================================================================
 瞬旅 FlashTrip · 首次启动初始化完成（管理员账号已自动创建）
   用户名：admin
   初始密码：Kq9#mZ2!vTn7xP$w
   ⚠ 敏感信息：仅本次输出，请立即保存；首次登录后会强制修改密码。
==================================================================
```

首次登录会弹出不可关闭的改密弹窗；改密完成后弹出 AI 连接配置（可「稍后配置」，之后在设置页补配）。

健康检查分两个口径：

```bash
# 存活（进程能响应）：不查数据库，Docker HEALTHCHECK 用的就是它
curl http://localhost:8000/api/v1/health/live

# 就绪（数据库可用 + 前端产物存在）：未就绪返回 503，供反代 / 编排系统摘流
curl -f http://localhost:8000/api/v1/health/ready

# 详细状态：始终 200，数据库异常时 status=degraded，供设置页与排障查看
curl http://localhost:8000/api/v1/health
```

::: warning 端口与反向代理
容器默认监听 8000。仅更换宿主机端口用 `-p 6781:8000`；如需容器内一并改端口，加 `-e FLASHTRIP_PORT=6781` 并配合 `-p 6781:6781`。反向代理目标必须与容器内端口一致，否则返回 502。宿主端口如与容器端口不同，再补一个 `-e FLASHTRIP_HOST_PORT=6781`，设置页生成的更新命令才会保留正确的映射。
:::

## Docker Compose

项目根目录提供 `docker-compose.yml`，默认只启动应用容器：

```bash
docker compose up -d
```

### 可选：启用 Redis

Redis 只用一个连接串配置，没有 HOST / PORT / PASSWORD / DB 这类结构化变量：

```bash
# 1) 选择容器内 Redis（compose 里的 redis 服务）
echo 'FLASHTRIP_REDIS_URL=redis://redis:6379/0' >> .env
docker compose --profile redis up -d

# 2) 或连接外部 Redis（不启用 profile，只注入连接串）
echo 'FLASHTRIP_REDIS_URL=redis://:密码@redis.example.com:6379/0' >> .env
docker compose up -d
```

连接串格式：

```text
redis://[username][:password@]host[:port][/db-number]
```

| 场景 | 连接串示例 |
| --- | --- |
| 无密码（本地 / 内网 Docker，最常见） | `redis://172.17.0.1:6379/0` |
| 有密码、无用户名（冒号不能省） | `redis://:yourpassword@172.17.0.1:6379/0` |
| 用户名 + 密码（Redis 6+ ACL） | `redis://default:yourpassword@172.17.0.1:6379/0` |

留空即不启用 Redis，系统回退到进程内事件总线（单实例部署足够）。

## 环境变量

| 变量 | 说明 |
| --- | --- |
| `FLASHTRIP_SECRET_KEY` | 主密钥：加密 LLM / 地图 / 邮件 / 天气密钥。留空则首次启动自动生成并持久化，**不会输出到日志** |
| `FLASHTRIP_ADMIN_USERNAME` | 自动创建的管理员用户名，默认 `admin` |
| `FLASHTRIP_ADMIN_PASSWORD` | 可选：指定初始密码（须满足管理员策略）；留空则随机生成并输出一次 |
| `FLASHTRIP_DATABASE_URL` | 可选：仅用于覆盖 SQLite 文件位置（如 `sqlite:////data/custom.db`）；非 sqlite 连接串会被拒绝 |
| `FLASHTRIP_REDIS_URL` | 可选：Redis 唯一配置项，完整连接串（见上一节） |
| `FLASHTRIP_PORT` | 容器内监听端口（默认 8000） |
| `FLASHTRIP_HOST_PORT` | 宿主端口，仅用于设置页生成更新命令的 `-p` 映射；留空回退 8000 |
| `FLASHTRIP_DATA_DIR` | 数据目录（默认 `/data`） |
| `FLASHTRIP_STATIC_DIR` | 前端静态目录（默认 `/app/app/static`） |
| `FLASHTRIP_LOG_LEVEL` | 日志级别（默认 INFO） |
| `TZ` | 时区（默认 Asia/Shanghai） |

::: tip
业务配置的权威来源是 `/data/config.json`，环境变量只承载引导级参数。主密钥丢失后密文不可解，请备份 `/data` 卷。
:::

::: warning 数据库支持范围
MySQL / PostgreSQL 支持已移除。旧部署若在 `config.json` 或环境变量里留了外部数据库连接串，启动会明确报错而不是静默回退——请把数据迁移回 SQLite 单文件后再启动。
:::

## 忘记初始密码

```bash
docker exec -it flashtrip /app/.venv/bin/python -m app.cli admin:reset
```

命令会生成新的随机密码并仅输出一次，同时强制下次登录改密。

## 离线使用

部署完成后浏览器首次访问即可安装为 PWA（manifest + Service Worker）。已访问的页面与只读数据会缓存到本地：断网或后端不可达时仍可浏览，顶部会出现「当前离线」提示；离线能力详见[离线与缓存](/guide/offline)。

## 文档站

文档已独立维护在 [NY 文档中心 · 瞬旅](https://docs.nxxy335.top/FlashTrip/)，不再随镜像发布，也不再占用容器内的 `/FlashTrip/` 路径。
