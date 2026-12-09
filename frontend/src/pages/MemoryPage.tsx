import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Input } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Search, Brain } from "lucide-react";

export default function MemoryPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="记忆检索"
        description="用自然语言提问，从你的长期记忆中找到答案。"
      />

      <div className="relative max-w-2xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-foreground)]" />
        <Input
          className="h-11 pl-10 text-base"
          placeholder="例如：上周我在哪里见过小李？"
          disabled
        />
      </div>

      <section className="space-y-4">
        <SectionHeader title="记忆时间线" description="按时间顺序浏览已经构建的记忆。" />
        <Card>
          <CardContent className="p-0">
            <EmptyState
              icon={Brain}
              title="暂无记忆"
              description="完成视频分析后，记忆会出现在这里。"
            />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}