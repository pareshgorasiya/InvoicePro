import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { File, Download, Mail, Plus, Home } from "lucide-react";
import type { Invoice } from "@shared/schema";

export default function Dashboard() {
  const { data: invoices = [], isLoading } = useQuery<Invoice[]>({
    queryKey: ["/api/invoices"],
  });

  const recentInvoices = invoices.slice(0, 3);
  const totalValue = invoices.reduce((sum, invoice) => sum + parseFloat(invoice.total), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-4">Welcome to InvoiceGen</h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Create professional invoices in minutes. Streamline your billing process with our intuitive invoice generator.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="text-center">
          <CardContent className="p-6">
            <div className="bg-accent w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <File className="text-primary text-2xl h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Create Invoice</h3>
            <p className="text-muted-foreground text-sm mb-4">Generate professional invoices with automatic calculations</p>
            <Link href="/invoice/new">
              <Button className="w-full">
                Get Started
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-6">
            <div className="bg-accent w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Download className="text-primary text-2xl h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Download PDF</h3>
            <p className="text-muted-foreground text-sm mb-4">Export your invoices as professional PDF documents</p>
            <Button variant="secondary" className="w-full">
              View Feature
            </Button>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-6">
            <div className="bg-accent w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="text-primary text-2xl h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Email Invoice</h3>
            <p className="text-muted-foreground text-sm mb-4">Send invoices directly to your clients via email</p>
            <Button variant="secondary" className="w-full">
              Learn More
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-foreground mb-4">Recent Invoices</h3>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex items-center justify-between py-3">
                      <div className="flex items-center space-x-3">
                        <div className="bg-muted w-10 h-10 rounded-full"></div>
                        <div>
                          <div className="bg-muted h-4 w-32 rounded mb-1"></div>
                          <div className="bg-muted h-3 w-24 rounded"></div>
                        </div>
                      </div>
                      <div className="bg-muted h-6 w-20 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentInvoices.length === 0 ? (
              <div className="text-center py-8">
                <File className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No invoices created yet</p>
                <Link href="/invoice/new">
                  <Button className="mt-4">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Invoice
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentInvoices.map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div className="flex items-center space-x-3">
                      <div className="bg-accent w-10 h-10 rounded-full flex items-center justify-center">
                        <File className="text-primary h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {invoice.invoiceNumber} - {invoice.clientName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Created {new Date(invoice.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className="text-lg font-semibold text-foreground">
                      ${parseFloat(invoice.total).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-foreground mb-4">Quick Stats</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Total Invoices</span>
                <span className="text-2xl font-bold text-primary">{invoices.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Total Value</span>
                <span className="text-2xl font-bold text-primary">
                  ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Draft Status</span>
                <span className="text-lg font-semibold text-muted-foreground">
                  {invoices.filter(inv => inv.status === 'draft').length}
                </span>
              </div>
              <Link href="/invoice/new">
                <Button className="w-full mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Invoice
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
