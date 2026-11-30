import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generateText, isStepCount } from 'ai';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { createSeedreamTools } from '@acedatacloud/ai-sdk-seedream';

const endpoint = 'https://seedream.mcp.acedata.cloud/mcp';
const readTool = 'seedream_get_task';
const paidTool = 'seedream_generate_image';
const input = {"task_id":"fixture-task"};
const paidInput = {"prompt":"Fixture still life"};

function schema(testInput) {
  return {
    type: 'object',
    properties: Object.fromEntries(Object.keys(testInput).map(key => [key, { type: 'string' }])),
    required: Object.keys(testInput),
  };
}

test('Seedream: built package preserves the native tool boundary and output', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (request, init) => {
    const req = new Request(request, init);
    assert.equal(req.url, endpoint);
    assert.equal(req.headers.get('authorization'), 'Bearer fixture-key');
    if (req.method === 'GET') return new Response(null, { status: 405 });
    if (req.method === 'DELETE') return new Response(null, { status: 204 });
    const message = await req.json();
    if (message.id === undefined) return new Response(null, { status: 202 });
    let result;
    if (message.method === 'initialize') {
      result = {
        protocolVersion: '2025-03-26', capabilities: { tools: {} },
        serverInfo: { name: 'local-fixture', version: '1' },
      };
    } else if (message.method === 'tools/list') {
      result = { tools: [
        { name: readTool, inputSchema: schema(input) },
        { name: paidTool, inputSchema: schema(paidInput) },
        { name: 'foreign_create', inputSchema: schema(paidInput) },
      ] };
    } else if (message.method === 'tools/call') {
      calls.push(message.params);
      result = { content: [{ type: 'text', text: 'fixture result' }] };
    } else {
      assert.fail('Unexpected MCP request: ' + message.method);
    }
    return Response.json({ jsonrpc: '2.0', id: message.id, result });
  });

  const options = { apiKey: 'fixture-key' };
  await assert.rejects(createSeedreamTools({ ...options, tools: [paidTool] }), /allowlist/);
  const readOnly = await createSeedreamTools({ ...options, tools: [readTool] });
  const billable = await createSeedreamTools({
    ...options, mode: 'generate', tools: [paidTool], authorize: () => false,
  });
  let modelCalls = 0;
  const model = createOpenAICompatible({
    name: 'fixture',
    baseURL: 'https://fixture.invalid/v1',
    apiKey: 'fixture',
    fetch: async (_url, init) => {
      const body = JSON.parse(init.body);
      const envelope = {
        id: 'fixture', model: 'fixture', object: 'chat.completion', created: 1,
        usage: { prompt_tokens: 10, completion_tokens: 2, total_tokens: 12 },
      };
      if (++modelCalls === 1) {
        const toolCall = { id: 'fixture', type: 'function', function: { name: readTool, arguments: JSON.stringify(input) } };
        return Response.json({ ...envelope, choices: [{ index: 0, finish_reason: 'tool_calls',
          message: { role: 'assistant', content: null, tool_calls: [toolCall] } }] });
      }
      assert.match(body.messages.find(message => message.role === 'tool').content, /fixture result/);
      return Response.json({ ...envelope, choices: [{ index: 0, finish_reason: 'stop',
        message: { role: 'assistant', content: 'Fixture lookup complete' } }] });
    },
  }).chatModel('fixture');
  try {
    assert.deepEqual(Object.keys(readOnly.tools), [readTool]);
    assert.deepEqual(Object.keys(billable.tools), [paidTool]);
    const result = await generateText({ model, tools: readOnly.tools, prompt: 'Read the fixture', stopWhen: isStepCount(2), maxRetries: 0 });
    assert.equal(result.text, 'Fixture lookup complete');
    assert.equal(modelCalls, 2);
    await assert.rejects(billable.tools[paidTool].execute(paidInput, { toolCallId: 'fixture', messages: [], context: {} }), /not authorized/);
    assert.deepEqual(calls, [{ name: readTool, arguments: input }]);
  } finally {
    await readOnly.close();
    await billable.close();
  }
});
