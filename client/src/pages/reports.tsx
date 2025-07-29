import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Share, Search, Edit, Trash2 } from "lucide-react";

export default function Reports() {
  const quickActions = [
    {
      title: "Daily Summary",
      description: "Generate today's report",
      icon: FileText,
      color: "bg-blue-500"
    },
    {
      title: "Weekly Analysis",
      description: "Export to Excel",
      icon: Download,
      color: "bg-green-500"
    },
    {
      title: "Custom Report",
      description: "Build your own",
      icon: Edit,
      color: "bg-purple-500"
    }
  ];

  const templates = [
    {
      id: "1",
      title: "Voice Analytics Summary",
      description: "Weekly performance metrics",
      icon: "📊"
    },
    {
      id: "2",
      title: "Sentiment Analysis Report", 
      description: "Customer mood trends",
      icon: "❤️"
    },
    {
      id: "3",
      title: "Call Performance Dashboard",
      description: "Agent performance metrics",
      icon: "📞"
    }
  ];

  const scheduledReports = [
    {
      id: "1",
      name: "Daily Executive Summary",
      schedule: "Every day at 9:00 AM",
      status: "active"
    },
    {
      id: "2",
      name: "Weekly Performance Review",
      schedule: "Every Monday at 8:00 AM", 
      status: "paused"
    }
  ];

  const recentReports = [
    {
      id: "1",
      name: "Voice Analytics Summary - Jan 2024",
      type: "PDF",
      generated: "2 hours ago",
      size: "2.4 MB"
    },
    {
      id: "2",
      name: "Sentiment Analysis Report - Weekly",
      type: "Excel",
      generated: "1 day ago",
      size: "1.8 MB"
    },
    {
      id: "3",
      name: "Call Performance Dashboard - Q1",
      type: "PDF", 
      generated: "3 days ago",
      size: "3.2 MB"
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Reports</h1>
        <p className="text-muted-foreground mt-2">
          Generate and download comprehensive analytics reports
        </p>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickActions.map((action) => (
              <Button
                key={action.title}
                variant="outline"
                className="flex items-center space-x-3 p-4 h-auto justify-start hover:bg-accent"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${action.color}`}>
                  <action.icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <p className="font-medium">{action.title}</p>
                  <p className="text-sm text-muted-foreground">{action.description}</p>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Templates & Scheduled Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Report Templates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {templates.map((template) => (
                <div key={template.id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{template.icon}</div>
                    <div>
                      <p className="font-medium">{template.title}</p>
                      <p className="text-sm text-muted-foreground">{template.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm">Preview</Button>
                    <Button size="sm" className="gradient-primary">Generate</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Scheduled Reports</CardTitle>
            <Button variant="outline" size="sm">+ Add Schedule</Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {scheduledReports.map((report) => (
                <div key={report.id} className="flex items-center justify-between p-4 rounded-lg bg-muted">
                  <div>
                    <p className="font-medium">{report.name}</p>
                    <p className="text-sm text-muted-foreground">{report.schedule}</p>
                    <Badge 
                      variant={report.status === "active" ? "default" : "secondary"}
                      className="mt-2"
                    >
                      {report.status}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Reports */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Reports</CardTitle>
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input placeholder="Search reports..." className="pl-10 w-64" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentReports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                    <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="font-medium">{report.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {report.generated} • {report.size}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline">{report.type}</Badge>
                  <Button variant="ghost" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Share className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
