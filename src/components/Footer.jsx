import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function Footer({ onNavigateTab, pmsSettings }) {
  const [supportOpen, setSupportOpen] = useState(false);

  const year = pmsSettings?.copyrightYear || String(new Date().getFullYear());
  const rights = pmsSettings?.copyrightText || 'All rights reserved.';
  const developedBy = pmsSettings?.developedBy || '';
  const developedByUrl = pmsSettings?.developedByUrl || '';

  return (
    <>
      <footer className="sticky bottom-0 z-20 mt-auto shrink-0 border-t bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-muted-foreground sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              © {year} {rights}
            </span>
            {developedBy && (
              <>
                <span>•</span>
                <span>
                  Developed by{' '}
                  {developedByUrl ? (
                    <a
                      href={developedByUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-foreground underline-offset-2 hover:text-primary hover:underline"
                    >
                      {developedBy}
                    </a>
                  ) : (
                    <span className="font-semibold text-foreground">
                      {developedBy}
                    </span>
                  )}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigateTab('privacy-policy')}
              className="transition-colors hover:text-foreground"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('terms-and-conditions')}
              className="transition-colors hover:text-foreground"
            >
              Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('disclaimer')}
              className="transition-colors hover:text-foreground"
            >
              Disclaimer
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('refund-policy')}
              className="transition-colors hover:text-foreground"
            >
              Refund Policy
            </button>
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className="transition-colors hover:text-foreground"
            >
              Support
            </button>
          </div>
        </div>
      </footer>

      <Dialog open={supportOpen} onOpenChange={setSupportOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Support &amp; Help</DialogTitle>
            <DialogDescription>
              Technical assistance for property administrators and staff.
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm leading-relaxed text-muted-foreground">
            For account permissions, OTA channel API credentials, or database
            backups, please contact your property administrator or system
            support desk.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
