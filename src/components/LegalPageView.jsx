import React from 'react';
import { ArrowLeft, ShieldCheck, FileText, Lock, Scale, AlertCircle, RotateCcw } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { HOTEL_INFO } from '@/data/mockHotelData';

function getPrivacySections(hotelName) {
  return [
    {
      title: '1. Information We Collect',
      body: 'We collect personal details you provide directly, such as your name, phone number, email address, government-issued ID proof details, and booking information when you make a reservation, check in, or contact us. We may also collect basic technical data such as IP address, browser type, and usage details to improve website performance and user experience.',
    },
    {
      title: '2. Use of Information',
      body: 'The information collected is used for service-related purposes, including:',
      bullets: [
        'Managing and confirming your room or banquet bookings.',
        'Generating GST-compliant tax invoices and processing payments.',
        'Communicating booking updates, offers, or important stay information.',
        'Providing customer support, housekeeping, dining, and transport assistance.',
        'Improving our services, operations, and guest experience.',
        'Ensuring compliance with applicable hospitality and legal regulations.',
      ],
    },
    {
      title: '3. Data Protection',
      body: 'We take appropriate technical and organizational measures to protect your personal information from unauthorized access, misuse, or disclosure. Your data is stored securely with role-based access control and handled with care to maintain strict confidentiality.',
    },
    {
      title: '4. Sharing of Information',
      body: 'We do not sell or rent your personal data. Information may only be shared:',
      bullets: [
        'With authorized hotel staff for booking, check-in, and guest service purposes.',
        'With trusted service providers or OTA channel partners assisting in operations under strict confidentiality.',
        'When required by law, court order, or government authorities.',
      ],
    },
    {
      title: '5. Cookies and Website Usage',
      body: 'Our website may use cookies and local browser storage to improve functionality, remember preferences, and enhance user experience. These collect non-identifiable information and help us understand how visitors use the portal. You can disable cookies through your browser settings.',
    },
    {
      title: '6. Your Rights',
      body: 'You have the right to:',
      bullets: [
        'Access the personal information we hold about you.',
        'Request correction of incorrect or incomplete data.',
        'Request deletion of your data, subject to statutory and tax-retention requirements.',
        'Opt out of non-essential promotional communications.',
      ],
    },
    {
      title: '7. Updates to Policy',
      body: 'We may update this Privacy Policy from time to time to reflect changes in our services or legal requirements. Updated versions will always be available on this page.',
    },
    {
      title: '8. Contact Us',
      body: `For any questions regarding this Privacy Policy or your personal data, you can contact ${hotelName} through the contact details provided on our website or at the front desk.`,
    },
  ];
}

function getDisclaimerSections(hotelName) {
  return [
    {
      title: '1. General Information',
      body: 'All content on this portal and website is provided for general information purposes only. While we make every effort to ensure accuracy, we do not guarantee that all information, including pricing, availability, or service details, is always complete or current.',
    },
    {
      title: '2. Booking and Availability',
      body: `Room availability, banquet hall slots, pricing, and services are subject to change without prior notice. Final confirmation is provided at the time of booking. ${hotelName} is not liable for any discrepancies that may arise due to real-time updates or OTA channel sync delays.`,
    },
    {
      title: '3. Third-Party Links',
      body: 'Our portal may contain links to third-party websites, OTA partners, or external services for convenience. We do not control or take responsibility for the content, privacy policies, or practices of these external sites.',
    },
    {
      title: '4. Limitation of Liability',
      body: `${hotelName} is not responsible for any direct or indirect loss, damage, or inconvenience arising from the use of this portal or reliance on its information. Guests and staff are advised to verify important booking or billing details before making decisions.`,
    },
    {
      title: '5. Service Interruptions',
      body: 'We do not guarantee uninterrupted access to this portal. Temporary downtime may occur due to scheduled maintenance, server updates, or technical issues.',
    },
    {
      title: '6. Personal Responsibility',
      body: 'Guests and users are responsible for their own decisions based on the information provided on this portal. We recommend confirming critical details directly with the hotel front desk when required.',
    },
    {
      title: '7. Updates to Disclaimer',
      body: `${hotelName} reserves the right to update this Disclaimer at any time without prior notice. Continued use of the portal indicates acceptance of these terms.`,
    },
    {
      title: '8. Contact Us',
      body: `For any questions regarding this Disclaimer, you can contact ${hotelName} through the contact details provided on our website or at the front desk.`,
    },
  ];
}

