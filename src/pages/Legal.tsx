import { PageShell } from '@/components/PageShell';
import { usePageSeo } from '@/lib/seo';

function LegalPage({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <PageShell title={title} description={description}>
      <div className="container-x max-w-3xl py-14">
        <h1 className="text-3xl font-bold text-ink-900 sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-ink-500">Last updated: December 2025</p>
        <div className="prose-article mt-10">{children}</div>
      </div>
    </PageShell>
  );
}

export function PrivacyPolicy() {
  usePageSeo('Privacy Policy', 'How Ellazconsult CAC Agents collects, uses, and protects your personal information.');
  return (
    <LegalPage title="Privacy Policy" description="How we collect, use, and protect your personal information.">
      <p>
        Ellazconsult CAC Agents ("we", "our") respects your privacy. This policy explains what
        information we collect when you use our website and services, and how we protect it.
      </p>

      <h2>Information We Collect</h2>
      <p>
        When you submit a registration application or create an account, we collect: your full
        name, email address, phone number, WhatsApp number, business details, and any documents
        you upload (such as means of identification).
      </p>

      <h2>How We Use Your Information</h2>
      <ul>
        <li>To prepare and submit your CAC registration application.</li>
        <li>To communicate with you about your application status.</li>
        <li>To process payments and issue receipts.</li>
        <li>To improve our website and educational content.</li>
      </ul>

      <h2>Document Security</h2>
      <p>
        Uploaded documents are stored in private, access-controlled storage. Only you and
        authorised members of our team can access them, and only for the purpose of your
        registration filing. We never share your documents with third parties except as required
        to complete your CAC filing.
      </p>

      <h2>Data Retention</h2>
      <p>
        We retain application records for as long as needed to provide our services and satisfy
        legal obligations. You may request deletion of your account and personal data by
        contacting us; records required for statutory compliance may be retained.
      </p>

      <h2>Cookies</h2>
      <p>
        We use essential cookies to keep you signed in and remember your preferences. We do not
        sell your data to advertisers.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy? Reach us through the contact details on our Contact page.
      </p>
    </LegalPage>
  );
}

export function Terms() {
  usePageSeo('Terms & Conditions', 'The terms governing use of Ellazconsult CAC Agents services.');
  return (
    <LegalPage title="Terms & Conditions" description="The terms governing our registration services.">
      <p>
        These terms govern your use of the Ellazconsult CAC Agents website and services. By using
        the site or engaging our services, you accept these terms.
      </p>

      <h2>Our Role</h2>
      <p>
        Ellazconsult CAC Agents is an independent, privately owned registration agency. We are not
        the Corporate Affairs Commission (CAC), and we are not affiliated with, endorsed by, or
        acting on behalf of CAC. We assist clients in preparing and filing applications with CAC.
      </p>

      <h2>Service Scope and Expectations</h2>
      <p>
        Application statuses shown on this platform (Submitted, Under Review, Processing,
        Approved, Completed) reflect <strong>our agency's internal processing progress only</strong>.
        They do not represent official CAC approval. Final approval of any registration rests
        solely with CAC.
      </p>

      <h2>Fees and Payment</h2>
      <p>
        Published prices are starting prices and cover our professional service fees. Government
        statutory fees are charged at the official rates prevailing at the time of filing and may
        change without notice. We confirm total costs before any payment is taken.
      </p>

      <h2>Client Responsibilities</h2>
      <ul>
        <li>Provide accurate, complete, and truthful information and documents.</li>
        <li>Respond promptly to requests for additional information or documents.</li>
        <li>Review draft applications carefully before submission to CAC.</li>
      </ul>
      <p>
        Delays or rejections caused by inaccurate information, mismatched documents, or failure to
        respond are outside our control and do not qualify for refunds of work already performed.
      </p>

      <h2>Limitation of Liability</h2>
      <p>
        Our liability for any claim arising from our services is limited to the professional fees
        you paid to us for the affected service. We are not liable for CAC decisions, processing
        delays, or changes in law, policy, or fees.
      </p>

      <h2>Educational Content</h2>
      <p>
        Articles and videos on this platform are for general education. CAC procedures, fees, and
        requirements change over time; always verify current details at www.cac.gov.ng before
        making decisions.
      </p>

      <h2>Governing Law</h2>
      <p>These terms are governed by the laws of the Federal Republic of Nigeria.</p>
    </LegalPage>
  );
}
