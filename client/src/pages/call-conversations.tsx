import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PhoneCall, Clock, User, Phone, MessageSquare, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getBusinessId } from "@/lib/auth";
import { format } from "date-fns";

interface CallRecord {
  call_sid: string;
  customer_name: string;
  call_start: string | null;
  call_end: string | null;
  call_duration: number | null;
  communication_channel: string;
  direction: string;
  call_status?: string;
  created_at?: string;
  updated_at?: string;
}

interface ConversationMessage {
  call_conversation_id?: number;
  call_sid?: string;
  content: string;
  created_at?: string;
  function_call?: any;
  name?: string;
  role: string;
  updated_at?: string;
}

export default function CallConversations() {
  const businessId = getBusinessId();
  const [selectedCall, setSelectedCall] = useState<CallRecord | null>(null);
  const [isConversationOpen, setIsConversationOpen] = useState(false);

  // Fetch call list
  const { data: calls = [], isLoading: isLoadingCalls } = useQuery({
    queryKey: ['/api/call-meta/list', businessId],
    queryFn: async () => {
      if (!businessId) return [];
      
      console.log('Fetching calls for business_id:', businessId);
      
      const response = await fetch('https://2b474c57fe64.ngrok-free.app/api/call-meta/list', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ business_id: parseInt(businessId) }),
      });
      
      if (!response.ok) {
        console.error('Calls API error:', response.status);
        throw new Error('Failed to fetch calls');
      }
      
      const data = await response.json();
      console.log('Calls data:', data);
      return Array.isArray(data) ? data : data.calls || [];
    },
    enabled: !!businessId,
  });

  // Fetch conversation for selected call
  const { data: conversation = [], isLoading: isLoadingConversation } = useQuery({
    queryKey: ['/api/call-meta/conversation', selectedCall?.call_sid],
    queryFn: async () => {
      if (!selectedCall?.call_sid) return [];
      
      console.log('Fetching conversation for call_sid:', selectedCall.call_sid);
      
      const response = await fetch('https://2b474c57fe64.ngrok-free.app/api/call-meta/conversation', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ call_sid: selectedCall.call_sid }),
      });
      
      if (!response.ok) {
        console.error('Conversation API error:', response.status);
        throw new Error('Failed to fetch conversation');
      }
      
      const data = await response.json();
      console.log('Conversation data:', data);
      return Array.isArray(data) ? data : data.conversation || data.messages || [];
    },
    enabled: !!selectedCall?.call_sid && isConversationOpen,
  });

  const formatDuration = (seconds: number | null) => {
    if (!seconds || seconds === null) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString || dateString === null) return 'N/A';
    try {
      return format(new Date(dateString), 'MMM d, yyyy h:mm a');
    } catch {
      return dateString;
    }
  };

  const getDirectionBadge = (direction: string) => {
    const isInbound = direction?.toLowerCase() === 'inbound';
    return (
      <Badge variant={isInbound ? "default" : "secondary"}>
        {isInbound ? 'Inbound' : 'Outbound'}
      </Badge>
    );
  };

  const getChannelBadge = (channel: string) => {
    return (
      <Badge variant="outline">
        {channel || 'Voice'}
      </Badge>
    );
  };

  const handleRowClick = (call: CallRecord) => {
    setSelectedCall(call);
    setIsConversationOpen(true);
  };

  if (!businessId) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <PhoneCall className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground">
            Authentication Required
          </h3>
          <p className="text-sm text-muted-foreground mt-2">
            Please log in to view call conversations.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Call Conversations</h1>
        <p className="text-muted-foreground">
          View and manage phone call records and conversations
        </p>
      </div>

      {/* Call List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PhoneCall className="w-5 h-5" />
            Call History
            <Badge variant="outline" className="ml-2">
              {calls.length} calls
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingCalls ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading calls...</p>
            </div>
          ) : calls.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <PhoneCall className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No calls found</h3>
              <p className="text-sm">No call records available for this business.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        Customer Name
                      </div>
                    </TableHead>
                    <TableHead>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Call Start
                      </div>
                    </TableHead>
                    <TableHead>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Call End
                      </div>
                    </TableHead>
                    <TableHead>
                      <div className="flex items-center gap-2">
                        <ArrowUpDown className="w-4 h-4" />
                        Duration
                      </div>
                    </TableHead>
                    <TableHead>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        Channel
                      </div>
                    </TableHead>
                    <TableHead>
                      <div className="flex items-center gap-2">
                        <ArrowUpDown className="w-4 h-4" />
                        Direction
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {calls.map((call: CallRecord) => (
                    <TableRow 
                      key={call.call_sid} 
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => handleRowClick(call)}
                    >
                      <TableCell className="font-medium">
                        {call.customer_name?.trim() || 'Unknown Customer'}
                      </TableCell>
                      <TableCell>
                        {call.call_start ? formatDateTime(call.call_start) : formatDateTime(call.created_at || null)}
                      </TableCell>
                      <TableCell>
                        {call.call_end ? formatDateTime(call.call_end) : formatDateTime(call.updated_at || null)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {formatDuration(call.call_duration)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {getChannelBadge(call.communication_channel)}
                      </TableCell>
                      <TableCell>
                        {getDirectionBadge(call.direction)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Conversation Popup */}
      <Dialog open={isConversationOpen} onOpenChange={setIsConversationOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Call Conversation
              {selectedCall && (
                <Badge variant="outline" className="ml-2">
                  {selectedCall.customer_name}
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>
          
          {selectedCall && (
            <div className="space-y-4">
              {/* Call Details */}
              <Card>
                <CardContent className="pt-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong>Customer:</strong> {selectedCall.customer_name?.trim() || 'Unknown Customer'}
                    </div>
                    <div>
                      <strong>Duration:</strong> {formatDuration(selectedCall.call_duration)}
                    </div>
                    <div>
                      <strong>Start:</strong> {selectedCall.call_start ? formatDateTime(selectedCall.call_start) : formatDateTime(selectedCall.created_at || null)}
                    </div>
                    <div>
                      <strong>End:</strong> {selectedCall.call_end ? formatDateTime(selectedCall.call_end) : formatDateTime(selectedCall.updated_at || null)}
                    </div>
                    <div>
                      <strong>Channel:</strong> {selectedCall.communication_channel}
                    </div>
                    <div>
                      <strong>Direction:</strong> {getDirectionBadge(selectedCall.direction)}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Conversation */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Conversation Transcript</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px] w-full">
                    {isLoadingConversation ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p className="text-sm text-muted-foreground">Loading conversation...</p>
                      </div>
                    ) : conversation.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <MessageSquare className="w-8 h-8 mx-auto mb-4 opacity-50" />
                        <p className="text-sm">No conversation transcript available for this call.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {conversation.map((message: ConversationMessage, index: number) => (
                          <div key={message.call_conversation_id || index} className="border-l-2 border-muted pl-4 py-2">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant={message.role?.toLowerCase() === 'user' ? 'default' : 'secondary'}>
                                {message.role === 'user' ? 'Customer' : message.role === 'assistant' ? 'Assistant' : message.role || 'Unknown'}
                              </Badge>
                              {message.created_at && (
                                <span className="text-xs text-muted-foreground">
                                  {formatDateTime(message.created_at)}
                                </span>
                              )}
                            </div>
                            <p className="text-sm leading-relaxed">
                              {message.content || 'No message content'}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}