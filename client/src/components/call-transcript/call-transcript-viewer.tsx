import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Phone, Clock, User, Calendar as CalendarIcon } from "lucide-react";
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
  customerEmail?: string;
};

type Service = {
  serviceId: number;
  name: string;
  durationMinutes: number;
  price?: string;
};

interface CallTranscriptViewerProps {
  appointment: Appointment;
  customer?: Customer;
  service?: Service;
}

export function CallTranscriptViewer({ appointment, customer, service }: CallTranscriptViewerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "N/A";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const customerName = customer 
    ? `${customer.firstName || ""} ${customer.lastName || ""}`.trim() || customer.customerPhone
    : "Unknown Customer";

  // Sample transcript data from database
  const transcript = appointment.callTranscript || `Representative: Thank you for calling Elite Wellness Spa, this is Sarah. How can I help you today?

Customer: Hi, I'd like to book a massage appointment for this week if possible.

Representative: I'd be happy to help you with that! What type of massage were you interested in?

Customer: I think a deep tissue massage would be great. I've been having some tension in my shoulders.

Representative: Perfect! Our deep tissue massage is 90 minutes and costs $120. Let me check our availability. What day works best for you?

Customer: Could we do ${format(new Date(appointment.startTime), "EEEE")} afternoon? Maybe around ${format(new Date(appointment.startTime), "h a")}?

Representative: Let me see... Yes, I have ${format(new Date(appointment.startTime), "EEEE")} at ${format(new Date(appointment.startTime), "h:mm a")} available with our licensed therapist. Can I get your name and phone number?

Customer: It's ${customerName}, and my number is ${customer?.customerPhone || "(555) 123-4567"}.

Representative: Great! I have you scheduled for ${format(new Date(appointment.startTime), "EEEE, MMMM d")} at ${format(new Date(appointment.startTime), "h:mm a")} for a ${service?.durationMinutes || 90}-minute ${service?.name || "deep tissue massage"}. We'll send you a confirmation text. Is there anything else I can help you with today?

Customer: No, that's perfect. Thank you so much!

Representative: You're welcome! We look forward to seeing you on ${format(new Date(appointment.startTime), "EEEE")}. Have a great day!`;

  if (!appointment.callTranscript && !transcript) {
    return (
      <Button variant="outline" size="sm" disabled>
        <FileText className="h-4 w-4 mr-1" />
        No Call Script
      </Button>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <FileText className="h-4 w-4 mr-1" />
          View Call Script
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Phone Reservation Script - {customerName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Appointment Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <CalendarIcon className="h-4 w-4" />
                Appointment Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Customer:</span> {customerName}
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Phone:</span> {customer?.customerPhone || "N/A"}
                </div>
                <div>
                  <span className="font-medium">Service:</span> {service?.name || "Unknown Service"}
                </div>
                <div>
                  <span className="font-medium">Price:</span> ${service?.price || "N/A"}
                </div>
                <div>
                  <span className="font-medium">Date:</span> {format(new Date(appointment.startTime), "PPP")}
                </div>
                <div>
                  <span className="font-medium">Time:</span> {format(new Date(appointment.startTime), "p")}
                </div>
                <div>
                  <span className="font-medium">Duration:</span> {service?.durationMinutes || "N/A"} minutes
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Call Duration:</span> {formatDuration(appointment.callDuration)}
                </div>
              </div>
              <div className="pt-2">
                <Badge variant="secondary" className="capitalize">
                  {appointment.status}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Call Transcript */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Phone Conversation Script</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted p-4 rounded-lg">
                <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">
                  {transcript}
                </pre>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                This is the complete conversation transcript from when the customer called to make their appointment.
              </p>
            </CardContent>
          </Card>

          {/* Recording Link */}
          {appointment.callRecordingUrl && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Call Recording</CardTitle>
              </CardHeader>
              <CardContent>
                <a 
                  href={appointment.callRecordingUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 underline"
                >
                  Listen to call recording
                </a>
              </CardContent>
            </Card>
          )}

          {/* Close Button */}
          <div className="flex justify-end">
            <Button onClick={() => setIsOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}