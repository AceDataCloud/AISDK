import { generateText } from 'ai';
import { createWanTools } from '@acedatacloud/ai-sdk-wan';

async function consumer(model: Parameters<typeof generateText>[0]['model']) {
  const readOnly = await createWanTools({ tools: ['wan_get_task'] });
  await generateText({ model, prompt: 'Check the fixture', tools: readOnly.tools });
  await readOnly.tools.wan_get_task.execute!({"task_id":"fixture-task"}, { toolCallId: 'fixture', messages: [], context: {} });
  // @ts-expect-error Billable tools are absent from this read-only connection.
  readOnly.tools.wan_generate_video;
  // @ts-expect-error A different service is never accepted by the tool allowlist.
  await createWanTools({ tools: ['foreign_create'] });
  // @ts-expect-error Billable mode requires application authorization.
  await createWanTools({ mode: 'generate' });
  const billable = await createWanTools({
    mode: 'generate',
    tools: ['wan_generate_video'],
    authorize: call => call.service === 'wan',
  });
  await billable.tools.wan_generate_video.execute!({"prompt":"Fixture lake"}, { toolCallId: 'fixture', messages: [], context: {} });
  // @ts-expect-error Tool input follows the service's own parameter names.
  await billable.tools.wan_generate_video.execute!({ task_id: 'wrong field' }, { toolCallId: 'fixture', messages: [], context: {} });
  await readOnly.close();
  await billable.close();
}

void consumer;
