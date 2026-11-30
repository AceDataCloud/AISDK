import { generateText } from 'ai';
import { createSerpTools } from '@acedatacloud/ai-sdk-serp';

async function consumer(model: Parameters<typeof generateText>[0]['model']) {
  const readOnly = await createSerpTools({ tools: ['serp_list_search_types'] });
  await generateText({ model, prompt: 'Check the fixture', tools: readOnly.tools });
  await readOnly.tools.serp_list_search_types.execute!({}, { toolCallId: 'fixture', messages: [], context: {} });
  // @ts-expect-error Billable tools are absent from this read-only connection.
  readOnly.tools.serp_google_search;
  // @ts-expect-error A different service is never accepted by the tool allowlist.
  await createSerpTools({ tools: ['foreign_create'] });
  // @ts-expect-error Billable mode requires application authorization.
  await createSerpTools({ mode: 'generate' });
  const billable = await createSerpTools({
    mode: 'generate',
    tools: ['serp_google_search'],
    authorize: call => call.service === 'serp',
  });
  await billable.tools.serp_google_search.execute!({"query":"Fixture query"}, { toolCallId: 'fixture', messages: [], context: {} });
  // @ts-expect-error Tool input follows the service's own parameter names.
  await billable.tools.serp_google_search.execute!({ task_id: 'wrong field' }, { toolCallId: 'fixture', messages: [], context: {} });
  await readOnly.close();
  await billable.close();
}

void consumer;