function getRefundSections(hotelName) {
  return [
    {
      title: '1. Eligibility for Refund',
      body: 'Refunds are applicable only for room or banquet hall bookings that are cancelled within the allowed time frame as mentioned at the time of reservation. Bookings cancelled after the allowed period or no-shows may not be eligible for a refund.',
    },
    {
      title: '2. Cancellation and Charges',
      body: 'Any applicable cancellation charges or OTA partner fees will be deducted before processing the refund. The final amount refunded depends on the timing of cancellation and the terms agreed during booking.',
    },
    {
      title: '3. Processing Time',
      body: 'Eligible refunds are processed after verification of booking and payment details. The amount may take a few working days to reflect in your original payment method, depending on your bank or payment provider.',
    },
    {
      title: '4. Mode of Refund',
      body: 'Refunds will be issued through the same mode of payment (Cash, UPI, Card, or Online/OTA settlement) used at the time of booking unless stated otherwise.',
    },
    {
      title: '5. Non-Refundable Bookings',
      body: 'Certain promotional, festive, or concession/discounted bookings may be non-refundable. Guests are advised to review booking terms carefully before confirming their reservation.',
    },
    {
      title: '6. Modifications Instead of Refund',
      body: 'In some cases, booking date modifications or rescheduling may be offered instead of a refund, subject to room/hall availability and hotel policies.',
    },
    {
      title: '7. Service-Related Issues',
      body: 'If you face any issue during your stay, we encourage you to report it immediately to our front desk staff so it can be logged and resolved promptly. Refund requests related to service concerns will be reviewed on a case-by-case basis.',
    },
    {
      title: '8. Updates to Policy',
      body: `${hotelName} reserves the right to update this Refund Policy when required. Any changes will be reflected on this page.`,
    },
    {
      title: '9. Contact Us',
      body: `For any questions regarding refunds, you can contact ${hotelName} through the details provided on our website or at the front desk.`,
    },
  ];
}

function getTermsSections(hotelName, checkoutTime = '11:00 AM') {
  return [
    {
      title: '1. Booking and Reservations',
      body: `All room and banquet hall bookings are subject to availability and confirmation. Guests are required to provide accurate personal, contact, and government-issued ID details at the time of booking or check-in. ${hotelName} reserves the right to cancel or refuse any booking if incorrect or incomplete information is provided.`,
    },
    {
      title: '2. Check-In and Check-Out',
      body: `Guests must follow standard check-in (12:00 PM) and check-out (${checkoutTime}) timings as communicated during booking. Early check-in or late check-out is subject to room availability and may involve additional charges.`,
    },
    {
      title: '3. Payment Terms & GST',
      body: 'All payments must be made as per the booking terms. Advance payment may be required to confirm reservations. Applicable GST (CGST + SGST) and additional cafeteria, laundry, or extra-bed charges are itemized on the final tax invoice. Failure to complete payment within the given time may result in cancellation of the booking.',
    },
    {
      title: '4. Guest Responsibilities',
      body: 'Guests are expected to maintain proper conduct during their stay. Any damage to hotel property, misuse of facilities, or disturbance caused to other guests will be the responsibility of the guest, and applicable repair or replacement charges may be imposed.',
    },
    {
      title: '5. Use of Facilities',
      body: `All hotel facilities including guest rooms, cafeteria dining, transport dispatch, and banquet/event spaces must be used responsibly. ${hotelName} reserves the right to restrict access to facilities in case of misuse or violation of property policies.`,
    },
    {
      title: '6. Cancellation and Modifications',
      body: 'All cancellations and booking modifications are subject to the hotel’s cancellation policy and OTA channel terms (if booked via a partner). Guests are advised to review the cancellation terms at the time of booking.',
    },
    {
      title: '7. Limitation of Liability',
      body: `${hotelName} is not responsible for loss, theft, or damage to personal belongings during the stay. Guests are advised to use room lockers where available and take care of their valuables.`,
    },
    {
      title: '8. Right to Refuse Service',
      body: 'The hotel reserves the right to refuse service or remove any guest who violates hotel policies, engages in misconduct, or disrupts the comfort and safety of other guests or staff.',
    },
    {
      title: '9. Changes to Terms',
      body: `${hotelName} may update these Terms and Conditions when required. Continued use of our services indicates acceptance of the updated terms.`,
    },
    {
      title: '10. Contact Us',
      body: `For any questions regarding these Terms and Conditions, you can contact ${hotelName} through the details provided on our website or at the front desk.`,
    },
  ];
}

