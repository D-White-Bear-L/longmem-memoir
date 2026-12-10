import { useState, type ReactNode } from "react";
import { Loader2, MousePointer2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog";
import { Skeleton } from "@/components/ui/Skeleton";
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "@/components/ui/Tabs";
import type { LabParams } from "@/lib/lab";
import { PreviewStage } from "@/components/design-lab/PreviewStage";
import { cn } from "@/lib/utils";

function DemoTile({
  title,
  hint,
  children,
  className,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-card)_78%,transparent)] p-4",
        className,
      )}
    >
      <p className="text-label uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]">
        {title}
      </p>
      <div className="mt-3">{children}</div>
      {hint && (
        <p className="mt-3 text-label leading-5 text-[var(--color-muted-foreground)]">{hint}</p>
      )}
    </div>
  );
}

export function MotionSection({ params }: { params: LabParams }) {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <PreviewStage params={params} className="min-h-[560px]" contentClassName="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">Motion & Interaction</Badge>
        <span className="text-caption text-[var(--color-muted-foreground)]">
          {params.motionEnabled && !params.reducedMotionPreview
            ? "动效已开启"
            : "动效预览已暂停 / 降级"}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DemoTile title="Button Hover">
          <div className="flex flex-wrap gap-2">
            <Button size="sm">Primary</Button>
            <Button size="sm" variant="outline">
              Outline
            </Button>
            <Button size="sm" variant="ghost">
              Ghost
            </Button>
          </div>
        </DemoTile>

        <DemoTile title="Card Hover" hint="悬停查看位移与阴影变化">
          <div className="lab-card-interactive rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-4">
            <p className="text-sm font-medium">悬停我</p>
            <p className="mt-1 text-label leading-5 text-[var(--color-muted-foreground)]">
              只做 3px 位移，不缩放、不弹跳。
            </p>
          </div>
        </DemoTile>

        <DemoTile title="Dialog Transition">
          <DialogRoot open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                打开弹窗
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>这是一段记忆</DialogTitle>
                <DialogDescription>
                  弹窗使用统一的遮罩、圆角与入场动效，关闭后焦点会回到触发按钮。
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" size="sm" onClick={() => setDialogOpen(false)}>
                  取消
                </Button>
                <Button size="sm" onClick={() => setDialogOpen(false)}>
                  知道了
                </Button>
              </DialogFooter>
            </DialogContent>
          </DialogRoot>
        </DemoTile>

        <DemoTile title="Tab Transition">
          <TabsRoot defaultValue="all">
            <TabsList className="w-full">
              <TabsTrigger value="all">全部</TabsTrigger>
              <TabsTrigger value="people">人物</TabsTrigger>
              <TabsTrigger value="places">地点</TabsTrigger>
            </TabsList>
            <TabsContent value="all" className="pt-3 text-caption text-[var(--color-muted-foreground)]">
              全部记忆片段。
            </TabsContent>
            <TabsContent value="people" className="pt-3 text-caption text-[var(--color-muted-foreground)]">
              按人物聚合。
            </TabsContent>
            <TabsContent value="places" className="pt-3 text-caption text-[var(--color-muted-foreground)]">
              按地点聚合。
            </TabsContent>
          </TabsRoot>
        </DemoTile>

        <DemoTile title="Loading">
          <div className="flex items-center gap-2 text-caption text-[var(--color-muted-foreground)]">
            <Loader2 size={15} className="animate-spin text-[var(--color-brand)]" />
            正在整理记忆…
            <span className="ml-auto inline-flex gap-1">
              <span className="lab-pulse-dot h-1.5 w-1.5 rounded-full bg-[var(--color-brand)]" />
              <span
                className="lab-pulse-dot h-1.5 w-1.5 rounded-full bg-[var(--color-brand)]"
                style={{ animationDelay: "150ms" }}
              />
              <span
                className="lab-pulse-dot h-1.5 w-1.5 rounded-full bg-[var(--color-brand)]"
                style={{ animationDelay: "300ms" }}
              />
            </span>
          </div>
        </DemoTile>

        <DemoTile title="Skeleton">
          <div className="space-y-2">
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-full" />
            <div className="lab-shimmer rounded-md">
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        </DemoTile>

        <DemoTile title="Gradient Animation" className="sm:col-span-2 xl:col-span-1">
          <div className="brand-gradient lab-gradient-animated lab-float-soft flex h-16 items-center justify-center rounded-xl text-sm font-medium text-[var(--color-brand-foreground)]">
            Gradient motion
          </div>
        </DemoTile>

        <DemoTile title="Spotlight" hint="在预览区域内移动鼠标；光效不会拦截点击">
          <div className="flex items-center gap-2 text-caption text-[var(--color-muted-foreground)]">
            <MousePointer2 size={14} className="text-[var(--color-brand)]" />
            Mouse spotlight
            <Sparkles size={13} className="ml-auto text-[var(--color-brand)]" />
          </div>
        </DemoTile>
      </div>
    </PreviewStage>
  );
}
