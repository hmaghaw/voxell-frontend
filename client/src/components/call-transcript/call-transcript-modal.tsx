import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { FileText, Phone, Clock, Mic, MicOff } from "lucide-react";
import { format } from "date-fns";

type Appointment = {
  appointmentId: number;
  customerId: number;
  serviceId: number;
  startTime: string;
  endTime: string;
  status: string;
  notes?: string;
  callTranscript?: string;
  callDuration?: number;
  callRecordingUrl?: string;
};

type Customer = {
  customerId: number;
  firstName?: string;
  lastName?: string;
  customerPhone: string;
};

type Service = {
  serviceId: number;
  name: string;
  durationMinutes: number;
  price?: string;
};

interface CallTranscriptModalProps {
  appointment: Appointment;
  customer: Customer;
  service: Service;
}

export function CallTranscriptModal({ appointment, customer, service }: CallTranscriptModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [transcript, setTranscript] = useState(appointment.callTranscript || "");
  const [duration, setDuration] = useState(appointment.callDuration?.toString() || "");
  const [recordingUrl, setRecordingUrl] = useState(appointment.callRecordingUrl || "");
  const [isRecording, setIsRecording] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateAppointmentMutation = useMutation({
    mutationFn: async (data: { callTranscript?: string; callDuration?: number; callRecordingUrl?: string }) => {
      const response = await fetch(`/api/appointments/${appointment.appointmentId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      toast({
        title: "Call transcript updated",
        description: "The call information has been saved successfully.",
      });
      setIsOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update call transcript.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateAppointmentMutation.mutate({
      callTranscript: transcript,
      callDuration: duration ? parseInt(duration) : undefined,
      callRecordingUrl: recordingUrl || undefined,
    });
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "N/A";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const customerName = `${customer.firstName || ""} ${customer.lastName || ""}`.trim() || customer.customerPhone;

  // Demo transcript for demonstration
  const demoTranscript = `Representative: Thank you for calling Elite Wellness Spa, this is Sarah. How can I help you today?

Customer: Hi, I'd like to book a massage appointment for this week if possible.

Representative: I'd be happy to help you with that! What type of massage were you interested in?

Customer: I think a deep tissue massage would be great. I've been having some tension in my shoulders.

Representative: Perfect! Our deep tissue massage is 90 minutes and costs $120. Let me check our availability. What day works best for you?

Customer: Could we do Thursday afternoon? Maybe around 2 PM?

Representative: Let me see... Yes, I have Thursday at 2:00 PM available with our licensed therapist Michael. Can I get your name and phone number?

Customer: It's ${customerName}, and my number is ${customer.customerPhone}.

Representative: Great! I have you scheduled for Thursday at 2:00 PM for a 90-minute deep tissue massage. We'll send you a confirmation text. Is there anything else I can help you with today?

Customer: No, that's perfect. Thank you so much!

Representative: You're welcome! We look forward to seeing you on Thursday. Have a great day!`;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <FileText className="h-4 w-4 mr-1" />
          {appointment.callTranscript ? "View Call Script" : "Add Call Script"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Call Script - {customerName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Appointment Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Appointment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Service:</span> {service.name}
                </div>
                <div>
                  <span className="font-medium">Date:</span> {format(new Date(appointment.startTime), "PPP")}
                </div>
                <div>
                  <span className="font-medium">Time:</span> {format(new Date(appointment.startTime), "p")}
                </div>
                <div>
                  <span className="font-medium">Duration:</span> {service.durationMinutes} minutes
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Call Details */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="duration">Call Duration (seconds)</Label>
              <Input
                id="duration"
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="Enter duration"
              />
            </div>
            <div className="flex items-end">
              <Badge variant="secondary" className="h-9 px-3">
                <Clock className="h-4 w-4 mr-1" />
                {formatDuration(duration ? parseInt(duration) : undefined)}
              </Badge>
            </div>
            <div className="flex items-end">
              <Button
                variant={isRecording ? "destructive" : "outline"}
                onClick={() => setIsRecording(!isRecording)}
                className="h-9"
              >
                {isRecording ? (
                  <>
                    <MicOff className="h-4 w-4 mr-1" />
                    Stop Recording
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 mr-1" />
                    Start Recording
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Recording URL */}
          <div className="space-y-2">
            <Label htmlFor="recording">Recording URL (optional)</Label>
            <Input
              id="recording"
              value={recordingUrl}
              onChange={(e) => setRecordingUrl(e.target.value)}
              placeholder="https://example.com/recording.mp3"
            />
          </div>

          {/* Transcript */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="transcript">Call Transcript</Label>
              {!transcript && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTranscript(demoTranscript)}
                >
                  Load Demo Transcript
                </Button>
              )}
            </div>
            <Textarea
              id="transcript"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Enter the conversation transcript here..."
              className="min-h-[300px] font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Include the full conversation between the customer and staff member when the appointment was booked.
            </p>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={updateAppointmentMutation.isPending}>
              {updateAppointmentMutation.isPending ? "Saving..." : "Save Call Script"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}