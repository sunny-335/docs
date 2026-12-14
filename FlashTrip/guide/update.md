# 版本更新

镜像发布后，任选一种方式更新。数据保存在 `flashtrip-data` 卷中，不会随容器删除丢失。

::: danger 关键前提
主密钥默认在首次启动时自动生成并持久化到 `/data/config.json`，随数据卷一起保留。若你显式设置了 `FLASHTRIP_SECRET_KEY`，更新时必须沿用同一个值，否则已加密的 API Key 无法解密。
:::

## 一键脚本

自动继承旧容器的环境变量、端口、卷与重启策略，启动失败自动回滚：

```bash
sh scripts/update.sh
```

## 单行命令

不依赖仓库，参数按实际部署调整：

```bash
docker pull ghcr.io/sunny-335/flashtrip:latest \
  && docker rm -f flashtrip \
  && docker run -d --name flashtrip -p 8000:8000 \
     -v flashtrip-data:/data -e TZ=Asia/Shanghai \
     --restart unless-stopped ghcr.io/sunny-335/flashtrip:latest
```

## Docker Compose

```bash
docker compose pull && docker compose up -d --force-recreate
```

## 更新后确认

```bash
docker exec flashtrip curl -fsS http://127.0.0.1:8000/api/v1/health/live
```

容器启动时会自动执行数据库迁移（`alembic upgrade head`），无需手动操作。

## 在应用内检查更新

「设置 → 版本与更新」会自动对比远端最新版本；有新版本时点「立即更新」会弹出
已按当前部署填好端口与主密钥的更新命令，复制到服务器粘贴执行即可。

命令里的 `-p 宿主端口:容器端口` 分开取值：

- 容器端口来自 `FLASHTRIP_PORT`（默认 8000）；
- 宿主端口来自 `FLASHTRIP_HOST_PORT`，未设置时回退 8000。

把实例映射到宿主 8080（`-p 8080:8000`）时，记得同时设置 `-e FLASHTRIP_HOST_PORT=8080`，
否则生成的更新命令会退回 `-p 8000:8000`，更新后访问端口就变了。

## 镜像标签

标签为语义化版本（开发期 `0.x.y`），可用标签：

- `0.4.0`：精确版本，内容不可变，适合固定部署
- `0.4`：次版本浮动标签，随 0.4.x 自动前移
- `latest`：main 分支最新构建

生产部署建议固定到精确版本（如 `0.4.0`），升级时再显式改版本号。

## 更新日志

### 0.4.0

- 每日天气提醒：到点后的第一次巡检即补发，当天只发一次（派发日期持久化，跨天重置、重启不重发）
- 底图快速切换以最后一次点击为准排队处理，切换失败回滚并回写画布实际底图
- 离线首屏：服务器不可达且无本地快照时只进离线页，不再被误判为未安装
- 更新命令区分宿主端口 `FLASHTRIP_HOST_PORT`（未设置回退 8000）与容器端口 `FLASHTRIP_PORT`
- 设置页按角色隐藏 AI / 地图 / 天气 / 邮件 / 对象存储 / 备份分区，账户页解锁与主密钥仅管理员可见
- 上传要求行程内 `moment:write`（原 `trip:read`）：只读成员不能再上传，公开瞬间图片仍可匿名读取
- 健康检查拆分 `/api/v1/health/live`（存活，不查库）与 `/api/v1/health/ready`（就绪），Docker 健康检查改用存活探针

### 0.3.0

- 仅保留 SQLite + Redis 连接串，移除 MySQL / PostgreSQL；完善离线缓存并把文档迁出到独立仓库

