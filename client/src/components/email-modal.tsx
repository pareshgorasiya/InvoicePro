import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Invoice, InsertInvoice, EmailInvoice } from "@shared/schema";
import { Mail } from "lucide-react";

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | InsertInvoice;
  invoiceId: number | null;
}

export default function EmailModal({ isOpen, onClose, invoice, invoiceId }: EmailModalProps) {
  const { toast } = useToast();
  const [emailData, setEmailData] = useState({
    to: invoice?.clientEmail || "",
    subject: `Invoice ${invoice?.invoiceNumber} from ${invoice?.senderCompany}`,
    message: `Dear ${invoice?.clientName},

Please find the attached invoice for our recent work. Payment is due within 30 days.

Thank you for your business!

Best regards,
${invoice?.senderCompany}`
  });

  const emailMutation = useMutation({
    mutationFn: async (data: EmailInvoice) => {
      const response = await apiRequest("POST", `/api/invoices/${invoiceId}/email`, data);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Invoice sent successfully!" });
      onClose();
    },
    onError: () => {
      toast({ 
        title: "Failed to send invoice", 
        description: "Please check your email configuration and try again.",
        variant: "destructive" 
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!invoiceId) {
      toast({ 
        title: "Invoice must be saved first", 
        description: "Please save the invoice before sending by email.",
        variant: "destructive" 
      });
      return;
    }

    emailMutation.mutate({
      invoiceId,
      to: emailData.to,
      subject: emailData.subject,
      message: emailData.message,
    });
  };

  const handleInputChange = (field: keyof typeof emailData, value: string) => {
    setEmailData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Mail className="h-5 w-5 mr-2 text-primary" />
            Email Invoice
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email-to">To</Label>
            <Input
              id="email-to"
              type="email"
              placeholder="client@email.com"
              value={emailData.to}
              onChange={(e) => handleInputChange('to', e.target.value)}
              required
            />
          </div>
          
          <div>
            <Label htmlFor="email-subject">Subject</Label>
            <Input
              id="email-subject"
              placeholder="Invoice subject"
              value={emailData.subject}
              onChange={(e) => handleInputChange('subject', e.target.value)}
              required
            />
          </div>
          
          <div>
            <Label htmlFor="email-message">Message</Label>
            <Textarea
              id="email-message"
              placeholder="Email message..."
              rows={6}
              value={emailData.message}
              onChange={(e) => handleInputChange('message', e.target.value)}
              required
            />
          </div>
          
          <div className="flex justify-end space-x-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={emailMutation.isPending}
            >
              {emailMutation.isPending ? "Sending..." : "Send Invoice"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
