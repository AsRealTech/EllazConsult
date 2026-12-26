import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, ShieldCheck, Tag } from 'lucide-react';
import { PageShell, PageHeader } from '@/components/PageShell';
import { SectionHeading, Spinner, EmptyState } from '@/components/ui';
import ServiceIcon from '@/components/ServiceIcon';
import { useServices } from '@/lib/hooks';
import { usePageSeo } from '@/lib/seo';
import { WhatsAppGetstarted } from '@/components/WhatsAppGetstarted';

const INCLUDED = [
  'Complete preparation and submission of your application',
  'Name availability check with expert guidance',
  'Direct follow-up on your application until approval',
  'Digital delivery of your certificate and documents',
  'Updates at every stage via WhatsApp and email',
];

export function ServiceDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { services, loading } = useServices();

  if (loading) {
    return (
      <PageShell title="Service" description="Loading service…">
        <div className="container-x section-pad"><Spinner label="Loading service…" /></div>
      </PageShell>
    );
  }

  const svc = services.find((s) => s.slug === slug);
  if (!svc) {
    return (
      <PageShell title="Service Not Found" description="The service you are looking for does not exist.">
        <div className="container-x section-pad">
          <EmptyState
            title="Service not found"
            description="This service may have been renamed or removed."
            action={<Link to="/services" className="btn-primary">View All Services</Link>}
          />
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={svc.name} description={svc.description}>
      <div className="container-x section-pad">
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <span className="badge bg-brand-100 text-brand-800">
              <Tag className="h-3.5 w-3.5" /> {svc.category}
            </span>
            <h1 className="mt-4 text-3xl font-bold text-ink-900 sm:text-4xl">{svc.name}</h1>
            <p className="mt-4 text-lg leading-relaxed text-ink-600">{svc.description}</p>

            <div className="mt-8 flex items-center gap-3 rounded-2xl border border-gold-200 bg-gold-50 p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500 text-ink-900">
                <ServiceIcon name={svc.icon} className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gold-800">Starting price</p>
                <p className="font-display text-xl font-bold text-ink-900">{svc.price_display}</p>
              </div>
            </div>

            <h2 className="mt-10 font-display text-xl font-bold text-ink-900">What is included</h2>
            <ul className="mt-4 space-y-3">
              {INCLUDED.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-ink-700">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-2xl border border-ink-100 bg-ink-50 p-5 text-xs leading-relaxed text-ink-500">
              Note: We are an independent registration agency, not the Corporate Affairs Commission.
              Government statutory fees are included in your quote where applicable. CAC procedures,
              fees, and requirements may change; verify current information at www.cac.gov.ng.
            </div>
          </div>

          <aside className="h-fit lg:sticky lg:top-24">
            <div className="card p-6">
              <h2 className="font-display text-lg font-bold text-ink-900">Ready to apply?</h2>
              <p className="mt-2 text-sm text-ink-600">
                Start your {svc.name.toLowerCase()} application now. It takes about 5 minutes.
              </p>
              <Link to={`${WhatsAppGetstarted} and ${svc.slug}`} className="btn-primary mt-5 w-full py-3.5">
                Apply Now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/contact" className="btn-outline mt-3 w-full py-3.5">Ask a Question First</Link>
              <div className="mt-6 space-y-3 border-t border-ink-100 pt-5">
                {[
                  { Icon: Clock, text: 'Typical processing: a few working days' },
                  { Icon: ShieldCheck, text: 'Secure document handling' },
                  { Icon: CheckCircle2, text: 'Status updates at every stage' },
                ].map(({ Icon, text }) => (
                  <div key={text} className="flex items-center gap-2.5 text-xs font-medium text-ink-600">
                    <Icon className="h-4 w-4 text-brand-600" /> {text}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-16 border-t border-ink-100 pt-10">
          <SectionHeading align="left" title="Other services you may need" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.filter((s) => s.slug !== svc.slug).slice(0, 6).map((other) => (
              <Link key={other.id} to={`/services/${other.slug}`} className="card group flex items-start gap-3.5 p-5 transition-shadow hover:shadow-lift">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <ServiceIcon name={other.icon} className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink-900 group-hover:text-brand-700">{other.name}</p>
                  <p className="mt-0.5 text-xs font-semibold text-brand-700">{other.price_display}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}

export default function ServiceList() {
  const { services, loading } = useServices();
  usePageSeo(
    'Our Services',
    'CAC business registration and compliance services: business name, LTD, incorporated trustees, annual returns, post-incorporation and more.'
  );

  const categories = Array.from(new Set(services.map((s) => s.category)));

  return (
    <PageShell
      title="Our Services"
      description="Full CAC registration and business compliance services with transparent Naira pricing."
    >
      <PageHeader
        eyebrow="Our Services"
        title="Registration & compliance, handled end to end"
        description="Pick a service to see what is included and start your application."
      />
      <div className="container-x section-pad">
        {loading ? (
          <Spinner label="Loading services…" />
        ) : services.length === 0 ? (
          <EmptyState title="No services yet" description="Our service catalogue is being updated." />
        ) : (
          categories.map((cat) => (
            <div key={cat} className="mb-14">
              <h2 className="font-display text-xl font-bold text-ink-900">{cat}</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {services.filter((s) => s.category === cat).map((svc) => (
                  <div key={svc.id} className="card group flex flex-col p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-700 group-hover:text-white">
                      <ServiceIcon name={svc.icon} className="h-6 w-6" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-ink-900">{svc.name}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-600">{svc.description}</p>
                    <p className="mt-4 font-display text-base font-bold text-brand-700">{svc.price_display}</p>
                    <div className="mt-5 flex gap-2">
                      <Link to={`/services/${svc.slug}`} className="btn-outline flex-1 !py-2.5 text-xs">Learn More</Link>
                      <Link to={`${WhatsAppGetstarted} and ${svc.slug}`} className="btn-primary flex-1 !py-2.5 text-xs">Apply Now</Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </PageShell>
  );
}
