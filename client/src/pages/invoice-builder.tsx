import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { calculateInvoiceTotals } from "@/lib/calculations";
import { generatePDF } from "@/lib/pdf-generator";
import InvoicePreview from "@/components/invoice-preview";
import LineItemForm from "@/components/line-item-form";
import EmailModal from "@/components/email-modal";
import type { InsertInvoice, Invoice, LineItem } from "@shared/schema";
import { insertInvoiceSchema } from "@shared/schema";
import { Building, User, File, Calculator, StickyNote, Eye, Download, Printer, Mail } from "lucide-react";
import { Link } from "wouter";

export default function InvoiceBuilder() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { id: "1", description: "", quantity: 1, rate: 0, total: 0 }
  ]);

  const invoiceId = params.id ? parseInt(params.id) : null;
  const isEditMode = invoiceId !== null;

  // Fetch existing invoice if editing
  const { data: existingInvoice } = useQuery<Invoice>({
    queryKey: ["/api/invoices", invoiceId],
    enabled: isEditMode,
  });

  // Get next invoice number for new invoices
  const { data: nextInvoiceData } = useQuery<{ invoiceNumber: string }>({
    queryKey: ["/api/invoices/next-number"],
    enabled: !isEditMode,
  });

  const form = useForm<InsertInvoice>({
    resolver: zodResolver(insertInvoiceSchema),
    defaultValues: {
      invoiceNumber: "",
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      senderCompany: "",
      senderAddress: "",
      senderEmail: "",
      senderPhone: "",
      clientName: "",
      clientCompany: "",
      clientAddress: "",
      clientEmail: "",
      clientPhone: "",
      lineItems: [],
      subtotal: "0",
      taxRate: "0",
      taxAmount: "0", 
      discountRate: "0",
      discountAmount: "0",
      total: "0",
      notes: "",
    },
  });

  // Set invoice number for new invoices
  useEffect(() => {
    if (!isEditMode && nextInvoiceData?.invoiceNumber) {
      form.setValue("invoiceNumber", nextInvoiceData.invoiceNumber);
    }
  }, [nextInvoiceData, isEditMode, form]);

  // Populate form with existing invoice data
  useEffect(() => {
    if (existingInvoice) {
      form.reset({
        ...existingInvoice,
        subtotal: existingInvoice.subtotal.toString(),
        taxRate: existingInvoice.taxRate.toString(),
        taxAmount: existingInvoice.taxAmount.toString(),
        discountRate: existingInvoice.discountRate.toString(),
        discountAmount: existingInvoice.discountAmount.toString(),
        total: existingInvoice.total.toString(),
      });
      setLineItems(existingInvoice.lineItems);
    }
  }, [existingInvoice, form]);

  // Calculate totals when line items or rates change
  useEffect(() => {
    const taxRate = parseFloat(form.watch("taxRate")) || 0;
    const discountRate = parseFloat(form.watch("discountRate")) || 0;
    
    const totals = calculateInvoiceTotals(lineItems, taxRate, discountRate);
    
    form.setValue("lineItems", lineItems);
    form.setValue("subtotal", totals.subtotal.toString());
    form.setValue("taxAmount", totals.taxAmount.toString());
    form.setValue("discountAmount", totals.discountAmount.toString());
    form.setValue("total", totals.total.toString());
  }, [lineItems, form.watch("taxRate"), form.watch("discountRate")]);

  const createMutation = useMutation({
    mutationFn: async (data: InsertInvoice) => {
      const response = await apiRequest("POST", "/api/invoices", data);
      return response.json();
    },
    onSuccess: (invoice: Invoice) => {
      toast({ title: "Invoice created successfully!" });
      setLocation(`/invoice/${invoice.id}`);
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
    },
    onError: () => {
      toast({ 
        title: "Failed to create invoice", 
        description: "Please check all required fields and try again.",
        variant: "destructive" 
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: InsertInvoice) => {
      const response = await apiRequest("PATCH", `/api/invoices/${invoiceId}`, data);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Invoice updated successfully!" });
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/invoices", invoiceId] });
    },
    onError: () => {
      toast({ 
        title: "Failed to update invoice", 
        description: "Please check all required fields and try again.",
        variant: "destructive" 
      });
    },
  });

  const onSubmit = (data: InsertInvoice) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDownloadPDF = () => {
    const formData = form.getValues();
    generatePDF(formData, lineItems);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            {isEditMode ? 'Edit Invoice' : 'Create New Invoice'}
          </h2>
          <p className="text-muted-foreground mt-1">
            {isEditMode ? 'Update your invoice details' : 'Fill in the details to generate a professional invoice'}
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Link href="/">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
          <Button 
            onClick={handlePrint}
            variant="secondary"
            className="no-print"
          >
            <Printer className="h-4 w-4 mr-2" />
            Printer
          </Button>
          <Button 
            onClick={handleDownloadPDF}
            variant="secondary"
            className="no-print"
          >
            <Download className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Invoice Form */}
        <div className="space-y-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Sender Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Building className="h-5 w-5 mr-2 text-primary" />
                    Sender Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="senderCompany"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company Name*</FormLabel>
                          <FormControl>
                            <Input placeholder="Your Company Name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="senderEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email*</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="your@email.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="senderPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone</FormLabel>
                          <FormControl>
                            <Input placeholder="+1 (555) 123-4567" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="senderAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Full address" rows={3} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Client Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="h-5 w-5 mr-2 text-primary" />
                    Client Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="clientName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Client Name*</FormLabel>
                          <FormControl>
                            <Input placeholder="Client Name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="clientCompany"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company</FormLabel>
                          <FormControl>
                            <Input placeholder="Client Company" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="clientEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email*</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="client@email.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="clientPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone</FormLabel>
                          <FormControl>
                            <Input placeholder="+1 (555) 987-6543" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="clientAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Client address" rows={3} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Invoice Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <File className="h-5 w-5 mr-2 text-primary" />
                    Invoice Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="invoiceNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Invoice Number*</FormLabel>
                          <FormControl>
                            <Input placeholder="INV-001" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="invoiceDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Invoice Date*</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="dueDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Due Date*</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Line Items */}
              <LineItemForm 
                lineItems={lineItems}
                setLineItems={setLineItems}
              />

              {/* Calculations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calculator className="h-5 w-5 mr-2 text-primary" />
                    Calculations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="taxRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tax (%)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="0" 
                              min="0" 
                              max="100" 
                              step="0.1" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="discountRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Discount (%)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="0" 
                              min="0" 
                              max="100" 
                              step="0.1" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="border-t border-border pt-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">Subtotal:</span>
                      <span className="font-medium">
                        ${parseFloat(form.watch("subtotal") || "0").toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">
                        Tax ({form.watch("taxRate") || 0}%):
                      </span>
                      <span className="font-medium">
                        ${parseFloat(form.watch("taxAmount") || "0").toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">
                        Discount ({form.watch("discountRate") || 0}%):
                      </span>
                      <span className="font-medium">
                        ${parseFloat(form.watch("discountAmount") || "0").toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-lg font-bold border-t border-border pt-2">
                      <span className="text-foreground">Total:</span>
                      <span className="text-primary">
                        ${parseFloat(form.watch("total") || "0").toFixed(2)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Notes */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <StickyNote className="h-5 w-5 mr-2 text-primary" />
                    Notes & Terms
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea 
                            placeholder="Additional notes or payment terms..." 
                            rows={4} 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <div className="no-print">
                <Button 
                  type="submit" 
                  size="lg"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="w-full"
                >
                  {createMutation.isPending || updateMutation.isPending 
                    ? "Saving..." 
                    : isEditMode 
                      ? "Update Invoice" 
                      : "Save Invoice"
                  }
                </Button>
              </div>
            </form>
          </Form>
        </div>

        {/* Invoice Preview */}
        <div className="lg:sticky lg:top-8">
          <InvoicePreview 
            formData={form.getValues()}
            lineItems={lineItems}
          />
          
          {/* Action Buttons */}
          <div className="mt-4 flex flex-col space-y-2 no-print">
            <Button 
              onClick={handleDownloadPDF}
              className="w-full"
            >
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
            <Button 
              onClick={handlePrint}
              variant="secondary"
              className="w-full"
            >
              <Printer className="h-4 w-4 mr-2" />
              Printer Invoice
            </Button>
            <Button 
              onClick={() => setShowEmailModal(true)}
              variant="outline"
              className="w-full"
            >
              <Mail className="h-4 w-4 mr-2" />
              Email Invoice
            </Button>
          </div>
        </div>
      </div>

      <EmailModal 
        isOpen={showEmailModal}
        onClose={() => setShowEmailModal(false)}
        invoice={existingInvoice || form.getValues() as any}
        invoiceId={invoiceId}
      />
    </div>
  );
}
