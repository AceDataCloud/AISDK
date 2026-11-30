import { generateText } from 'ai';
import { createSeedreamTools } from '@acedatacloud/ai-sdk-seedream';

async function consumer(model: Parameters<typeof generateText>[0]['model']) {
  const readOnly = await createSeedreamTools({ tools: ['seedream_get_task'] });
  await generateText({ model, prompt: 'Check the fixture', tools: readOnly.tools });
  await readOnly.tools.seedream_get_task.execute!({"task_id":"fixture-task"}, { toolCallId: 'fixture', messages: [], context: {} });
  // @ts-expect-error Billable tools are absent from this read-only connection.
  readOnly.tools.seedream_generate_image;
  // @ts-expect-error A different service is never accepted by the tool allowlist.
  await createSeedreamTools({ tools: ['foreign_create'] });
  // @ts-expect-error Billable mode requires application authorization.
  await createSeedreamTools({ mode: 'generate' });
  const billable = await createSeedreamTools({
    mode: 'generate',
    tools: ['seedream_generate_image'],
    authorize: call => call.service === 'seedream',
  });
  await billable.tools.seedream_generate_image.execute!({"prompt":"Fixture still life"}, { toolCallId: 'fixture', messages: [], context: {} });
  // @ts-expect-error Tool input follows the service's own parameter names.
  await billable.tools.seedream_generate_image.execute!({ task_id: 'wrong field' }, { toolCallId: 'fixture', messages: [], context: {} });
  await readOnly.close();
  await billable.close();
}

void consumer;
