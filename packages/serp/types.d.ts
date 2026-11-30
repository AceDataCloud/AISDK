import type { InferToolInput, Tool } from 'ai';
import type { AceMediaOptions } from './dist/index.js';

type NoInput = Record<string, never>;
export interface SerpQueryInput {
  query: string;
  country?: string | null;
  language?: string | null;
  number?: number | null;
  page?: number | null;
}
type TimeRange = 'h' | 'd' | 'w' | 'm' | 'y' | 'qdr:h' | 'qdr:d' | 'qdr:w' | 'qdr:m' | 'qdr:y';
type ImageSize = 'large' | 'medium' | 'icon' | '2mp' | '4mp' | '6mp' | '8mp' | '10mp' | '12mp' | '15mp' | '20mp' | '40mp' | '70mp';
export type SerpSearchInput = SerpQueryInput & { time_range?: TimeRange | null } & (
  | { search_type: 'images'; image_size?: ImageSize | null }
  | { search_type?: 'search' | 'news' | 'maps' | 'places' | 'videos'; image_size?: never }
);
export interface SerpReadTools {
  serp_list_search_types: Tool<NoInput, unknown>;
  serp_list_countries: Tool<NoInput, unknown>;
  serp_list_languages: Tool<NoInput, unknown>;
  serp_list_time_ranges: Tool<NoInput, unknown>;
}
export interface SerpBillableTools {
  serp_google_search: Tool<SerpSearchInput, unknown>;
  serp_google_images: Tool<SerpQueryInput & { image_size?: ImageSize | null }, unknown>;
  serp_google_news: Tool<SerpQueryInput & { time_range?: TimeRange | null }, unknown>;
  serp_google_videos: Tool<SerpQueryInput, unknown>;
  serp_google_places: Tool<SerpQueryInput, unknown>;
  serp_google_maps: Tool<SerpQueryInput, unknown>;
}

type ReadTools = SerpReadTools;
type BillableTools = SerpBillableTools;
type AllTools = ReadTools & BillableTools;

export type SerpAuthorization = {
  [Name in keyof BillableTools]: {
    service: 'serp';
    toolName: Name;
    input: InferToolInput<BillableTools[Name]>;
  };
}[keyof BillableTools];

export type SerpReadOptions = Pick<AceMediaOptions, 'apiKey'> & { mode?: 'read-only' };
export type SerpBillableOptions = Pick<AceMediaOptions, 'apiKey'> & {
  mode: 'generate';
  authorize: (call: SerpAuthorization) => boolean | Promise<boolean>;
};
export interface SerpConnection<Tools> {
  service: 'serp';
  tools: Tools;
  close(): Promise<void>;
}

export declare function createSerpTools<Name extends keyof ReadTools>(
  options: SerpReadOptions & { tools: readonly Name[] },
): Promise<SerpConnection<Pick<ReadTools, Name>>>;
export declare function createSerpTools(options?: SerpReadOptions): Promise<SerpConnection<ReadTools>>;
export declare function createSerpTools<Name extends keyof AllTools>(
  options: SerpBillableOptions & { tools: readonly Name[] },
): Promise<SerpConnection<Pick<AllTools, Name>>>;
export declare function createSerpTools(options: SerpBillableOptions): Promise<SerpConnection<AllTools>>;
