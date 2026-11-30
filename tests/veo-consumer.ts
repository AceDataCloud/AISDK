import { generateText } from 'ai';
import { createVeoTools } from '@acedatacloud/ai-sdk-veo';

async function consumer(model: Parameters<typeof generateText>[0]['model']) {
  const readOnly = await createVeoTools({ tools: ['veo_get_task'] });
  await generateText({ model, prompt: 'Check the fixture', tools: readOnly.tools });
  await readOnly.tools.veo_get_task.execute!({"task_id":"fixture-task"}, { toolCallId: 'fixture', messages: [], context: {} });
  // @ts-expect-error Billable tools are absent from this read-only connection.
  readOnly.tools.veo_text_to_video;
  // @ts-expect-error A different service is never accepted by the tool allowlist.
  await createVeoTools({ tools: ['foreign_create'] });
  // @ts-expect-error Billable mode requires application authorization.
  await createVeoTools({ mode: 'generate' });
  const billable = await createVeoTools({
    mode: 'generate',
    tools: ['veo_text_to_video'],
    authorize: call => call.service === 'veo',
  });
  await billable.tools.veo_text_to_video.execute!({"prompt":"Fixture prompt"}, { toolCallId: 'fixture', messages: [], context: {} });
  // @ts-expect-error Tool input follows the service's own parameter names.
  await billable.tools.veo_text_to_video.execute!({ task_id: 'wrong field' }, { toolCallId: 'fixture', messages: [], context: {} });
  await readOnly.close();
  await billable.close();
}

void consumer;
