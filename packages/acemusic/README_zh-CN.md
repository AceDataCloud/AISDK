# Vercel AI SDK 的 ACE Music 工具

使用 Node.js 22 或更高版本，在 AI SDK 应用中安装已发布的 npm 包。

```sh
npm install @acedatacloud/ai-sdk-acemusic ai zod
```

在服务端将[Ace Data Cloud 应用密钥](https://platform.acedata.cloud/console/applications)保存为 `ACEDATACLOUD_API_KEY`。使用 Vercel AI Gateway 调用语言模型时，将网关密钥保存为 `AI_GATEWAY_API_KEY`。查询已有任务时，把提交歌曲时获得的同一个任务 ID 设为 `ACE_TASK_ID`。[完整查询示例](README.md)

调用 `createAceMusicTools()` 可以查询模型、能力和已有任务。应用选择 `mode: 'generate'` 并通过 `authorize` 确认具体请求后，可以创作歌曲和歌词、上传参考、翻唱或双轨融合。保存首次返回的任务 ID，使用同一 ID 查询到终态，再关闭连接。完整示例见 [README](README.md)。

托管 MCP 开放素材工具后，只读模式可查询本人素材详情或历史。生成模式还提供单独收费的素材导入工具。将成功导入的素材 ID 与类型用于 v1.1 灵感创作。
