/**
 * 与测试版后端（8765）对齐的类型定义。
 * 正式后端就绪后在这里扩展，不在页面里改。
 */

export type JobStatus = "queued" | "processing" | "ready" | "failed" | "cancelled";

export type JobStepState = "pending" | "running" | "done" | "failed" | "skipped";

export interface JobStep {
  label: string;
  state: JobStepState;
  detail?: string;
}

/** 后端 vision_profile() 的页面可读结构（分析页 / 记忆检索页共用） */
export interface VisionProfile {
  weights: string;
  trunk: string;
  speed: string;
  speed_note: string;
  supplement: string;
  supplement_note: string;
  mode: string;
  label: string;
}

export interface JobCoverage {
  speech?: number;
  persons?: number;
  objects?: number;
  events?: number;
  images?: number;
  score?: number;
  person_names?: string[];
  object_names?: string[];
}

export interface JobSourceInfo {
  duration_sec?: number;
  has_audio?: boolean;
  codec?: string;
  width?: number;
  height?: number;
  [key: string]: unknown;
}

export interface JobSummary {
  source?: JobSourceInfo;
  vision?: {
    frames?: number;
    fps?: number;
    open_vocab?: boolean;
    open_objects_total?: number;
    [key: string]: unknown;
  };
  asr?: { status?: string; segments?: number; provider?: string; [key: string]: unknown };
  merged?: { speech?: number; frames?: number; [key: string]: unknown };
  memory?: { status?: string; events?: number; images?: number; [key: string]: unknown };
  [key: string]: unknown;
}

export interface JobWarnings {
  asr?: string;
  vision?: string;
  memory?: string;
}

export interface JobBrief {
  id: string;
  name?: string;
  status: JobStatus;
  created_at?: string;
  finished_at?: string;
  retry_count?: number;
  builtin?: boolean;
  progress?: number;
  stage?: string;
  message?: string;
  error?: string | null;
  steps?: Record<string, JobStep>;
  summary?: JobSummary;
  coverage?: JobCoverage;
  vision_profile?: VisionProfile | null;
  warnings?: JobWarnings;
  warning?: string | null;
  media_base?: string;
  fast?: boolean | null;
  open_vocab?: boolean | null;
  weights?: string | null;
  asr_kind?: string | null;
  superseded_by?: string | null;
  memory?: { status?: string; events?: number; images?: number; error?: string } | null;
}

export type JobDetail = JobBrief;

export interface QueueState {
  paused?: boolean;
  pending?: number;
  active?: string | null;
}

export interface JobsResponse {
  jobs: JobBrief[];
  asr_service?: string;
  queue?: QueueState;
}

export interface SpeechSegment {
  segment_id?: string;
  start: number;
  end: number;
  text: string;
  speaker_id?: string | null;
  confidence?: number | null;
  emotion?: string | null;
  language?: string | null;
  audio_event?: string | null;
}

export interface VisualObject {
  label: string;
  confidence: number;
  bbox: number[];
}

export interface VisualFace {
  bbox: number[];
  known?: boolean;
  name?: string | null;
}

export interface VisualFrame {
  time_sec: number;
  objects?: VisualObject[];
  faces?: VisualFace[];
}

export interface VisualTimeline {
  width: number;
  height: number;
  frames: VisualFrame[];
  frames_dir?: string;
}

export interface TimelineMeta {
  video?: string;
  duration_sec?: number;
  speakers?: string[];
  asr_service?: string;
  asr_error?: string | null;
  asr_provider?: string | null;
  asr_status?: string | null;
  asr_off?: boolean | null;
  model_name?: string | null;
  model_load_sec?: number | null;
  inference_sec?: number | null;
  process_sec?: number | null;
  peak_memory_mb?: number | null;
  visual_sample_fps?: number | string | null;
  visual_weights?: string | null;
  visual_labels?: number | null;
  visual_open_vocab?: boolean | null;
  visual_open_objects?: number | null;
  [key: string]: unknown;
}

export interface Timeline {
  meta: TimelineMeta;
  speech: SpeechSegment[];
  visual: VisualTimeline;
}

export interface MemoryImage {
  url?: string;
  timestamp?: number;
  [key: string]: unknown;
}

export interface MemoryHit {
  event_id: string;
  source_video?: string;
  start_time?: number;
  end_time?: number;
  start_timestamp?: string;
  end_timestamp?: string;
  persons?: string[];
  persons_zh?: string[];
  objects?: string[];
  objects_zh?: string[];
  speech?: string[];
  description?: string;
  people_count?: number;
  score?: number;
  locations?: { label_zh?: string; position?: string }[];
  cover?: MemoryImage | null;
  images?: MemoryImage[];
  vision_profile?: VisionProfile | null;
}

export interface MemoryQueryResult {
  question: string;
  answer?: string;
  generated_by?: "llm" | "fallback" | string;
  note?: string | null;
  count?: number;
  hits?: MemoryHit[];
  model?: string;
  llm_ready?: boolean;
  plan?: Record<string, unknown>;
}
