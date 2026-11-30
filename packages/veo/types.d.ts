import type { InferToolInput, Tool } from 'ai';
import type { AceMediaOptions } from './dist/index.js';

type NoInput = Record<string, never>;
type VeoModel = 'veo3' | 'veo3-fast' | 'veo31' | 'veo31-fast' | 'veo31-fast-ingredients';
export type VeoTaskInput = { task_id: string; trace_id?: string } | { task_id?: string; trace_id: string };
export interface VeoTextInput {
  prompt: string;
  model?: Exclude<VeoModel, 'veo31-fast-ingredients'>;
  aspect_ratio?: '16:9' | '9:16';
  resolution?: '4k' | '1080p' | 'gif' | null;
  translation?: boolean;
  callback_url?: string;
}
export interface VeoImageInput extends Omit<VeoTextInput, 'model'> {
  image_urls: string[];
  model?: VeoModel;
}
export interface VeoReadTools {
  veo_get_task: Tool<VeoTaskInput, unknown>;
  veo_list_models: Tool<NoInput, unknown>;
}
export interface VeoBillableTools {
  veo_text_to_video: Tool<VeoTextInput, unknown>;
  veo_image_to_video: Tool<VeoImageInput, unknown>;
}

type ReadTools = VeoReadTools;
type BillableTools = VeoBillableTools;
type AllTools = ReadTools & BillableTools;

export type VeoAuthorization = {
  [Name in keyof BillableTools]: {
    service: 'veo';
    toolName: Name;
    input: InferToolInput<BillableTools[Name]>;
  };
}[keyof BillableTools];

export type VeoReadOptions = Pick<AceMediaOptions, 'apiKey'> & { mode?: 'read-only' };
export type VeoBillableOptions = Pick<AceMediaOptions, 'apiKey'> & {
  mode: 'generate';
  authorize: (call: VeoAuthorization) => boolean | Promise<boolean>;
};
export interface VeoConnection<Tools> {
  service: 'veo';
  tools: Tools;
  close(): Promise<void>;
}

export declare function createVeoTools<Name extends keyof ReadTools>(
  options: VeoReadOptions & { tools: readonly Name[] },
): Promise<VeoConnection<Pick<ReadTools, Name>>>;
export declare function createVeoTools(options?: VeoReadOptions): Promise<VeoConnection<ReadTools>>;
export declare function createVeoTools<Name extends keyof AllTools>(
  options: VeoBillableOptions & { tools: readonly Name[] },
): Promise<VeoConnection<Pick<AllTools, Name>>>;
export declare function createVeoTools(options: VeoBillableOptions): Promise<VeoConnection<AllTools>>;
