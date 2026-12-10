import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ContentCard } from "@/components/ui/ContentCard";
import { toast } from "@/components/ui/Toast";
import { Camera, Database, Eye, Mic, ShieldCheck } from "lucide-react";

const pipeline = [
  {
    icon: Eye,
    title: "视觉理解",
    description: "识别当前画面中的人、物与场景。",
  },
  {
    icon: Mic,
    title: "语音转写",
    description: "把现场语音转成可检索的文字线索。",
  },
  {
    icon: Database,
    title: "记忆写入",
    description: "把这一段时间沉淀为一条长期记忆。",
  },
];

function handleConnect() {
  toast.info("实时感知尚未接入", {
    description: "当前为界面预览，后续阶段将接入摄像头与流式处理。",
  });
}

export default function LivePage() {
  return (
    <div className="space-y-10">
      <PageHeader
        title="实时感知"
        description="打开摄像头，实时感知当前场景并写入记忆。"
        actions={<Badge variant="outline">未连接</Badge>}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(260px,1fr)]">
        <Card className="overflow-hidden">
          <div className="relative flex aspect-video items-center justify-center p-6">
            <div
              className="absolute inset-4 rounded-xl border border-dashed border-[var(--color-border)]"
              aria-hidden
            />
            <div className="relative flex flex-col items-center gap-2 text-center">
              <span className="mb-1 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--color-brand-border)] bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                <Camera size={22} strokeWidth={1.6} />
              </span>
              <p className="text-body font-medium">摄像头未连接</p>
              <p className="max-w-sm text-caption leading-6 text-[var(--color-muted-foreground)]">
                实时感知将在摄像头权限与流式服务接入后开放。
              </p>
              <Button variant="outline" className="mt-2 bg-[var(--color-card)]" onClick={handleConnect}>
                <Camera size={16} />
                连接摄像头
              </Button>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-[var(--color-border)] px-4 py-2.5 text-label text-[var(--color-muted-foreground)]">
            <span>摄像头预览</span>
            <span>未采集</span>
          </div>
        </Card>

        <div className="space-y-6">
          <ContentCard title="感知内容" description="实时处理链路" icon={Eye}>
            <ul className="space-y-4">
              {pipeline.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-muted-foreground)]">
                    <Icon size={13} strokeWidth={1.7} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium leading-tight">{title}</p>
                    <p className="mt-1 text-caption leading-5 text-[var(--color-muted-foreground)]">
                      {description}
                    </p>
                  </div>
                  <Badge variant="secondary" className="ml-auto self-start">
                    待接入
                  </Badge>
                </li>
              ))}
            </ul>
          </ContentCard>

          <ContentCard title="隐私" description="默认本地保存" icon={ShieldCheck}>
            <p className="text-caption leading-6 text-[var(--color-muted-foreground)]">
              视频与记忆仅用于个人长期记忆构建，默认保存在本地；未经确认不会上传到第三方服务。
            </p>
          </ContentCard>
        </div>
      </div>
    </div>
  );
}
