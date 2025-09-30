# Scratch Assets Crawler

一个用于下载Scratch项目资源的Node.js爬虫工具。

## 功能特性

- 📦 自动解析Scratch资源JSON文件
- ⚡ 批量下载背景、造型、声音、精灵等资源
- 🔄 智能去重，避免重复下载
- 🛡️ 完善的错误处理和重试机制
- 🌐 支持代理配置，方便网络访问
- 📊 实时进度显示和统计信息

## 安装依赖

```bash
npm install
```

## 使用方法

### 基本使用

```bash
# 运行下载脚本
npm start

# 或者直接运行
node index.js
```

### 代理配置（重点）

脚本支持通过代理服务器访问Scratch资源，特别适合需要科学上网的环境。

#### 代理设置说明

在 `index.js` 文件中，已经预设了以下代理配置：

```javascript
// 代理配置
const proxyConfig = {
  https: 'http://127.0.0.1:7890',    // HTTPS代理
  http: 'http://127.0.0.1:7890',     // HTTP代理
  socks: 'socks5://127.0.0.1:7890'  // SOCKS5代理
};
```

#### 修改代理配置

如果您需要使用不同的代理服务器，请修改 `index.js` 文件中的代理配置：

1. 打开 `index.js` 文件
2. 找到代理配置部分（约第6-11行）
3. 修改为您自己的代理地址和端口

示例：
```javascript
// 修改为您的代理配置
const proxyConfig = {
  https: 'http://your-proxy-ip:your-port',
  http: 'http://your-proxy-ip:your-port',
  socks: 'socks5://your-proxy-ip:your-port'
};
```

#### 支持的代理类型

- **HTTP代理**：适用于HTTP请求
- **HTTPS代理**：适用于HTTPS请求
- **SOCKS5代理**：支持SOCKS5协议

#### 环境变量方式（可选）

您也可以通过环境变量设置代理：

```bash
# 设置环境变量
export https_proxy=http://127.0.0.1:7890
export http_proxy=http://127.0.0.1:7890
export all_proxy=socks5://127.0.0.1:7890

# 然后运行脚本
npm start
```

## 项目结构

```
scratch-assets-crawler/
├── lib/
│   └── libraries/          # Scratch资源JSON文件
│       ├── backdrops.json  # 背景资源
│       ├── costumes.json   # 造型资源
│       ├── sounds.json     # 声音资源
│       └── sprites.json    # 精灵资源
├── static/
│   └── assets/            # 下载的资源文件存储目录
├── index.js               # 主下载脚本
├── package.json          # 项目配置
└── README.md            # 说明文档
```

## 脚本功能

1. **自动解析**：读取所有4个JSON文件并提取资源信息
2. **资源下载**：从Scratch官方服务器下载资源文件
3. **目录管理**：自动创建必要的目录结构
4. **进度显示**：实时显示下载进度和统计信息
5. **错误处理**：单个文件失败不影响整体下载
6. **文件去重**：避免重复下载相同资源

## 输出示例

运行脚本后会显示类似以下信息：

```
开始处理 backdrops.json...
找到 150 个资源
开始下载: 背景1.png
下载成功: 背景1.png (125KB)
...
下载完成！
总计: 150个资源，成功: 148个，失败: 2个
```

## 注意事项

1. 确保网络连接正常，特别是代理配置正确
2. 下载大量资源可能需要较长时间
3. 资源文件会保存在 `static/assets/` 目录中
4. 如果下载中断，可以重新运行脚本，已下载的文件会被跳过

## 故障排除

### 代理连接问题
如果出现代理连接错误，请检查：
- 代理服务器是否正常运行
- 代理地址和端口是否正确
- 防火墙设置是否允许连接

### 下载失败
如果某些资源下载失败：
- 检查网络连接
- 确认代理配置正确
- 资源可能已被移除或重命名

## 许可证

MIT License

## 支持

如有问题请提交Issue或联系开发者。
