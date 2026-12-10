import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ContentCard } from "@/components/ui/ContentCard";
import { StatCard } from "@/components/ui/StatCard";
import { toast } from "@/components/ui/Toast";
import { Brain, Clock, Film, Search, Sparkles, Upload } from "lucide-react";

const steps = [
  {
    icon: Film,
    title: "视频解析",
    description: "抽帧、识别人物与场景，保留时间与地点线索。",
  },
  {
    icon: Sparkles,
    title: "事件提取",
    description: "语音转写与视觉信息合成一段可理解的生活事件。",
  },
  {
    icon: Brain,
    title: "写入记忆",
    description: "事件沉淀为长期记忆，随时用自然语言找回。",
  },
];

function handleUpload() {
  toast.info("上传接口尚未接入", {
    description: "当前为界面预览，后端接入后即可上传视频。",
  });
}

export default function AnalyzePage() {
  return (
    <div className="space-y-10">
      <PageHeader
        title="视频分析"
        description="上传生活视频，系统将自动提取事件、人物与语音，构建可检索的记忆。"
        actions={
          <Button onClick={handleUpload}>
            <Upload size={16} />
            上传视频
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="已分析视频" value="—" icon={Film} hint="等待接入后端" />
        <StatCard label="提取事件" value="—" icon={Sparkles} hint="来自视频分析" />
        <StatCard label="累计时长" value="—" icon={Clock} hint="所有已分析视频" />
      </div>

      <section className="space-y-4">
        <SectionHeader
          title="最近任务"
          description="上传后的视频任务会显示在这里。"
          actions={<Badge variant="outline">0 个任务</Badge>}
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(260px,1fr)]">
          <Card className="overflow-hidden border-dashed transition-colors hover:border-[var(--color-brand-border)]">
            <button
              type="button"
              onClick={handleUpload}
              className="group flex w-full flex-col items-center justify-center gap-2 px-6 py-14 text-center transition-colors hover:bg-[var(--color-muted)]/50"
            >
              <span className="mb-1 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--color-brand-border)] bg-[var(--color-brand-soft)] text-[var(--color-brand)] transition-transform duration-[var(--transition-normal)] group-hover:-translate-y-0.5">
                <Upload size={22} strokeWidth={1.6} />
              </span>
              <span className="text-body font-medium">上传第一段生活视频</span>
              <span className="max-w-sm text-caption leading-6 text-[var(--color-muted-foreground)]">
                支持 MP4 / MOV。后端接入后可拖拽上传并自动开始分析。
              </span>
              <span className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-3 text-caption font-medium shadow-xs">
                选择视频
              </span>
            </button>
          </Card>

          <ContentCard title="分析流程" description="上传后自动完成" icon={Sparkles}>
            <ol className="space-y-4">
              {steps.map(({ icon: Icon, title, description }, index) => (
                <li key={title} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-muted-foreground)]">
                    <Icon size={13} strokeWidth={1.7} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium leading-tight">
                      {index + 1}. {title}
                    </p>
                    <p className="mt-1 text-caption leading-5 text-[var(--color-muted-foreground)]">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </ContentCard>
        </div>
      </section>

      <p className="flex items-center gap-1.5 text-label text-[var(--color-muted-foreground)]">
        <Search size={12} strokeWidth={1.7} />
        完成分析后，可以到「记忆检索」用自然语言提问。
      </p>
    </div>
  );
}
