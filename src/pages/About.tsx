import { Link } from 'react-router-dom';
import { Target, Eye, HandHeart, ShieldCheck, GraduationCap, ArrowRight } from 'lucide-react';
import { PageShell, PageHeader } from '@/components/PageShell';
import { SectionHeading } from '@/components/ui';
import { usePageSeo } from '@/lib/seo';
import { WhatsAppGetstarted } from '@/components/WhatsAppGetstarted';

const VALUES = [
  { Icon: ShieldCheck, title: 'Integrity First', text: 'We tell you the truth about timelines, costs, and what CAC requires — even when it is not what you hoped to hear.' },
  { Icon: HandHeart, title: 'Client Partnership', text: 'Your registration is our project. We follow up, update you, and stay reachable on WhatsApp.' },
  { Icon: GraduationCap, title: 'Education Empowers', text: 'We publish free guides and videos because informed business owners make better decisions.' },
];

export default function About() {
  usePageSeo(
    'About Us',
    'Learn about Ellazconsult CAC Agents — our mission, story, and how we help Nigerians register and grow their businesses.'
  );
  return (
    <PageShell
      title="About Us"
      description="Ellazconsult CAC Agents helps Nigerians register their businesses and stay compliant with the Corporate Affairs Commission."
    >
      <PageHeader
        eyebrow="About Us"
        title="We make business official, without the stress"
        description="A Nigerian registration agency built on clarity, speed, and genuine support."
      />

      <div className="container-x max-w-5xl py-12">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink-900">Our Story</h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-ink-600">
              <p>
                Ellazconsult CAC Agents began with a simple observation: registering a business in
                Nigeria should not be confusing, slow, or full of surprises. Too many entrepreneurs
                gave up halfway through the process — stuck on rejected names, unclear fees, or an
                agent who disappeared after collecting payment.
              </p>
              <p>
                We built a different kind of agency. One with published prices, plain-language
                education, a guided application process, and updates you can actually track. We
                handle the paperwork; you keep building your business.
              </p>
              <p>
                Today we support registrations across all 36 states and the FCT — from solo
                founders registering a Business Name to teams incorporating Limited Liability
                Companies and NGOs incorporating trustees.
              </p>
            </div>
          </div>
          <img
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScJXMw1isfO10z8_ImkNMG0diJFzjWRJTBgkEvoGxwEkaTUiWBqPvXjzZy&s=10?auto=compress&cs=tinysrgb&w=1000"
            alt="Team collaborating on business registration"
            className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lift"
            loading="lazy"
          />
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2">
          <div className="card p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
              <Target className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold text-ink-900">Our Mission</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              To make formal business registration accessible, affordable, and stress-free for
              every Nigerian entrepreneur — at home and in the diaspora.
            </p>
          </div>
          <div className="card p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
              <Eye className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold text-ink-900">Our Vision</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              A Nigeria where every business is formally registered, compliant, and positioned to
              grow, access finance, and create jobs.
            </p>
          </div>
        </div>

        <div className="mt-16">
          <SectionHeading
            eyebrow="Our Values"
            title="What we stand for"
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {VALUES.map(({ Icon, title, text }) => (
              <div key={title} className="card p-6 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-ink-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 rounded-3xl bg-brand-800 p-10 text-center">
          <h2 className="font-display text-2xl font-bold text-white">Let's make it official</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-brand-100">
            Join hundreds of Nigerian entrepreneurs who registered with confidence.
          </p>
          <Link to={WhatsAppGetstarted} className="btn-gold mt-6 px-7 py-3.5">
            Start Your Application <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
