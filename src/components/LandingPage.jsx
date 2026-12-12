import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Phone,
  ArrowRight,
  CheckCircle2,
  Star,
  Calendar,
  Users,
  Train,
  Plane,
  TramFront,
  ShieldCheck,
  Sparkles,
  LogIn,
  LayoutDashboard,
  Menu,
  X,
  Building2,
  Clock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import ModeToggle from './ModeToggle';

const LUXURY_SERIF = "font-['Cormorant_Garamond',Georgia,serif]";

const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '#services' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'About Us', href: '#about' },
  { label: 'Our Story', href: '#story' },
  { label: 'Aerial Tour', href: '#aerial-tour' },
  { label: 'Contact Us', href: '#contact' },
];

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Clean Rooms',
    desc: 'Thoughtfully sanitized suites with crisp linens, warm ambient lighting, and calm acoustics.',
  },
  {
    title: 'Reliable Service',
    desc: 'Attentive 24/7 front desk, concierge assistance, and prompt in-room hospitality.',
  },
  {
    title: 'Peaceful Environment',
    desc: 'Quiet, private interiors designed for uninterrupted rest after busy city days.',
  },
  {
    title: 'Easy City Access',
    desc: 'Direct connectivity to Patna Junction, Jay Prakash Narayan Airport, and nearby Metro.',
  },
];

const SERVICES = [
  {
    title: 'Comfortable Rooms',
    tag: 'Suites & Stays',
    image: '/images/suite-room.webp',
    alt: 'Comfortable guest suite at Hotel Delta Dream',
    desc: 'Enjoy well-appointed rooms designed for restful stays, complete with cozy interiors and essential conveniences for a smooth experience.',
  },
  {
    title: 'Events and Parties',
    tag: 'Banquet & Celebrations',
    image: '/images/banquet-hall.webp',
    alt: 'Grand banquet and celebration hall at Hotel Delta Dream',
    desc: 'Host your special occasions with confidence in our spacious event venues, tailored for celebrations, gatherings, and memorable moments.',
  },
  {
    title: 'Dining Experience',
    tag: 'Culinary & Lounge',
    image: '/images/dining-space.webp',
    alt: 'Refined dining space at Hotel Delta Dream',
    desc: 'Savor freshly prepared meals in a comfortable setting, offering a delightful dining experience suited for every occasion.',
  },
  {
    title: 'Business and Conference',
    tag: 'Corporate & Meetings',
    image: '/images/conference-lounge.webp',
    alt: 'Executive conference lounge at Hotel Delta Dream',
    desc: 'Conduct meetings and corporate events effortlessly with well-equipped spaces designed for productivity and seamless execution.',
  },
];

const GALLERY_SPACES = [
  {
    src: '/images/suite-room.webp',
    title: 'Signature Guest Suites',
    category: 'Accommodations',
    span: 'md:col-span-2 md:row-span-2',
  },
  {
    src: '/images/story-lobby.webp',
    title: 'Grand Arrival Lobby',
    category: 'Reception & Concierge',
    span: 'md:col-span-1 md:row-span-1',
  },
  {
    src: '/images/dining-space.webp',
    title: 'Fine Dining Lounge',
    category: 'Culinary Experience',
    span: 'md:col-span-1 md:row-span-1',
  },
  {
    src: '/images/banquet-hall.webp',
    title: 'Royal Celebration Hall',
    category: 'Events & Parties',
    span: 'md:col-span-1 md:row-span-1',
  },
  {
    src: '/images/conference-lounge.webp',
    title: 'Executive Boardroom',
    category: 'Business & Meetings',
    span: 'md:col-span-1 md:row-span-1',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Clean rooms, polite staff, and a very peaceful stay. Everything was well managed from check-in to check-out.',
    name: 'Rohit Sharma',
    role: 'Happy Client',
  },
  {
    quote:
      'Great hospitality and comfortable atmosphere. The location is convenient and the service felt genuinely welcoming.',
    name: 'Anjali Verma',
    role: 'Happy Client',
  },
  {
    quote:
      'Best stay experience in Patna so far. Hygienic rooms, helpful staff, and great value for money.',
    name: 'Amit Kumar',
    role: 'Happy Client',
  },
];

