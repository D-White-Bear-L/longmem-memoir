import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatCard } from "@/components/ui/StatCard";
import { Upload, Film, Clock, Sparkles } from "lucide-react";

export default function AnalyzePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="视频分析"
        description="上传生活视频，系统将自动提取事件、人物与语音，构建可检索的记忆。"
        actions={
          <Button>
            <Upload size={16} />
            上传视频
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="已分析视频" value="—" icon={Film} hint="等待接入后端" />
        <StatCard label="提取事件" value="—" icon={Sparkles} />
        <StatCard label="累计时长" value="—" icon={Clock} />
      </div>

      <section className="space-y-4">
        <SectionHeader title="最近任务" description="上传后的视频任务会显示在这里。" />
        <Card>
          <CardContent className="p-0">
            <EmptyState
              icon={Film}
              title="暂无任务"
              description="点击右上角「上传视频」开始构建你的记忆。"
            />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}