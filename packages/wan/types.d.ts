import type { InferToolInput, Tool } from 'ai';
import type { AceMediaOptions } from './dist/index.js';

type NoInput = Record<string, never>;
export interface WanVideoInput {
  prompt: string;
  negative_prompt?: string;
  duration?: 5 | 10 | 15 | null;
  resolution?: '480P' | '720P' | '1080P';
  audio?: boolean;
  audio_url?: string | null;
  prompt_extend?: boolean;
  size?: string | null;
  timeout?: number | null;
  callback_url?: string | null;
}
export interface WanReferenceInput extends WanVideoInput {
  image_url: string;
  model?: 'wan2.6-i2v' | 'wan2.6-r2v' | 'wan2.6-i2v-flash';
  reference_video_urls?: string[] | string | null;
  shot_type?: 'single' | 'multi' | null;
}
export interface WanReadTools {
  wan_get_task: Tool<{ task_id: string }, unknown>;
  wan_list_models: Tool<NoInput, unknown>;
  wan_list_resolutions: Tool<NoInput, unknown>;
}
export interface WanBillableTools {
  wan_generate_video: Tool<WanVideoInput, unknown>;
  wan_generate_video_from_image: Tool<WanReferenceInput, unknown>;
}

type ReadTools = WanReadTools;
type BillableTools = WanBillableTools;
type AllTools = ReadTools & BillableTools;

export type WanAuthorization = {
  [Name in keyof BillableTools]: {
    service: 'wan';
    toolName: Name;
    input: InferToolInput<BillableTools[Name]>;
  };
}[keyof BillableTools];

export type WanReadOptions = Pick<AceMediaOptions, 'apiKey'> & { mode?: 'read-only' };
export type WanBillableOptions = Pick<AceMediaOptions, 'apiKey'> & {
  mode: 'generate';
  authorize: (call: WanAuthorization) => boolean | Promise<boolean>;
};
export interface WanConnection<Tools> {
  service: 'wan';
  tools: Tools;
  close(): Promise<void>;
}

export declare function createWanTools<Name extends keyof ReadTools>(
  options: WanReadOptions & { tools: readonly Name[] },
): Promise<WanConnection<Pick<ReadTools, Name>>>;
export declare function createWanTools(options?: WanReadOptions): Promise<WanConnection<ReadTools>>;
export declare function createWanTools<Name extends keyof AllTools>(
  options: WanBillableOptions & { tools: readonly Name[] },
): Promise<WanConnection<Pick<AllTools, Name>>>;
export declare function createWanTools(options: WanBillableOptions): Promise<WanConnection<AllTools>>;
