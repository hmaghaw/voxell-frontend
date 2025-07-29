import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { mockKeywords } from "@/lib/mock-data";

export function KeywordsWidget() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Trending Keywords</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockKeywords.map((keyword) => (
            <div key={keyword.keyword} className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">
                {keyword.keyword}
              </span>
              <div className="flex items-center space-x-2">
                <Progress 
                  value={keyword.percentage} 
                  className="w-20 h-2"
                />
                <span className="text-xs text-muted-foreground min-w-[35px]">
                  {keyword.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
