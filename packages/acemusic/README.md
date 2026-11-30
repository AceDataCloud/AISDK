# ACE Music tools for the Vercel AI SDK

Use the ACE Music hosted MCP server to write songs and lyrics, upload MP3 references, make covers, blend two tracks, and look up the original task in an AI SDK application.

Install the published package in an AI SDK application using Node.js 22 or later.

```sh
npm install @acedatacloud/ai-sdk-acemusic ai zod
```

Store your [Ace Data Cloud application API key](https://platform.acedata.cloud/console/applications) as `ACEDATACLOUD_API_KEY` on the server. This example uses the [Vercel AI Gateway](https://vercel.com/ai-gateway) for the language model and reads an existing ACE Music task. Set `AI_GATEWAY_API_KEY` for the Gateway and `ACE_TASK_ID` to the task ID you received when submitting the track.

```ts
import { generateText, gateway, isStepCount } from 'ai';
import { createAceMusicTools } from '@acedatacloud/ai-sdk-acemusic';

// Set ACEDATACLOUD_API_KEY, AI_GATEWAY_API_KEY, and the ID of an existing task.
const taskId = process.env.ACE_TASK_ID;
if (!taskId) throw new Error('Set ACE_TASK_ID to an existing task ID.');

const connection = await createAceMusicTools({ tools: ['acemusic_get_task'] });
try {
  const { text } = await generateText({
    model: gateway('openai/gpt-5-mini'),
    prompt: `Check the status of the existing ACE Music task ${taskId}.`,
    tools: { acemusic_get_task: connection.tools.acemusic_get_task },
    stopWhen: isStepCount(2),
  });
  console.log(text);
} finally {
  await connection.close();
}
```

The default connection exposes read-only tools. For paid tools, select `mode: 'generate'` and supply an application-controlled `authorize` callback that checks each tool and its arguments. Keep the original task ID and use it to check the task until terminal.

[Tool catalog](https://acemusic.mcp.acedata.cloud/.well-known/mcp/server-card.json) · [API guide](https://platform.acedata.cloud/documents/acemusic)

When the hosted MCP enables reference assets, read-only mode can get an owned asset or list its history. Generate mode also exposes the separately paid asset import tool. Pass the resulting asset ID and type together to v1.1 idea generation.
