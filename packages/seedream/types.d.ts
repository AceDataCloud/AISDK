import type { InferToolInput, Tool } from 'ai';
import type { AceMediaOptions } from './dist/index.js';

type NoInput = Record<string, never>;
export interface SeedreamImageOptions {
  prompt: string;
  model?: string;
  size?: string | null;
  response_format?: 'url' | 'b64_json' | null;
  watermark?: boolean | null;
  output_format?: 'jpeg' | 'png' | null;
  callback_url?: string;
}
export interface SeedreamGenerateInput extends SeedreamImageOptions {
  sequential_image_generation?: 'auto' | 'disabled' | null;
  sequential_image_generation_options?: { max_images?: number } | null;
  stream?: boolean | null;
  tools?: Array<'web_search'> | null;
  optimize_prompt_options?: { mode?: 'standard' | 'fast' } | null;
}
export interface SeedreamEditInput extends SeedreamImageOptions { image: string[] }
export interface SeedreamReadTools {
  seedream_get_task: Tool<{ task_id: string }, unknown>;
  seedream_list_models: Tool<NoInput, unknown>;
  seedream_list_sizes: Tool<NoInput, unknown>;
}
export interface SeedreamBillableTools {
  seedream_generate_image: Tool<SeedreamGenerateInput, unknown>;
  seedream_edit_image: Tool<SeedreamEditInput, unknown>;
}

type ReadTools = SeedreamReadTools;
type BillableTools = SeedreamBillableTools;
type AllTools = ReadTools & BillableTools;

export type SeedreamAuthorization = {
  [Name in keyof BillableTools]: {
    service: 'seedream';
    toolName: Name;
    input: InferToolInput<BillableTools[Name]>;
  };
}[keyof BillableTools];

export type SeedreamReadOptions = Pick<AceMediaOptions, 'apiKey'> & { mode?: 'read-only' };
export type SeedreamBillableOptions = Pick<AceMediaOptions, 'apiKey'> & {
  mode: 'generate';
  authorize: (call: SeedreamAuthorization) => boolean | Promise<boolean>;
};
export interface SeedreamConnection<Tools> {
  service: 'seedream';
  tools: Tools;
  close(): Promise<void>;
}

export declare function createSeedreamTools<Name extends keyof ReadTools>(
  options: SeedreamReadOptions & { tools: readonly Name[] },
): Promise<SeedreamConnection<Pick<ReadTools, Name>>>;
export declare function createSeedreamTools(options?: SeedreamReadOptions): Promise<SeedreamConnection<ReadTools>>;
export declare function createSeedreamTools<Name extends keyof AllTools>(
  options: SeedreamBillableOptions & { tools: readonly Name[] },
): Promise<SeedreamConnection<Pick<AllTools, Name>>>;
export declare function createSeedreamTools(options: SeedreamBillableOptions): Promise<SeedreamConnection<AllTools>>;
