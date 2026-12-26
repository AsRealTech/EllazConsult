import { Link } from 'react-router-dom';
import {
  ArrowRight, ShieldCheck, BadgeCheck, MessageCircle, Star, Play,
  Zap, HandHeart, FileLock2, GraduationCap, BellRing, CheckCircle2,
} from 'lucide-react';
import { PageShell } from '@/components/PageShell';
import { SectionHeading, Spinner, EmptyState } from '@/components/ui';
import ServiceIcon from '@/components/ServiceIcon';
import { useServices, useVideos, useTestimonials, useFaqs } from '@/lib/hooks';
import { useSettings } from '@/lib/store';
import { WhatsAppGetstarted } from '@/components/WhatsAppGetstarted';
const officeImg = "/images/cac-severces.jpg"

function Hero() {
  const s = useSettings();
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-brand-50/40 to-white">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-gold-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl" />
      <div className="container-x relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-2 lg:py-24">
        <div className="animate-fade-up">
          <span className="badge bg-white text-brand-800 shadow-card">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-600" />
            Trusted CAC Registration Partner
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-tight text-ink-900 sm:text-5xl lg:text-[3.4rem]">
            {s.hero_headline}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-600">
            {s.hero_subheadline}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={WhatsAppGetstarted} className="btn-primary px-7 py-3.5 text-base">
              Get Started <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/services" className="btn-outline px-7 py-3.5 text-base">
              Explore Our Services
            </Link>
          </div>
          <div className="mt-10 grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { Icon: Zap, label: 'Fast Processing' },
              { Icon: BadgeCheck, label: 'Expert Assistance' },
              { Icon: HandHeart, label: 'Transparent Pricing' },
            ].map(({ Icon, label }) => (
              <div key={label} className="flex items-center gap-2.5 rounded-xl bg-white/80 px-3.5 py-3 shadow-card backdrop-blur">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-sm font-semibold text-ink-800">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative animate-fade-up lg:justify-self-end">
          <div className="relative overflow-hidden rounded-3xl shadow-lift">
            <img
              src={officeImg+'?auto=compress&cs=tinysrgb&w=1200'}
              alt="Nigerian business professionals reviewing registration documents"
              className="aspect-[4/3] w-full object-cover"
              loading="eager"
            />
          </div>
          <div className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-lift sm:-left-8">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink-900">Registration Approved</p>
              <p className="text-xs text-ink-500">Certificate delivered digitally</p>
            </div>
          </div>
          <div className="absolute -top-4 right-4 rounded-2xl bg-white px-4 py-3 shadow-lift">
            <p className="text-xs font-semibold text-ink-500">Applications guided</p>
            <p className="font-display text-xl font-bold text-brand-700">500+</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function ServicesPreview() {
  const { services, loading } = useServices();
  return (
    <section className="section-pad">
      <div className="container-x">
        <SectionHeading
          eyebrow="Our Services"
          title="Everything your business needs to be official"
          description="From name reservation to annual returns, we handle the paperwork while you build your business."
        />
        {loading ? (
          <Spinner label="Loading services…" />
        ) : services.length === 0 ? (
          <div className="mt-10">
            <EmptyState title="Services coming soon" description="Our service catalogue is being updated. Please check back shortly." />
          </div>
        ) : (
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 6).map((svc) => (
              <div key={svc.id} className="card group flex flex-col p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-700 group-hover:text-white">
                  <ServiceIcon name={svc.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-ink-900">{svc.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-600">{svc.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="font-display text-base font-bold text-brand-700">{svc.price_display}</span>
                </div>
                <div className="mt-5 flex gap-2">
                  <Link to={`/services/${svc.slug}`} className="btn-outline flex-1 !py-2.5 text-xs">Learn More</Link>
                  <Link to={`/apply?service=${svc.slug}`} className="btn-primary flex-1 !py-2.5 text-xs">Apply Now</Link>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-10 text-center">
          <Link to="/services" className="btn-outline px-7">
            View All Services <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { Icon: 'clipboard', title: 'Choose Your Service', text: 'Pick the registration or compliance service your business needs.' },
  { Icon: 'form', title: 'Complete Your Application', text: 'Fill our simple online form with your business details.' },
  { Icon: 'upload', title: 'Submit Required Information', text: 'Upload your documents securely through your dashboard.' },
  { Icon: 'track', title: 'Track Your Registration Progress', text: 'Follow every stage with your unique reference number.' },
];

function HowItWorks() {
  return (
    <section className="bg-ink-950 section-pad relative overflow-hidden">
      <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-brand-900/40 blur-3xl" />
      <div className="container-x relative">
        <div className="mx-auto max-w-2xl text-center">
          <span className="badge bg-brand-900 text-gold-400 mb-3">How It Works</span>
          <h2 className="text-3xl font-bold text-white sm:text-4xl">Four steps to an official business</h2>
          <p className="mt-3 text-base text-ink-400">Simple, guided, and transparent from start to finish.</p>
        </div>
        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <div key={step.title} className="relative">
              {i < STEPS.length - 1 && (
                <div className="absolute left-16 top-8 hidden h-px w-[calc(100%-2rem)] border-t-2 border-dashed border-ink-700 lg:block" />
              )}
              <div className="relative flex flex-col items-start">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-800 text-gold-400 shadow-lift">
                  <span className="font-display text-xl font-bold">{String(i + 1).padStart(2, '0')}</span>
                </span>
                <h3 className="mt-5 font-display text-lg font-bold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-400">{step.text}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link to="/apply" className="btn-gold px-7 py-3.5">Start Your Application <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </section>
  );
}

const REASONS = [
  { Icon: BadgeCheck, title: 'Professional CAC Registration Assistance', text: 'Experienced agents who prepare, file, and follow up your application correctly the first time.' },
  { Icon: HandHeart, title: 'Transparent Pricing', text: 'Clear published prices with a full breakdown before you pay. No hidden charges, ever.' },
  { Icon: MessageCircle, title: 'Dedicated Customer Support', text: 'Reach a real person on WhatsApp and email throughout your registration journey.' },
  { Icon: CheckCircle2, title: 'Simple Application Process', text: 'A short, guided form designed for non-technical users. No jargon, no confusion.' },
  { Icon: FileLock2, title: 'Secure Document Handling', text: 'Your identity documents and supporting files are stored privately and only used for your filing.' },
  { Icon: GraduationCap, title: 'Business Registration Education', text: 'A free Learning Hub and short video library that teach you how CAC really works.' },
  { Icon: BellRing, title: 'Reliable Application Updates', text: 'Track your status anytime with your reference number and get updates at every stage.' },
];

function WhyChooseUs() {
  return (
    <section className="section-pad bg-gradient-to-b from-white to-brand-50/60">
      <div className="container-x">
        <SectionHeading
          eyebrow="Why Choose Us"
          title="Built for Nigerian entrepreneurs"
          description="We combine professional filing expertise with the clarity and support modern businesses expect."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map(({ Icon, title, text }) => (
            <div key={title} className="card flex gap-4 p-6 transition-shadow hover:shadow-lift">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-base font-bold text-ink-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function VideosPreview() {
  const { videos, loading } = useVideos();
  return (
    <section className="section-pad">
      <div className="container-x">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            align="left"
            eyebrow="CAC in 60 Seconds"
            title="Learn CAC the quick way"
            description="Bite-sized videos that explain registration, compliance, and business tips in under a minute."
          />
          <Link to="/videos" className="btn-primary shrink-0">
            Watch All Videos <Play className="h-4 w-4" />
          </Link>
        </div>
        {loading ? (
          <Spinner label="Loading videos…" />
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {videos.slice(0, 4).map((v) => (
              <Link key={v.id} to="/videos" className="group relative overflow-hidden rounded-2xl shadow-card transition-shadow hover:shadow-lift">
                <div className="relative aspect-[9/16]">
                  <img src={v.thumbnail_url} alt={v.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/20 to-transparent" />
                  <span className="absolute left-3 top-3 badge bg-white/90 text-ink-800">{v.category}</span>
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-brand-800 shadow-lift transition-transform group-hover:scale-110">
                      <Play className="h-5 w-5 fill-brand-800" />
                    </span>
                    <h3 className="mt-3 line-clamp-2 font-display text-sm font-bold text-white">{v.title}</h3>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Testimonials() {
  const { testimonials, loading } = useTestimonials();
  return (
    <section className="bg-brand-50/60 section-pad">
      <div className="container-x">
        <SectionHeading
          eyebrow="Testimonials"
          title="What our clients say"
          description="Feedback from business owners we have guided through registration."
        />
        <p className="mt-3 text-center text-xs font-medium text-ink-500">
          The testimonials below are clearly labelled samples for demonstration until verified
          customer reviews are published.
        </p>
        {loading ? (
          <Spinner label="Loading testimonials…" />
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {testimonials.map((t) => (
              <div key={t.id} className="card flex flex-col p-6">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i < t.rating ? 'fill-gold-500 text-gold-500' : 'fill-ink-200 text-ink-200'}`}
                    />
                  ))}
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-600">"{t.testimonial}"</p>
                <div className="mt-5 flex items-center gap-3 border-t border-ink-100 pt-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-display text-sm font-bold text-brand-800">
                    {t.customer_name.replace('Sample: ', '').charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink-900">{t.customer_name}</p>
                    <p className="text-xs text-ink-500">{t.service_received}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function FaqPreview() {
  const { faqs, loading } = useFaqs();
  return (
    <section className="section-pad">
      <div className="container-x max-w-3xl">
        <SectionHeading
          eyebrow="FAQ"
          title="Questions? We have answers"
          description="The most common questions about CAC registration, answered plainly."
        />
        {loading ? (
          <Spinner label="Loading questions…" />
        ) : (
          <div className="mt-10 space-y-3">
            {faqs.slice(0, 5).map((f) => (
              <details key={f.id} className="card group overflow-hidden p-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-sm font-bold text-ink-900 [&::-webkit-details-marker]:hidden">
                  {f.question}
                  <span className="text-brand-600 transition-transform group-open:rotate-45">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                  </span>
                </summary>
                <p className="px-6 pb-5 text-sm leading-relaxed text-ink-600">{f.answer}</p>
              </details>
            ))}
          </div>
        )}
        <div className="mt-8 text-center">
          <Link to="/faq" className="btn-outline px-7">View All FAQs <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  const s = useSettings();
  const number = s.whatsapp_number.replace(/\D/g, '');
  return (
    <section className="section-pad bg-gradient-to-br from-brand-800 to-brand-950">
      <div className="container-x text-center">
        <h2 className="mx-auto max-w-2xl text-3xl font-bold text-white sm:text-4xl">
          Ready to make your business official?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-base text-brand-100">
          Start your application today, or chat with our team first. We are with you at every step.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/apply" className="btn-gold px-7 py-3.5">Get Started Now</Link>
          <a href={`https://wa.me/${number}`} target="_blank" rel="noopener noreferrer" className="btn-white px-7 py-3.5">
            <MessageCircle className="h-5 w-5 text-[#128C4B]" /> Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <PageShell
      title="Register Your Business in Nigeria. Build Your Future."
      description="Trusted CAC business registration, compliance, and business education. Register your business name, LTD, or NGO without unnecessary stress."
    >
      <Hero />
      <ServicesPreview />
      <HowItWorks />
      <WhyChooseUs />
      <VideosPreview />
      <Testimonials />
      <FaqPreview />
      <FinalCta />
    </PageShell>
  );
}
