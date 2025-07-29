import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Users, UserCheck, Building, ChartLine, Plus, Search, MoreVertical } from "lucide-react";
import { mockTeamData } from "@/lib/mock-data";

export default function TeamManagement() {
  const teamMembers = [
    {
      id: "1",
      name: "Emma Wilson",
      email: "emma.wilson@company.com",
      role: "Agent",
      department: "Customer Support",
      performance: 87,
      lastActive: "5 minutes ago",
      avatar: "EW"
    },
    {
      id: "2",
      name: "David Chen", 
      email: "david.chen@company.com",
      role: "Senior Agent",
      department: "Technical Support",
      performance: 94,
      lastActive: "12 minutes ago",
      avatar: "DC"
    },
    {
      id: "3",
      name: "Lisa Rodriguez",
      email: "lisa.rodriguez@company.com", 
      role: "Manager",
      department: "Sales",
      performance: 91,
      lastActive: "1 hour ago",
      avatar: "LR"
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Team Management</h1>
          <p className="text-muted-foreground mt-2">
            Manage users, roles, and team performance
          </p>
        </div>
        <Button className="gradient-primary">
          <Plus className="w-4 h-4 mr-2" />
          Add Team Member
        </Button>
      </div>

      {/* Team Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Members</p>
                <p className="text-2xl font-bold text-foreground mt-2">{mockTeamData.totalMembers}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Agents</p>
                <p className="text-2xl font-bold text-foreground mt-2">{mockTeamData.activeAgents}</p>
              </div>
              <UserCheck className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Departments</p>
                <p className="text-2xl font-bold text-foreground mt-2">{mockTeamData.departments}</p>
              </div>
              <Building className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Performance</p>
                <p className="text-2xl font-bold text-foreground mt-2">{mockTeamData.avgPerformance}%</p>
              </div>
              <ChartLine className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Performers */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performers This Month</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockTeamData.topPerformers.map((performer) => (
              <div key={performer.id} className="flex items-center justify-between p-4 rounded-lg bg-muted">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                    {performer.rank}
                  </div>
                  <Avatar>
                    <AvatarFallback>{performer.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{performer.name}</p>
                    <p className="text-sm text-muted-foreground">{performer.department}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">{performer.performance}%</p>
                  <p className="text-sm text-muted-foreground">{performer.calls} calls</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Team Members Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Team Members</CardTitle>
          <div className="flex items-center space-x-4">
            <Select defaultValue="all">
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem value="support">Customer Support</SelectItem>
                <SelectItem value="sales">Sales</SelectItem>
                <SelectItem value="technical">Technical</SelectItem>
              </SelectContent>
            </Select>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input placeholder="Search members..." className="pl-10 w-64" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {teamMembers.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent transition-colors">
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarFallback>{member.avatar}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{member.name}</p>
                    <p className="text-sm text-muted-foreground">{member.email}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-6">
                  <Badge variant="outline">{member.role}</Badge>
                  <div className="text-sm">
                    <p className="font-medium">{member.department}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Progress value={member.performance} className="w-16 h-2" />
                    <span className="text-sm font-medium min-w-[35px]">{member.performance}%</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {member.lastActive}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm">View Profile</Button>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
