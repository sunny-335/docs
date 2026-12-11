# Docker 部署

预构建镜像发布到 GitHub Container Registry，支持 `linux/amd64` 和 `linux/arm64`。

```text
ghcr.io/sunny-335/haloquill
```

## 单容器启动

```bash
docker run -d \
  --name haloquill \
  --restart unless-stopped \
  -p 8888:80 \
  -v haloquill-data:/app/data \
  ghcr.io/sunny-335/haloquill:latest
```

- 容器内服务监听 `80`，示例映射到宿主机 `8888`。
- `/app/data` 必须挂载持久卷，否则重建容器会丢失账号密文、密钥和推送订阅。
- 镜像内置 `/healthz` 健康检查。

如果 GHCR 包为私有，先登录：

```bash
echo "$GITHUB_TOKEN" | docker login ghcr.io -u sunny-335 --password-stdin
```

## Docker Compose

下面的示例同时启动 HaloQuill、Nginx 网关和 Halo。已有 Halo 时，删除 `halo` 服务，并将网关配置中的 `halo:8090` 改为实际地址。

```yaml
services:
  writer:
    image: ghcr.io/sunny-335/haloquill:latest
    container_name: haloquill
    restart: unless-stopped
    expose:
      - "80"
    volumes:
      - writer-data:/app/data

  gateway:
    image: nginx:1.27-alpine
    container_name: haloquill-gateway
    restart: unless-stopped
    depends_on:
      - writer
      - halo
    ports:
      - "8888:80"
    volumes:
      - ./gateway.conf:/etc/nginx/conf.d/default.conf:ro

  halo:
    image: halohub/halo:2.27
    container_name: halo
    restart: unless-stopped

volumes:
  writer-data:
```

在 Compose 文件同目录创建 `gateway.conf`：

```nginx
server {
    listen 80;
    server_name _;

    location /halo-api/ {
        proxy_pass http://halo:8090/;
        proxy_set_header Host $host;
        client_max_body_size 100m;
        proxy_request_buffering off;
    }

    location / {
        proxy_pass http://writer:80;
        proxy_set_header Host $host;
    }
}
```

启动服务：

```bash
docker compose up -d
```

生产环境建议在网关前再配置 HTTPS 证书，并限制数据卷和管理接口的访问权限。

## 为什么需要 `/halo-api`

前端所有 Halo 请求使用相对前缀 `/halo-api`，数据服务自身使用 `/app-api`。外层网关应将两者分别转发到 Halo 与 HaloQuill，避免把凭据发送给第三方服务。

转发到独立 Halo 域名的示例：

```nginx
location /halo-api/ {
    proxy_pass https://blog.example.com/;
    proxy_set_header Host blog.example.com;
    proxy_ssl_server_name on;
    client_max_body_size 100m;
    proxy_request_buffering off;
}
```

::: warning `proxy_pass` 末尾的斜杠
Halo 部署在域名根路径时，`proxy_pass` 末尾的 `/` 不能省略。否则请求可能变成 `/halo-api/apis/...`，Halo 返回 HTML 页面，登录时会出现接口解析错误。
:::

## 从源码构建镜像

```bash
git clone https://github.com/sunny-335/HaloQuill.git
cd HaloQuill

docker build -t haloquill:local .
docker run -d \
  --name haloquill \
  -p 8888:80 \
  -v haloquill-data:/app/data \
  haloquill:local
```

## 更新与备份

1. 备份 `haloquill-data` 数据卷。
2. 拉取新镜像并重建容器。
3. 检查容器日志和 `/healthz`。
4. 打开应用验证登录、同步、上传和推送。

```bash
docker pull ghcr.io/sunny-335/haloquill:latest
docker compose up -d
```

所有可用环境变量见 [源码部署与环境变量](/deployment/source#环境变量)。
