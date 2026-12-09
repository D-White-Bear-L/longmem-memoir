import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Camera } from "lucide-react";

export default function LivePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="实时"
        description="打开摄像头，实时感知当前场景并写入记忆。"
      />

      <Card>
        <CardContent className="p-0">
          <EmptyState
            icon={Camera}
            title="摄像头未连接"
            description="点击下方按钮开始实时感知。"
            className="py-20"
          />
        </CardContent>
      </Card>
    </div>
  );
}