export default function LegalPageView({ type = 'privacy', onBack, pmsSettings }) {
  const isPrivacy = type === 'privacy';
  const isDisclaimer = type === 'disclaimer';
  const isRefund = type === 'refund';
  const hotelName = pmsSettings?.hotelName || HOTEL_INFO.name;
  const hotelAddress = pmsSettings?.hotelAddress || '';
  const checkoutTime = pmsSettings?.checkoutTime || '11:00 AM';
  const sections = isPrivacy
    ? getPrivacySections(hotelName)
    : isDisclaimer
      ? getDisclaimerSections(hotelName)
      : isRefund
        ? getRefundSections(hotelName)
        : getTermsSections(hotelName, checkoutTime);

  const pageTitle = isPrivacy
    ? 'Privacy Policy'
    : isDisclaimer
      ? 'Disclaimer'
      : isRefund
        ? 'Refund Policy'
        : 'Terms & Conditions';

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
              ) : isDisclaimer ? (
                <AlertCircle className="size-5" />
              ) : isRefund ? (
                <RotateCcw className="size-5" />
              ) : (
                <Scale className="size-5" />
              )}
            </div>
            <div>
              <CardTitle className="text-xl">{pageTitle}</CardTitle>
              <CardDescription>
                {hotelName}
                {hotelAddress
                  ? ` • ${hotelAddress}`
                  : ' • Property Management & Channel Manager'}
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-6">
          {isPrivacy && (
            <p className="rounded-lg border bg-muted/30 p-4 text-sm leading-relaxed text-muted-foreground">
              At <strong className="text-foreground">{hotelName}</strong>, we
              value the trust you place in us when you share your personal
              information. Protecting your privacy is an essential part of our
              commitment to providing a safe, reliable, and comfortable
              experience. This Privacy Policy explains how we collect, use,
              store, and protect your information when you interact with our
              website or services.
            </p>
          )}

          {isDisclaimer && (
            <p className="rounded-lg border bg-muted/30 p-4 text-sm leading-relaxed text-muted-foreground">
              At <strong className="text-foreground">{hotelName}</strong>, we
              aim to provide accurate and up-to-date information on our portal.
              This Disclaimer outlines the limitations of our responsibility
              regarding the use of our website and services.
            </p>
          )}

          {isRefund && (
            <p className="rounded-lg border bg-muted/30 p-4 text-sm leading-relaxed text-muted-foreground">
              At <strong className="text-foreground">{hotelName}</strong>, we
              aim to keep our booking and refund process clear and fair. This
              Refund Policy explains how refunds are handled for reservations
              and services.
            </p>
          )}

          {!isPrivacy && !isDisclaimer && !isRefund && (
            <p className="rounded-lg border bg-muted/30 p-4 text-sm leading-relaxed text-muted-foreground">
              At <strong className="text-foreground">{hotelName}</strong>, we
              aim to provide a smooth and reliable experience for every guest.
              These Terms and Conditions govern your use of our website,
              services, and bookings. By making a reservation or using our
              services, you agree to comply with these terms.
            </p>
          )}

          {sections.map((sec) => (
            <section key={sec.title} className="space-y-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                {isPrivacy ? (
                  <ShieldCheck className="size-4 shrink-0 text-primary" />
                ) : (
                  <FileText className="size-4 shrink-0 text-primary" />
                )}
                {sec.title}
              </h3>
              <p className="pl-6 text-sm leading-relaxed text-muted-foreground">
                {sec.body}
              </p>
              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="list-disc space-y-1 pl-11 text-sm text-muted-foreground">
                  {sec.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
