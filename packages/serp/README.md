# Google Search (SERP) by Ace Data Cloud

Retrieve structured Google search results with geographic, language, and pagination controls.

Install the public package in your AI SDK application with Node.js 22 or later.

```sh
npm install @acedatacloud/ai-sdk-serp@0.1.0 ai zod
```

## Connect and run a scoped tool

Open [Ace Data Cloud Applications](https://platform.acedata.cloud/console/applications?utm_source=vercel_ai_sdk&utm_medium=integration&utm_campaign=evergreen), select General application or the service application, and use **Keys / Manage Keys → Create**. Grant the relevant endpoint permissions and keep the raw key in your server environment as `ACEDATACLOUD_API_KEY`.

The default exposes search metadata only. Every Google search call requires application approval.

```ts
import { generateText, gateway, isStepCount } from 'ai';
import { createSerpTools } from '@acedatacloud/ai-sdk-serp';

const connection = await createSerpTools({ tools: ['serp_list_search_types'] });
try {
  const { text } = await generateText({
    model: gateway('openai/gpt-5-mini'),
    prompt: "List the supported Google search types.",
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

Pass `mode: "generate"` to enable billable search calls. The application-provided `authorize` callback must return `true` for each billable input. The connector keeps the original response and does not retry an uncertain paid call. Inspect the original request or task before resubmitting.

Read-only tools include `serp_list_search_types`, `serp_list_countries`, `serp_list_languages`, `serp_list_time_ranges`.

Billable tools include `serp_google_search`, `serp_google_images`, `serp_google_news`, `serp_google_videos`, `serp_google_places`, `serp_google_maps`.

[中文](README_zh-CN.md)
