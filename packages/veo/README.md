# Veo by Ace Data Cloud

Generate Veo videos from text or reference frames, then look up the original task ID.

Install the public package in your AI SDK application with Node.js 22 or later.

```sh
npm install @acedatacloud/ai-sdk-veo@0.1.0 ai zod
```

## Connect and run a scoped tool

Open [Ace Data Cloud Applications](https://platform.acedata.cloud/console/applications?utm_source=vercel_ai_sdk&utm_medium=integration&utm_campaign=evergreen), select General application or the service application, and use **Keys / Manage Keys → Create**. Grant the relevant endpoint permissions and keep the raw key in your server environment as `ACEDATACLOUD_API_KEY`.

Start with an existing task ID. A successful creation may return a pending task ID that you can use in the lookup tool.

```ts
import { generateText, gateway, isStepCount } from 'ai';
import { createVeoTools } from '@acedatacloud/ai-sdk-veo';

const taskId = process.env.ACE_TASK_ID;
if (!taskId) throw new Error('Set ACE_TASK_ID to your existing task ID.');

const connection = await createVeoTools({ tools: ['veo_get_task'] });
try {
  const { text } = await generateText({
    model: gateway('openai/gpt-5-mini'),
    prompt: "Check the status of the existing task ID " + taskId,
    tools: connection.tools,
    stopWhen: isStepCount(2),
    maxRetries: 0,
  });
  console.log(text);
} finally {
  await connection.close();
}
```

Set `AI_GATEWAY_API_KEY` for the example's model and use an Ace application key with the required tool permissions. Model inference and Ace usage are separately billed.

### Billable tools

Pass `mode: "generate"` to enable billable generation. The application-provided `authorize` callback must return `true` for each billable input. The connector keeps the original response and does not retry an uncertain paid call. Inspect the original request or task before resubmitting.

Read-only tools include `veo_get_task`, `veo_list_models`.

Billable tools include `veo_text_to_video`, `veo_image_to_video`.

[中文](README_zh-CN.md)
