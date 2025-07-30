import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Copy, ExternalLink, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface OAuthSetupGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OAuthSetupGuide({ isOpen, onClose }: OAuthSetupGuideProps) {
  const { toast } = useToast();
  const currentDomain = window.location.origin;
  const redirectUri = `${currentDomain}/auth/callback/google`;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "Redirect URI copied successfully",
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Google OAuth Setup Guide
          </CardTitle>
          <CardDescription>
            Follow these steps to configure Google OAuth for your application
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertDescription>
              <strong>Current Domain:</strong> {currentDomain}
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Step 1: Google Cloud Console Setup</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Go to <Button variant="link" className="h-auto p-0" onClick={() => window.open('https://console.cloud.google.com', '_blank')}>
                  Google Cloud Console <ExternalLink className="h-3 w-3 inline" />
                </Button></li>
                <li>Create a new project or select an existing one</li>
                <li>Enable the Google+ API or Google Identity API</li>
                <li>Go to "APIs & Services" → "Credentials"</li>
                <li>Click "Create Credentials" → "OAuth 2.0 Client IDs"</li>
                <li>Choose "Web application" as the application type</li>
              </ol>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Step 2: Configure Authorized Redirect URIs</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Add this exact URI to your Google OAuth app's authorized redirect URIs:
              </p>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border">
                <code className="flex-1 text-sm">{redirectUri}</code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(redirectUri)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Step 3: Additional Authorized Origins</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Also add your domain to authorized JavaScript origins:
              </p>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border">
                <code className="flex-1 text-sm">{currentDomain}</code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(currentDomain)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-2 text-sm text-muted-foreground">
                <strong>Note:</strong> Using your current Replit domain for testing. Update to coffeehome.ca for production.
              </div>
            </div>

            <Alert>
              <AlertDescription>
                <strong>Important:</strong> After adding these URIs in Google Cloud Console, 
                it may take a few minutes for the changes to take effect. The 403 error should resolve once this is properly configured.
              </AlertDescription>
            </Alert>

            <div>
              <h3 className="font-semibold mb-2">Step 4: Test the Configuration</h3>
              <p className="text-sm text-muted-foreground">
                Once you've updated the redirect URIs in Google Cloud Console, 
                close this dialog and try the Google login again.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button onClick={onClose}>
              Close
            </Button>
            <Button 
              onClick={() => window.open('https://console.cloud.google.com/apis/credentials', '_blank')}
              variant="outline"
            >
              Open Google Cloud Console <ExternalLink className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}