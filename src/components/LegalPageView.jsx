import React from 'react';
import { ArrowLeft, ShieldCheck, FileText, Lock, Scale } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { HOTEL_INFO } from '@/data/mockHotelData';

const PRIVACY_SECTIONS = [
  {
    title: '1. Information We Collect',
    body: 'We collect guest names, phone numbers, email addresses, government-issued ID proof details (Aadhaar Card, Passport, Voter ID, Driving License, PAN Card), check-in/check-out timestamps, room/banquet preferences, and billing records strictly for property management and regulatory compliance.',
  },
  {
    title: '2. How Guest & Operational Data Is Used',
    body: 'Collected information is used to process room and banquet reservations, generate GST-compliant tax invoices, coordinate housekeeping, cafeteria orders, driver dispatches, and synchronize room availability with connected OTA channel distributors.',
  },
  {
    title: '3. OTA Channel API & Credential Security',
    body: 'API keys, webhook URLs, and partner credentials configured by the property administrator are stored securely in the backend database and are accessible only to authorized Admin accounts.',
  },
  {
    title: '4. Role-Based Access & Data Retention',
    body: 'Access to sensitive configuration, staff creation, and financial settings is restricted via role-based access control (Admin vs. Staff). Guest and tax invoice records are retained as required under applicable local hospitality and taxation laws.',
  },
];

const TERMS_SECTIONS = [
  {
    title: '1. Check-In, Check-Out & Identification',
    body: 'Standard check-in time is 12:00 PM and check-out time is 11:00 AM unless otherwise configured by the property administrator. All adult guests must present valid government-issued photo identification at check-in.',
  },
  {
    title: '2. Reservations, Concessions & Cancellations',
    body: 'Bookings may originate from Walk-in, Phone, Corporate, or connected OTA channels. Concessions/discounts applied at check-in or billing are recorded on the guest folio. Cancellation and no-show policies depend on the booking source and tariff plan.',
  },
  {
    title: '3. Banquet / Celebration Hall Bookings',
    body: 'Hall bookings are scheduled by specific time slots (Morning, Afternoon, Evening, Full Day, or Custom). Package rates, expected guest counts, and organizer contacts must be confirmed prior to event commencement.',
  },
  {
    title: '4. Billing, Room Service & GST Compliance',
    body: 'Additional charges such as Cafeteria / Room Service orders, Laundry, and Extra Bed fees are itemized on the final room invoice. Applicable GST (CGST + SGST) is calculated according to property tax settings.',
  },
  {
    title: '5. Authorized System Usage',
    body: 'Staff accounts must only be used by assigned personnel for their designated operational duties. Property administrators are responsible for managing staff roles, room inventory, and channel API configurations.',
  },
];

export default function LegalPageView({ type = 'privacy', onBack, pmsSettings }) {
  const isPrivacy = type === 'privacy';
  const sections = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS;
  const hotelName = pmsSettings?.hotelName || HOTEL_INFO.name;
  const hotelAddress = pmsSettings?.hotelAddress || '';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={onBack}
          className="gap-1.5"
        >
          <ArrowLeft className="size-4" />
          Back to Dashboard
        </Button>
        <span className="text-xs text-muted-foreground">
          Last updated: December 2026
        </span>
      </div>

      <Card className="shadow-xs">
        <CardHeader className="border-b bg-muted/30 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              {isPrivacy ? (
                <Lock className="size-5" />
              ) : (
                <Scale className="size-5" />
              )}
            </div>
            <div>
              <CardTitle className="text-xl">
                {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
              </CardTitle>
              <CardDescription>
                {hotelName}
                {hotelAddress ? ` • ${hotelAddress}` : ' • Property Management & Channel Manager'}
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-6">
          {sections.map((sec) => (
            <section key={sec.title} className="space-y-1.5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                {isPrivacy ? (
                  <ShieldCheck className="size-4 text-primary" />
                ) : (
                  <FileText className="size-4 text-primary" />
                )}
                {sec.title}
              </h3>
              <p className="pl-6 text-sm leading-relaxed text-muted-foreground">
                {sec.body}
              </p>
            </section>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