function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default function LandingPage({
  pmsSettings,
  rooms = [],
  publicAvailability = null,
  isAuthenticated = false,
  onGoLogin,
  onNavigateLegal,
}) {
  const hotelName = pmsSettings?.hotelName || 'Hotel Delta Dream';
  const copyrightYear = pmsSettings?.copyrightYear || '2026';
  const copyrightText = pmsSettings?.copyrightText || 'All rights reserved.';
  const developedBy = pmsSettings?.developedBy || 'Digi Ritual';
  const developedByUrl = pmsSettings?.developedByUrl || '';

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    phone: '',
    checkIn: new Date().toISOString().split('T')[0],
    checkOut: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    guests: '2',
    enquiryType: 'Room Stay',
    notes: '',
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleEnquirySubmit = (e) => {
    e.preventDefault();
    setEnquirySubmitted(true);
    setTimeout(() => {
      setEnquirySubmitted(false);
      setEnquiryOpen(false);
      setEnquiryForm((prev) => ({ ...prev, name: '', phone: '', notes: '' }));
    }, 2200);
  };

  const openEnquiryWithType = (type) => {
    setEnquiryForm((f) => ({ ...f, enquiryType: type }));
    setEnquiryOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900 dark:bg-stone-950 dark:text-stone-100 antialiased selection:bg-[#c8a45d]/30">
      {/* Rich Obsidian-Gold Luxury Header */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 border-b backdrop-blur-xl ${
          scrolled
            ? 'border-[#c8a45d]/25 bg-stone-950/95 text-white shadow-lg'
            : 'border-white/10 bg-stone-950/80 text-white'
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#home" className="flex items-center gap-3 group">
            <img
              src="/images/transparent-logo.png"
              alt={hotelName}
              className="h-12 w-auto max-w-[150px] object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <div className="leading-tight hidden sm:block">
              <div className="text-base font-semibold tracking-tight">{hotelName}</div>
              <div className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#d5b36d]">
                Patna&apos;s Pride
              </div>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-6 xl:gap-7">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-[13px] font-medium tracking-wide text-stone-200 transition-colors hover:text-[#e0c27d]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <ModeToggle className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white" />
            <Button
              variant="outline"
              size="sm"
              onClick={onGoLogin}
              className="hidden sm:inline-flex gap-1.5 border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              {isAuthenticated ? (
                <>
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Dashboard
                </>
              ) : (
                <>
                  <LogIn className="h-3.5 w-3.5" />
                  Login
                </>
              )}
            </Button>
            <Button
              size="sm"
              onClick={() => setEnquiryOpen(true)}
              className="bg-[#c8a45d] text-stone-950 font-semibold hover:bg-[#d5b36d] shadow-md shadow-[#c8a45d]/15"
            >
              Enquire Now
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-stone-200 bg-[#faf9f6] px-6 py-5 space-y-3 text-stone-900 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100">
            <div className="grid grid-cols-2 gap-3">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium hover:text-[#9b7a37]"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="pt-3 border-t border-stone-200 dark:border-stone-800 flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 gap-1.5"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onGoLogin();
                }}
              >
                {isAuthenticated ? (
                  <>
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Dashboard
                  </>
                ) : (
                  <>
                    <LogIn className="h-3.5 w-3.5" />
                    Login
                  </>
                )}
              </Button>
              <Button
                size="sm"
                className="flex-1 bg-[#c8a45d] text-stone-950 font-semibold"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setEnquiryOpen(true);
                }}
              >
                Enquire Now
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Full-Viewport Luxury Hero */}
      <section
        id="home"
        className="relative min-h-[92vh] flex flex-col justify-end overflow-hidden bg-stone-950 text-white pt-28 pb-12 sm:pb-16"
      >
        <div className="absolute inset-0">
          <img
            src="/images/hero-poster.webp"
            alt={hotelName}
            className="h-full w-full object-cover scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-stone-950/15 to-stone-950/30" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 rounded-2xl border border-white/15 bg-stone-950/60 p-6 backdrop-blur-md shadow-2xl sm:p-8">
              <div className="mb-4 inline-flex items-center gap-3 rounded-full border border-[#c8a45d]/45 bg-stone-950/60 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.26em] text-[#e0c27d]">
                <span>Patna&apos;s Pride</span>
                <span className="h-1 w-1 rounded-full bg-[#c8a45d]" />
                <span>World&apos;s Comfort</span>
              </div>

              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.75rem] lg:leading-[1.06]">
                Experience the Dream of{' '}
                <span
                  className={`${LUXURY_SERIF} italic font-semibold text-[#e0c27d] block sm:inline`}
                >
                  Luxury, Comfort &amp; Peace
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-100 sm:text-lg">
                Welcome to {hotelName} — refined hospitality in Patna offering serene suites, elevated dining, grand celebration halls, and effortless connectivity.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a href="#gallery">
                  <Button
                    size="lg"
                    className="h-12 bg-[#c8a45d] px-8 text-stone-950 font-semibold hover:bg-[#d5b36d] gap-2 shadow-lg shadow-[#c8a45d]/20 transition-all hover:scale-[1.02]"
                  >
                    Explore Experiences
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
              </div>
            </div>

            {/* Right Side: Verified Live Room Availability Summary */}
            <div className="lg:col-span-5 rounded-2xl border border-[#c8a45d]/35 bg-stone-950/75 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
              {(() => {
                const guestRooms = rooms.filter(
                  (r) => String(r.type || '').toLowerCase() !== 'hall'
                );
                const totalRooms =
                  publicAvailability?.totalRooms ?? guestRooms.length;
                const availableRooms =
                  publicAvailability?.availableRooms ??
                  guestRooms.filter((r) => r.status === 'Available').length;
                const occupiedRooms =
                  publicAvailability?.occupiedRooms ??
                  guestRooms.filter((r) => r.status === 'Occupied').length;
                const reservedRooms =
                  publicAvailability?.reservedRooms ??
                  guestRooms.filter((r) => r.status === 'Reserved').length;

                const categories =
                  publicAvailability?.categories?.length > 0
                    ? publicAvailability.categories
                    : Array.from(
                        rooms.reduce((map, r) => {
                          const key = r.type || 'Room';
                          if (!map.has(key)) {
                            map.set(key, {
                              type: key,
                              isHall: key.toLowerCase() === 'hall',
                              total: 0,
                              available: 0,
                              minPrice: Number(r.pricePerNight) || 0,
                            });
                          }
                          const item = map.get(key);
                          item.total += 1;
                          if (r.status === 'Available') item.available += 1;
                          return map;
                        }, new Map()).values()
                      );

                return (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e0c27d]">
                          Live Room Status
                        </span>
                      </div>
                      <span className="text-[11px] text-stone-400">
                        Verified Real-Time
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 text-center">
                      <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3">
                        <div className="text-2xl font-bold text-emerald-300">
                          {availableRooms}
                        </div>
                        <div className="text-[11px] text-stone-300 mt-0.5">
                          Available
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                        <div className="text-2xl font-bold text-white">
                          {totalRooms}
                        </div>
                        <div className="text-[11px] text-stone-300 mt-0.5">
                          Total Rooms
                        </div>
                      </div>
                      <div className="rounded-xl border border-amber-400/20 bg-amber-500/10 p-3">
                        <div className="text-2xl font-bold text-amber-300">
                          {occupiedRooms + reservedRooms}
                        </div>
                        <div className="text-[11px] text-stone-300 mt-0.5">
                          Occupied
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-[11px] uppercase tracking-wider text-stone-400">
                        Category Breakdown
                      </div>
                      {categories.length === 0 ? (
                        <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-stone-300">
                          Suites &amp; Banquet spaces open for enquiries.
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          {categories.map((cat) => (
                            <div
                              key={cat.type}
                              className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs"
                            >
                              <div>
                                <span className="font-semibold text-white">
                                  {cat.type}
                                </span>
                                {cat.minPrice > 0 && (
                                  <span className="ml-2 text-[11px] text-stone-400">
                                    ₹{cat.minPrice.toLocaleString('en-IN')}
                                    {cat.isHall ? '/event' : '/night'}
                                  </span>
                                )}
                              </div>
                              <span
                                className={`font-semibold ${
                                  cat.available > 0
                                    ? 'text-emerald-300'
                                    : 'text-rose-300'
                                }`}
                              >
                                {cat.available} / {cat.total} Free
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-stone-300">
                      <span>Check-in: 12:00 PM</span>
                      <span>•</span>
                      <span>Check-out: 11:00 AM</span>
                      <span>•</span>
                      <span className="text-[#e0c27d]">24/7 Desk</span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          <div className="mt-6 hidden sm:flex justify-center">
            <a
              href="#trust-bar"
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] text-stone-300/80 hover:text-[#e0c27d] transition-colors"
            >
              Scroll to Explore <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
            </a>
          </div>
        </div>
      </section>

      {/* Architectural Trust & Heritage Strip */}
      <section
        id="trust-bar"
        className="border-b border-stone-200/90 bg-white dark:border-stone-800 dark:bg-stone-900/70"
      >
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-6 text-center md:grid-cols-4 md:divide-x md:divide-stone-200 dark:md:divide-stone-800">
            <div>
              <div className={`${LUXURY_SERIF} text-3xl font-semibold text-stone-900 dark:text-stone-50`}>
                Est. 2001
              </div>
              <div className="mt-0.5 text-[11px] uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
                Trusted Heritage
              </div>
            </div>
            <div>
              <div className={`${LUXURY_SERIF} text-3xl font-semibold text-stone-900 dark:text-stone-50`}>
                5+ Years
              </div>
              <div className="mt-0.5 text-[11px] uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
                Of Excellence
              </div>
            </div>
            <div>
              <div className={`${LUXURY_SERIF} text-3xl font-semibold text-stone-900 dark:text-stone-50`}>
                25+ Staff
              </div>
              <div className="mt-0.5 text-[11px] uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
                Dedicated Hospitality
              </div>
            </div>
            <div>
              <div className={`${LUXURY_SERIF} text-3xl font-semibold text-stone-900 dark:text-stone-50`}>
                24/7 Desk
              </div>
              <div className="mt-0.5 text-[11px] uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
                Concierge &amp; Support
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
              <div className="group relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-xl dark:border-stone-800 dark:bg-stone-900">
                <img
                  src="/images/portrait-interior.webp"
                  alt="Hotel Delta Dream calm luxury interior"
                  className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/75 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-white/20 bg-stone-950/75 px-4 py-3.5 text-white backdrop-blur-md">
                  <div className="text-[11px] uppercase tracking-[0.22em] text-[#e0c27d]">
                    Curated Comfort
                  </div>
                  <div className="text-sm font-medium mt-0.5">
                    Clean, Peaceful &amp; Well-Connected Stay in Patna
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9b7a37] dark:text-[#d5b36d]">
                  Why Choose Us
                </p>
                <h2
                  className={`${LUXURY_SERIF} text-4xl font-semibold tracking-tight text-stone-900 dark:text-stone-50 sm:text-5xl`}
                >
                  Your Trusted Stay in Patna
                </h2>
                <p className="text-base leading-relaxed text-stone-600 dark:text-stone-300">
                  Choosing the right stay can transform your entire journey. At {hotelName}, we focus on creating a welcoming, comfortable, and reliable experience for every guest. From clean, thoughtfully maintained rooms to attentive service and a peaceful atmosphere, everything is designed around your comfort.
                </p>
                <div className="pt-1">
                  <a href="#about">
                    <Button
                      variant="outline"
                      className="gap-2 border-stone-300 hover:border-[#c8a45d] dark:border-stone-700"
                    >
                      Know More
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </a>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {WHY_CHOOSE_ITEMS.map((item, idx) => (
                  <div
                    key={item.title}
                    className="group rounded-xl border border-stone-200/90 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8a45d]/70 hover:shadow-md dark:border-stone-800 dark:bg-stone-900/70"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold tracking-widest text-[#9b7a37] dark:text-[#d5b36d]">
                        0{idx + 1}
                      </span>
                      <CheckCircle2 className="h-4 w-4 text-[#9b7a37] dark:text-[#d5b36d]" />
                    </div>
                    <h3 className="text-base font-semibold text-stone-900 dark:text-stone-50">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Our Services — Photo-Backed Luxury Cards */}
      <section
        id="services"
        className="border-y border-stone-200/80 bg-stone-100/70 py-20 dark:border-stone-800/80 dark:bg-stone-900/40 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end mb-12">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9b7a37] dark:text-[#d5b36d]">
                  Our Services
                </p>
                <h2
                  className={`${LUXURY_SERIF} mt-2 text-4xl font-semibold tracking-tight text-stone-900 dark:text-stone-50 sm:text-5xl`}
                >
                  What We Offer
                </h2>
              </div>
              <p className="max-w-md text-sm text-stone-600 dark:text-stone-400">
                Designed for restful stays, celebratory gatherings, refined dining, and productive corporate events.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((service, i) => (
              <Reveal key={service.title} delay={i * 90}>
                <Card className="group h-full overflow-hidden border-stone-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-stone-800 dark:bg-stone-900">
                  <div className="relative aspect-[4/3] overflow-hidden bg-stone-200 dark:bg-stone-800">
                    <img
                      src={service.image}
                      alt={service.alt}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/65 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 rounded-full border border-[#c8a45d]/40 bg-stone-950/80 px-3 py-1 text-[11px] font-medium tracking-wide text-[#e0c27d] backdrop-blur-sm">
                      {service.tag}
                    </span>
                  </div>
                  <CardContent className="p-5 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                        {service.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEnquiryWithType(service.title)}
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9b7a37] hover:text-stone-900 dark:text-[#d5b36d] dark:hover:text-white"
                    >
                      Enquire Now <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </button>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Signature Spaces Visual Lookbook (Interactive Bento + Lightbox) */}
      <section id="gallery" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end mb-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9b7a37] dark:text-[#d5b36d]">
                Visual Lookbook
              </p>
              <h2
                className={`${LUXURY_SERIF} mt-2 text-4xl font-semibold tracking-tight text-stone-900 dark:text-stone-50 sm:text-5xl`}
              >
                Inside {hotelName}
              </h2>
            </div>
            <p className="max-w-md text-sm text-stone-600 dark:text-stone-400">
              Click any space to inspect our suites, grand lobby, banquet hall, dining lounge, and boardroom in full view.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4 md:auto-rows-[210px]">
            {GALLERY_SPACES.map((item, idx) => (
              <button
                key={item.src}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className={`group relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-900 text-left dark:border-stone-800 ${item.span}`}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/15 to-transparent opacity-85 transition-opacity group-hover:opacity-95" />
                <div className="absolute top-3 right-3 rounded-full bg-stone-950/60 p-2 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 backdrop-blur-sm">
                  <Maximize2 className="h-3.5 w-3.5" />
                </div>
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#e0c27d]">
                    {item.category}
                  </div>
                  <div className="mt-0.5 text-base font-semibold">{item.title}</div>
                </div>
              </button>
            ))}
          </div>
        </Reveal>
      </section>

      {/* About Us */}
      <section
        id="about"
        className="border-t border-stone-200/80 bg-stone-100/70 py-20 dark:border-stone-800/80 dark:bg-stone-900/40 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid gap-12 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9b7a37] dark:text-[#d5b36d]">
                  About Us — Our Story
                </p>
                <h2
                  className={`${LUXURY_SERIF} text-4xl font-semibold tracking-tight text-stone-900 dark:text-stone-50 sm:text-5xl`}
                >
                  Where Thoughtful Hospitality Meets Timeless Comfort
                </h2>
                <p className="text-base leading-relaxed text-stone-600 dark:text-stone-300">
                  At {hotelName}, we believe a great stay is more than just a room — it’s an experience shaped by comfort, warmth, and attention to detail. Designed to offer a calm and welcoming retreat in the heart of Patna, our spaces reflect a balance of modern convenience and timeless hospitality.
                </p>
                <p className="text-base leading-relaxed text-stone-600 dark:text-stone-300">
                  Every corner is thoughtfully crafted to make you feel at ease, whether you’re here for a brief visit or an extended stay.
                </p>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                    <div className="flex items-center gap-2 font-semibold text-sm text-stone-900 dark:text-stone-50">
                      <Sparkles className="h-4 w-4 text-[#9b7a37]" />
                      Guest Experience
                    </div>
                    <p className="mt-1 text-xs text-stone-600 dark:text-stone-400">
                      Crafted for comfort, warmth &amp; quiet rest.
                    </p>
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                    <div className="flex items-center gap-2 font-semibold text-sm text-stone-900 dark:text-stone-50">
                      <ShieldCheck className="h-4 w-4 text-[#9b7a37]" />
                      Trust Focused
                    </div>
                    <p className="mt-1 text-xs text-stone-600 dark:text-stone-400">
                      Transparent pricing &amp; dependable service.
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-5">
                  <Button
                    size="lg"
                    onClick={() => setEnquiryOpen(true)}
                    className="bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-[#c8a45d] dark:text-stone-950 gap-2"
                  >
                    Book Now <ArrowRight className="h-4 w-4" />
                  </Button>
                  <div className="flex items-baseline gap-2 border-l border-stone-300 pl-5 dark:border-stone-700">
                    <span className="text-2xl font-bold text-stone-900 dark:text-stone-50">5+</span>
                    <span className="text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
                      Years of Excellence
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="group relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-xl dark:border-stone-800 dark:bg-stone-900">
                  <img
                    src="/images/about-exterior.webp"
                    alt="Hotel Delta Dream property exterior and facade"
                    className="aspect-[16/11] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute bottom-4 right-4 rounded-xl border border-white/20 bg-stone-950/80 px-4 py-2.5 text-white backdrop-blur-md">
                    <div className="text-xs font-semibold text-[#e0c27d]">5+ Years of Excellence</div>
                    <div className="text-[11px] text-stone-300">Patna&apos;s Premier Hospitality</div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Our Story & Prime Location */}
      <section id="story" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="group relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-xl dark:border-stone-800 dark:bg-stone-900">
                <img
                  src="/images/story-lobby.webp"
                  alt="Hotel Delta Dream welcoming lobby and reception"
                  className="aspect-[16/11] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-4 left-4 rounded-xl border border-[#c8a45d]/40 bg-stone-950/85 px-4 py-2.5 text-white backdrop-blur-md">
                  <div className="text-xl font-bold text-[#e0c27d]">25+</div>
                  <div className="text-[11px] uppercase tracking-wider text-stone-300">
                    Staff Members
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9b7a37] dark:text-[#d5b36d]">
                Our Story
              </p>
              <h2
                className={`${LUXURY_SERIF} text-4xl font-semibold tracking-tight text-stone-900 dark:text-stone-50 sm:text-5xl`}
              >
                How It All Began
              </h2>
              <p className="text-base leading-relaxed text-stone-600 dark:text-stone-300">
                Founded in 2001, {hotelName} began with a simple yet meaningful vision — to create a space where guests feel truly welcomed, comfortable, and valued. Over the years, our focus has remained on thoughtful hospitality, combining reliable service with a calm and inviting atmosphere.
              </p>
              <p className="text-base leading-relaxed text-stone-600 dark:text-stone-300">
                As we’ve grown, our commitment to quality, care, and guest satisfaction has continued to shape every detail of the experience we offer today.
              </p>

              <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#9b7a37] dark:text-[#d5b36d]">
                  Prime Location
                </div>
                <p className="mt-1 text-xs text-stone-600 dark:text-stone-400 mb-3.5">
                  Easy access to key city areas, making travel and planning simple for guests.
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs text-stone-700 dark:text-stone-300">
                  <div className="flex items-center gap-2.5">
                    <Train className="h-4 w-4 text-[#9b7a37] shrink-0" />
                    <span>9 km from railway station</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Plane className="h-4 w-4 text-[#9b7a37] shrink-0" />
                    <span>15 km from airport</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <TramFront className="h-4 w-4 text-[#9b7a37] shrink-0" />
                    <span>Metro service right opposite the hotel</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Aerial Property Tour Video Showcase */}
      <section
        id="aerial-tour"
        className="border-t border-stone-200/80 bg-stone-100/70 py-20 dark:border-stone-800/80 dark:bg-stone-900/40"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9b7a37] dark:text-[#d5b36d]">
                Aerial Tour
              </p>
              <h2
                className={`${LUXURY_SERIF} mt-2 text-4xl font-semibold tracking-tight text-stone-900 dark:text-stone-50 sm:text-5xl`}
              >
                Explore {hotelName} From Above
              </h2>
              <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
                Take a quick aerial look at our property surroundings, easy road connectivity, and welcoming campus in Patna.
              </p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-950 shadow-2xl dark:border-stone-800">
              <video
                controls
                muted
                loop
                playsInline
                poster="/images/about-exterior.webp"
                className="aspect-video w-full object-cover"
              >
                <source src="/images/hero-drone.mp4" type="video/mp4" />
              </video>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Our Moto Editorial Band */}
      <section className="relative overflow-hidden bg-stone-950 text-white py-24 lg:py-28">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,#c8a45d_0%,transparent_65%)]" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#e0c27d]">
              Our Moto
            </p>
            <blockquote
              className={`${LUXURY_SERIF} mt-5 text-4xl italic font-normal tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.12]`}
            >
              &ldquo;Luxury in Every Detail, Comfort in Every Breath.&rdquo;
            </blockquote>
            <div className="mx-auto my-6 h-px w-20 bg-[#c8a45d]/60" />
            <p className="text-base text-stone-300 max-w-2xl mx-auto">
              We believe that true Luxury is defined by the seamless harmony of elegance and ease.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9b7a37] dark:text-[#d5b36d]">
              Testimonials
            </p>
            <h2
              className={`${LUXURY_SERIF} mt-2 text-4xl font-semibold tracking-tight text-stone-900 dark:text-stone-50 sm:text-5xl`}
            >
              What Our Client Say
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <Card
                key={t.name}
                className="border-stone-200/90 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#c8a45d]/60 hover:shadow-lg dark:border-stone-800 dark:bg-stone-900"
              >
                <CardContent className="p-6 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex gap-1 mb-4 text-[#c8a45d]">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-stone-100 dark:border-stone-800">
                    <div className="font-semibold text-sm text-stone-900 dark:text-stone-50">
                      {t.name}
                    </div>
                    <div className="text-xs text-stone-500 dark:text-stone-400">{t.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Location & Google Map */}
      <section
        id="contact"
        className="border-t border-stone-200/80 bg-stone-100/70 py-20 dark:border-stone-800/80 dark:bg-stone-900/40"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-12 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9b7a37] dark:text-[#d5b36d]">
                    Visit Us
                  </p>
                  <h2
                    className={`${LUXURY_SERIF} mt-2 text-4xl font-semibold tracking-tight text-stone-900 dark:text-stone-50`}
                  >
                    Find {hotelName} in Patna
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                    Conveniently situated with effortless access from Patna Junction, Airport, and Bypass road corridors.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                    <div className="flex items-start gap-3">
                      <Building2 className="h-4 w-4 text-[#9b7a37] mt-0.5 shrink-0" />
                      <div className="text-sm">
                        <div className="font-semibold text-stone-900 dark:text-stone-50">
                          Bairiya Branch
                        </div>
                        <p className="text-stone-600 dark:text-stone-400 mt-0.5">
                          Near RPS School, Bus Stand, Bairiya, Patna, Bihar 800007
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-4 w-4 text-[#9b7a37] mt-0.5 shrink-0" />
                      <div className="text-sm">
                        <div className="font-semibold text-stone-900 dark:text-stone-50">
                          Bypass Branch
                        </div>
                        <p className="text-stone-600 dark:text-stone-400 mt-0.5">
                          Near Bypass, Sorangpur Mandir, Patna, Bihar 800027
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <Phone className="h-4 w-4 text-[#9b7a37]" />
                        <a
                          href="tel:+917488463288"
                          className="font-medium hover:text-[#9b7a37]"
                        >
                          +91 74884 63288
                        </a>
                        <span className="text-stone-300 dark:text-stone-700">|</span>
                        <a
                          href="tel:+917992354654"
                          className="font-medium hover:text-[#9b7a37]"
                        >
                          +91 79923 54654
                        </a>
                      </div>
                      <Badge variant="outline" className="text-[11px] gap-1 shrink-0">
                        <Clock className="h-3 w-3" /> 24/7 Desk
                      </Badge>
                    </div>
                  </div>

                  <div className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9b7a37] dark:text-[#d5b36d] mb-2.5">
                      <Clock className="h-3.5 w-3.5" />
                      Opening Hours
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-xs sm:text-sm">
                      <div>
                        <div className="text-stone-500 dark:text-stone-400 text-xs">Check In</div>
                        <div className="font-semibold text-stone-900 dark:text-stone-50">12:00 PM</div>
                      </div>
                      <div>
                        <div className="text-stone-500 dark:text-stone-400 text-xs">Check Out</div>
                        <div className="font-semibold text-stone-900 dark:text-stone-50">11:00 AM</div>
                      </div>
                      <div>
                        <div className="text-stone-500 dark:text-stone-400 text-xs">Reception</div>
                        <div className="font-semibold text-emerald-700 dark:text-emerald-400">24/7 Available</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-lg dark:border-stone-800 dark:bg-stone-900">
                <iframe
                  title="Hotel Delta Dream Location Map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3598.841283506967!2d85.18848469999999!3d25.5769467!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39ed5fd7a306db05%3A0x327d7e84f0a8e39d!2sHotel%20Delta%20Dream!5e0!3m2!1sen!2sin!4v1796950801657!5m2!1sen!2sin"
                  className="w-full h-[380px] sm:h-[430px]"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Pre-Footer Reservation Banner */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-2xl border border-[#c8a45d]/30 bg-stone-900 px-6 py-12 text-center text-white shadow-xl sm:px-12 lg:flex lg:items-center lg:justify-between lg:text-left">
            <div className="max-w-2xl">
              <h2 className={`${LUXURY_SERIF} text-3xl font-semibold tracking-tight sm:text-4xl`}>
                Your Comfortable Stay in Patna Awaits
              </h2>
              <p className="mt-2 text-sm text-stone-300 sm:text-base">
                Experience thoughtful hospitality, peaceful rooms, and warm service at {hotelName}.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3 lg:mt-0 lg:justify-end">
              <Button
                size="lg"
                onClick={() => setEnquiryOpen(true)}
                className="bg-[#c8a45d] text-stone-950 font-semibold hover:bg-[#d5b36d] gap-2"
              >
                Enquiry Now <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-stone-950 text-stone-300 dark:border-stone-800">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src="/images/transparent-logo.png"
                  alt={hotelName}
                  className="h-12 w-auto max-w-[160px] object-contain"
                />
                <span className="font-semibold text-white text-base">{hotelName}</span>
              </div>
              <p className="text-sm leading-relaxed text-stone-400">
                Experience calm comfort and warm hospitality at {hotelName} — where every stay feels effortless and memorable.
              </p>
              <div className="flex flex-wrap gap-3 text-xs text-stone-400">
                <span>Instagram</span>
                <span>•</span>
                <span>X-twitter</span>
                <span>•</span>
                <span>Youtube</span>
                <span>•</span>
                <span>Linkedin</span>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#e0c27d] mb-4">
                Quick Links
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a href="#home" className="hover:text-white transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-white transition-colors">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#services" className="hover:text-white transition-colors">
                    Services
                  </a>
                </li>
                <li>
                  <a href="#story" className="hover:text-white transition-colors">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-white transition-colors">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#e0c27d] mb-4">
                Services
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a href="#services" className="hover:text-white transition-colors">
                    Suites
                  </a>
                </li>
                <li>
                  <a href="#services" className="hover:text-white transition-colors">
                    Dinning
                  </a>
                </li>
                <li>
                  <a href="#services" className="hover:text-white transition-colors">
                    Parties
                  </a>
                </li>
                <li>
                  <a href="#services" className="hover:text-white transition-colors">
                    Conference &amp; Events
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#e0c27d] mb-4">
                Support &amp; Policies
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateLegal('privacy-policy')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateLegal('disclaimer')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Disclaimer
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateLegal('terms-and-conditions')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Terms and Condition
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateLegal('refund-policy')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Refund Policy
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 border-t border-stone-800 pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-stone-400">
            <div>
              &copy; {copyrightYear} {hotelName}. {copyrightText}
              {developedBy && (
                <>
                  {' '}
                  • Developed by{' '}
                  {developedByUrl ? (
                    <a
                      href={developedByUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#e0c27d] hover:underline"
                    >
                      {developedBy}
                    </a>
                  ) : (
                    <span className="text-[#e0c27d]">{developedBy}</span>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* Fullscreen Lightbox for Visual Lookbook */}
      {lightboxIdx !== null && GALLERY_SPACES[lightboxIdx] && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/95 p-4 backdrop-blur-md"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20"
            aria-label="Close Gallery"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((idx) => (idx - 1 + GALLERY_SPACES.length) % GALLERY_SPACES.length);
            }}
            className="absolute left-4 sm:left-8 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
            aria-label="Previous Image"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div
            className="max-w-5xl w-full text-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={GALLERY_SPACES[lightboxIdx].src}
              alt={GALLERY_SPACES[lightboxIdx].title}
              className="mx-auto max-h-[78vh] w-auto rounded-xl object-contain shadow-2xl"
            />
            <div className="text-xs uppercase tracking-[0.22em] text-[#e0c27d]">
              {GALLERY_SPACES[lightboxIdx].category}
            </div>
            <div className={`${LUXURY_SERIF} text-2xl text-white`}>
              {GALLERY_SPACES[lightboxIdx].title}
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((idx) => (idx + 1) % GALLERY_SPACES.length);
            }}
            className="absolute right-4 sm:right-8 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
            aria-label="Next Image"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}

      {/* Normal Enquiry Dialog */}
      <Dialog open={enquiryOpen} onOpenChange={setEnquiryOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Enquire Now</DialogTitle>
            <DialogDescription>
              Have a question about rooms, events, dining, or tariffs? Send us an enquiry and our team at {hotelName} will get back to you.
            </DialogDescription>
          </DialogHeader>
          {enquirySubmitted ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
              <div className="font-semibold text-lg">Enquiry Received</div>
              <p className="text-sm text-muted-foreground">
                Thank you! Our team will contact you soon on your phone number.
              </p>
            </div>
          ) : (
            <form onSubmit={handleEnquirySubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="enq-name">Full Name *</Label>
                <Input
                  id="enq-name"
                  required
                  placeholder="Enter your full name"
                  value={enquiryForm.name}
                  onChange={(e) => setEnquiryForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="enq-phone">Phone Number *</Label>
                  <Input
                    id="enq-phone"
                    required
                    placeholder="+91 98XXXXXXXX"
                    value={enquiryForm.phone}
                    onChange={(e) => setEnquiryForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="enq-type">Enquiry Type</Label>
                  <Input
                    id="enq-type"
                    placeholder="Room / Event / Dining"
                    value={enquiryForm.enquiryType}
                    onChange={(e) => setEnquiryForm((f) => ({ ...f, enquiryType: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="enq-notes">Message / Details</Label>
                <textarea
                  id="enq-notes"
                  rows={3}
                  placeholder="Write your enquiry or requirements..."
                  value={enquiryForm.notes}
                  onChange={(e) => setEnquiryForm((f) => ({ ...f, notes: e.target.value }))}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-[#c8a45d] dark:text-stone-950"
              >
                Send Enquiry
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
