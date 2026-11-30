# Seedream by Ace Data Cloud

此包提供独立的 Seedream AI SDK 工具。使用 Node.js 22 或更高版本，在 AI SDK 应用中安装已发布的 npm 包。

```sh
npm install @acedatacloud/ai-sdk-seedream@0.1.0 ai zod
```

在 [Ace Data Cloud 控制台](https://platform.acedata.cloud/console/applications?utm_source=vercel_ai_sdk&utm_medium=integration&utm_campaign=evergreen) 的应用密钥管理中创建密钥，确认所需接口权限和可用余额。将原始应用密钥写入服务端环境变量 `ACEDATACLOUD_API_KEY`，无需添加 Bearer。

通过 `createSeedreamTools()` 建立连接，默认只暴露只读工具。创建请求返回任务 ID 后，使用同一个 ID 查询结果。 计费工具需要显式设置 `mode: "generate"`，由应用自己的 `authorize` 回调逐次批准。处理不明时先查原请求记录，避免重复计费。

连接用完后调用 `close()`。模型调用和 Ace 服务用量分别计费。[英文示例及工具列表](README.md)
