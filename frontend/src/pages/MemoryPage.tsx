import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "@/components/ui/Tabs";
import { Brain, MapPin, Search, User, CalendarDays } from "lucide-react";

const filters = [
  {
    value: "all",
    label: "全部",
    icon: CalendarDays,
    emptyTitle: "暂无记忆",
    emptyDescription: "完成视频分析后，记忆会按时间出现在这里。",
  },
  {
    value: "people",
    label: "人物",
    icon: User,
    emptyTitle: "还没有人物线索",
    emptyDescription: "分析视频后，出现过的人物会聚合在这里。",
  },
  {
    value: "places",
    label: "地点",
    icon: MapPin,
    emptyTitle: "还没有地点线索",
    emptyDescription: "分析视频后，到访过的地点会聚合在这里。",
  },
  {
    value: "events",
    label: "事件",
    icon: Brain,
    emptyTitle: "还没有事件",
    emptyDescription: "分析视频后，提取出的事件会显示在这里。",
  },
];

export default function MemoryPage() {
  return (
    <div className="space-y-10">
      <PageHeader
        title="记忆检索"
        description="用自然语言提问，从你的长期记忆中找到答案。"
      />

      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">即将开放</Badge>
          <span className="text-caption text-[var(--color-muted-foreground)]">
            基于事件、人物与语音的时间检索
          </span>
        </div>
        <div className="mt-4 max-w-2xl">
          <Input
            className="h-12 rounded-xl text-body"
            leadingIcon={<Search className="h-4 w-4" />}
            placeholder="例如：上周我在哪里见过小李？"
            disabled
            aria-label="记忆检索"
          />
          <p className="mt-2 text-label text-[var(--color-muted-foreground)]">
            检索服务将在记忆数据接入后开放。
          </p>
        </div>
      </Card>

      <section className="space-y-4">
        <SectionHeader title="记忆时间线" description="按时间顺序浏览已经构建的记忆。" />

        <TabsRoot defaultValue="all">
          <TabsList>
            {filters.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value}>
                <Icon size={13} strokeWidth={1.7} />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          {filters.map(({ value, icon: Icon, emptyTitle, emptyDescription }) => (
            <TabsContent key={value} value={value}>
              <Card>
                <CardContent className="p-0">
                  <EmptyState
                    icon={Icon}
                    title={emptyTitle}
                    description={emptyDescription}
                    hint="连接后端后这里会展示真实记忆。"
                    className="py-16"
                  />
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </TabsRoot>
      </section>
    </div>
  );
}
