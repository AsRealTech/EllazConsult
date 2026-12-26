import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { supabase } from './supabase';
import { getUserRole, isAdminUser } from './supabase';
import type { Article, SiteSettings, Video } from './types';

const DEFAULT_SETTINGS: SiteSettings = {
  site_name: 'Ellazconsult CAC Agents',
  hero_headline: 'Register Your Business in Nigeria. Build Your Future.',
  hero_subheadline:
    'Your trusted partner for CAC business registration, compliance, and business education. Get your business officially registered without unnecessary stress.',
  whatsapp_number: '2349065480499',
  contact_email: 'Ellazconsult@gmail.com',
  contact_phone: '+234 906 548 0499',
  office_address: '15 Adeola Odeku Street, Victoria Island, Lagos, Nigeria',
  facebook_url: 'https://facebook.com/Ellazconsult',
  instagram_url: 'https://instagram.com/Ellazconsult',
  twitter_url: 'https://x.com/Ellazconsult',
  linkedin_url: 'https://linkedin.com/company/Ellazconsult',
  youtube_url: 'https://youtube.com/@ellazconsult',
  tiktok_url: 'https://tiktok.com/@ellaz_consult',
};


const SettingsContext = createContext<SiteSettings>(DEFAULT_SETTINGS);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await supabase.from('site_settings').select('key, value');
        if (!active || !data) return;
        const map: SiteSettings = { ...DEFAULT_SETTINGS };
        for (const row of data) map[row.key] = row.value;
        setSettings(map);
      } catch {
        // settings unavailable; defaults apply
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}

// ============ AUTH ============

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isAdmin: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  isAdmin: false,
  refresh: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    try {
      const { data } = await supabase.auth.getSession();
      const sessionUser = data.session?.user;
      if (!sessionUser) {
        setUser(null);
        return;
      }
      const meta = sessionUser.user_metadata as Record<string, unknown> | null;
      setUser({
        id: sessionUser.id,
        email: sessionUser.email ?? '',
        fullName:
          typeof meta?.full_name === 'string' ? (meta.full_name as string) : '',
        role: await getUserRole(),
      });
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUser();
    const { data } = supabase.auth.onAuthStateChange(() => {
      void (async () => {
        await loadUser();
      })();
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: isAdminUser(user?.role),
        refresh: loadUser,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}





// id: string;
// title: string;
// slug: string;
// description: string;
// category: string;
// video_url: string;
// embed_url: string;
// embed_type: 'url' | 'tiktok' | 'youtube';
// thumbnail_url: string;
// creator_name: string;
// is_published: boolean;
// view_count: number;
// like_count: number;
// created_at: string;
export const DEFAULT_VIDEO : Video[] = [
{
id: 'default-video',
title: 'Who needs CAC registration in Nigeria ✅',
slug: 'who-needs-cac-registration-in-nigeria',
description:
  'Discover who needs CAC registration in Nigeria and why registering your business with the Corporate Affairs Commission is important. Whether you are an entrepreneur, small business owner, freelancer, startup founder, or business operator, understanding CAC registration can help you establish a credible business identity and access more opportunities. Let Ellazconsult guide you through the business registration process in Nigeria.',
category: 'Business Registration',
video_url: 'https://youtube.com/shorts/myDI-1o5vYk?si=W6ySTMnxKDN7syS3',
embed_url: 'https://youtube.com/shorts/myDI-1o5vYk?si=W6ySTMnxKDN7syS3',
embed_type: 'youtube',
thumbnail_url: 'https://img.youtube.com/vi/myDI-1o5vYk/hqdefault.jpg',
creator_name: 'Ellazconsult Team',
is_published: true,
like_count: 60,
view_count: 300,
created_at: new Date().toISOString()
},
{
id: 'default-video-2',
title: 'How to Register Your Business with Ellazconsult',
slug: 'how-to-register-your-business-with-ellazconsult',
description:
  'Learn the step-by-step process of registering your business with Ellazconsult CAC Agents. We make business registration simple and stress-free.',
category: 'Tutorial',
video_url: 'https://youtube.com/shorts/cbdcKPefUDk?si=IwiimfPNp6m_7qzt',
embed_url: 'https://youtube.com/shorts/cbdcKPefUDk?si=IwiimfPNp6m_7qzt',
embed_type: 'youtube',
thumbnail_url: 'https://img.youtube.com/vi/cbdcKPefUDk/hqdefault.jpg',
creator_name: 'Ellazconsult Team',
is_published: true,
like_count: 70,
view_count: 40,
created_at: new Date().toISOString()
},
{
id: 'default-video-3',
title: 'Benefits of Working with Ellazconsult CAC Agents',
slug: 'benefits-of-working-with-ellazconsult-cac-agents',
description:
  'Discover the advantages of choosing Ellazconsult CAC Agents for your business registration needs. We provide comprehensive support and guidance every step of the way.',
category: 'Information',
video_url: 'https://youtube.com/shorts/5PB67cxMWY4?si=vUFJDW5BLwZYzx6b',
embed_url: 'https://youtube.com/shorts/5PB67cxMWY4?si=vUFJDW5BLwZYzx6b',
embed_type: 'youtube',
thumbnail_url: 'https://img.youtube.com/vi/5PB67cxMWY4/hqdefault.jpg',
creator_name: 'Ellazconsult Team',
is_published: true,
like_count: 350,
view_count: 330,
created_at: new Date().toISOString()
},
{
id: 'default-video-4',
title: 'Ellazconsult CAC Agents: Your Partner in Business Success',
slug: 'ellazconsult-cac-agents-your-partner-in-business-success',
description:
  'At Ellazconsult CAC Agents, we are committed to helping entrepreneurs and business owners achieve success. Learn how our services can benefit your business.',
category: 'Information',
video_url: 'https://youtube.com/shorts/lRWAOUw6NRA?si=Em6GClCn2JEuIUAk',
embed_url: 'https://youtube.com/shorts/lRWAOUw6NRA?si=Em6GClCn2JEuIUAk',
embed_type: 'youtube',
thumbnail_url: 'https://img.youtube.com/vi/lRWAOUw6NRA/hqdefault.jpg',
creator_name: 'Ellazconsult Team',
is_published: true,
like_count: 400,
view_count: 570,
created_at: new Date().toISOString()
},
{
id: 'default-video-5',
title: 'Ellazconsult CAC Agents: Simplifying Business Registration',
slug: 'ellazconsult-cac-agents-simplifying-business-registration',
description:
  'We simplify the business registration process for entrepreneurs and business owners. Learn how Ellazconsult CAC Agents can help you get your business registered quickly and efficiently.',
category: 'Tutorial',
video_url: 'https://youtube.com/shorts/7kUvBU2fc3w?si=jL2PlDw7yY6rzSmK',
embed_url: 'https://youtube.com/shorts/7kUvBU2fc3w?si=jL2PlDw7yY6rzSmK',
embed_type: 'youtube',
thumbnail_url: 'https://img.youtube.com/vi/7kUvBU2fc3w/hqdefault.jpg',
creator_name: 'Ellazconsult Team',
is_published: true,
like_count: 90,
view_count: 40,
created_at: new Date().toISOString()
},
{
id: 'default-video-6',
title: 'CAC Business Name Registration in Nigeria',
slug: 'cac-business-name-registration-in-nigeria',
description:
  'Understand how to register your business name with the Corporate Affairs Commission (CAC) in Nigeria. Learn the requirements, process, and important things to know before applying.',
category: 'Tutorial',
video_url: 'https://youtube.com/shorts/4KzVYQM_X9A?si=vHUNaDzEoubsxJqF',
embed_url: 'https://youtube.com/shorts/4KzVYQM_X9A?si=vHUNaDzEoubsxJqF',
embed_type: 'youtube',
thumbnail_url: 'https://img.youtube.com/vi/4KzVYQM_X9A/hqdefault.jpg',
creator_name: 'Ellazconsult Team',
is_published: true,
like_count: 220,
view_count: 80,
created_at: new Date().toISOString()
},
{
id: 'default-video-7',
title: 'How to Register a Limited Liability Company in Nigeria',
slug: 'register-limited-liability-company-nigeria',
description:
  'Learn the basic requirements and process for incorporating a limited liability company through CAC. Understand the documents and information needed to get started.',
category: 'Tutorial',
video_url: 'https://youtu.be/YUA4FS-woQY?si=cmkDgMoChi9pfpML',
embed_url: 'https://youtu.be/YUA4FS-woQY?si=cmkDgMoChi9pfpML',
embed_type: 'youtube',
thumbnail_url: 'https://img.youtube.com/vi/YUA4FS-woQY/hqdefault.jpg',
creator_name: 'Ellazconsult Team',
is_published: true,
like_count: 90,
view_count: 67,
created_at: new Date().toISOString()
},
{
id: 'default-video-8',
title: 'Documents Required for CAC Business Registration',
slug: 'documents-required-for-cac-business-registration',
description:
  'Discover the essential information and documents needed for CAC registration in Nigeria. Prepare correctly and avoid unnecessary delays during your application.',
category: 'Information',
video_url: 'https://vm.tiktok.com/ZSGfQVeHW/',
embed_url: 'https://vm.tiktok.com/ZSGfQVeHW/',
embed_type: 'tiktok',
thumbnail_url: 'https://www.tiktok.com/@ellaz_consult/photo/7656850281229044999?_r=1&_t=ZS-9CFeo64WIW0',
creator_name: 'Ellazconsult Team',
is_published: true,
like_count: 560,
view_count: 330,
created_at: new Date().toISOString()
},

// {
// id: 'default-video-9',
// title: 'How to Check CAC Business Name Availability',
// slug: 'how-to-check-cac-business-name-availability',
// description:
//   'Learn why business name availability matters and how to choose a suitable name before submitting your CAC registration application.',
// category: 'Tutorial',
// video_url: 'https://vm.tiktok.com/ZSGfQbxV8/ ',
// embed_url: 'https://vm.tiktok.com/ZSGfQbxV8/ ',
// embed_type: 'tiktok',
// thumbnail_url: 'https://www.tiktok.com/@ellaz_consult/photo/7656850281229044999?_r=1&_t=ZS-9CFeo64WIW0',
// creator_name: 'Ellazconsult Team',
// is_published: true,
// like_count: 67,
// view_count: 40,
// created_at: new Date().toISOString()
// },
// {
// id: 'default-video-10',
// title: 'Understanding Your CAC Certificate',
// slug: 'understanding-your-cac-certificate',
// description:
//   'Learn how to understand your CAC registration certificate, identify important business details, and keep your registration documents safe.',
// category: 'Information',
// video_url: 'https://vm.tiktok.com/ZSGfQbxV8/ ',
// embed_url: 'https://vm.tiktok.com/ZSGfQbxV8/ ',
// embed_type: 'tiktok',
// thumbnail_url: 'https://www.tiktok.com/@ellaz_consult/photo/7656850281229044999?_r=1&_t=ZS-9CFeo64WIW0',
// creator_name: 'Ellazconsult Team',
// is_published: true,
// like_count: 690,
// view_count: 570,
// created_at: new Date().toISOString()
// },
// {
// id: 'default-video-11',
// title: 'How to Download Your CAC Certificate',
// slug: 'how-to-download-your-cac-certificate',
// description:
//   'Understand how to access and download your CAC registration documents after successful registration.',
// category: 'Tutorial',
// video_url: 'https://vm.tiktok.com/ZSGfQqXM6/',
// embed_url: 'https://vm.tiktok.com/ZSGfQqXM6/',
// embed_type: 'tiktok',
// thumbnail_url: 'https://www.tiktok.com/@ellaz_consult/photo/7656850281229044999?_r=1&_t=ZS-9CFeo64WIW0',
// creator_name: 'Ellazconsult Team',
// is_published: true,
// like_count: 440,
// view_count: 600,
// created_at: new Date().toISOString()
// },
// {
// id: 'default-video-12',
// title: 'CAC Annual Returns: Everything Business Owners Should Know',
// slug: 'cac-annual-returns-everything-business-owners-should-know',
// description:
//   'Learn what CAC annual returns mean, why they matter, and how registered businesses can maintain their compliance obligations.',
// category: 'Compliance',
// video_url: 'https://youtube.com/shorts/tuvm2z_PhGI?si=wUxtpFvOwwh4kn2m',
// embed_url: 'https://youtube.com/shorts/tuvm2z_PhGI?si=wUxtpFvOwwh4kn2m',
// embed_type: 'youtube',
// thumbnail_url: 'https://img.youtube.com/vi/7kUvBU2fc3w/hqdefault.jpg',
// creator_name: 'Ellazconsult Team',
// is_published: true,
// like_count: 460,
// view_count: 790,
// created_at: new Date().toISOString()
// },
// {
// id: 'default-video-13',
// title: 'How to Update Your Business Information with CAC',
// slug: 'how-to-update-business-information-with-cac',
// description:
//   'Discover how to make changes to registered business information, including relevant details that may need updating with CAC.',
// category: 'Tutorial',
// video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
// embed_url: '',
// embed_type: 'url',
// thumbnail_url: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=720',
// creator_name: 'Ellazconsult Team',
// is_published: true,
// like_count: 0,
// view_count: 0,
// created_at: new Date().toISOString()
// },
// {
// id: 'default-video-14',
// title: 'Business Name vs Limited Liability Company',
// slug: 'business-name-vs-limited-liability-company',
// description:
//   'Understand the differences between registering a business name and incorporating a limited liability company. Discover which structure may suit your business goals.',
// category: 'Business Education',
// video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
// embed_url: '',
// embed_type: 'url',
// thumbnail_url: 'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=720',
// creator_name: 'Ellazconsult Team',
// is_published: true,
// like_count: 0,
// view_count: 0,
// created_at: new Date().toISOString()
// },
// {
// id: 'default-video-15',
// title: 'Why Every Entrepreneur Needs CAC Registration',
// slug: 'why-every-entrepreneur-needs-cac-registration',
// description:
//   'Explore the benefits of formal business registration, including business identity, credibility, and opportunities for growth.',
// category: 'Business Education',
// video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
// embed_url: '',
// embed_type: 'url',
// thumbnail_url: 'https://images.pexels.com/photos/7357/starting-startup-photos-933102.jpeg?auto=compress&cs=tinysrgb&w=720',
// creator_name: 'Ellazconsult Team',
// is_published: true,
// like_count: 0,
// view_count: 0,
// created_at: new Date().toISOString()
// },
// {
// id: 'default-video-16',
// title: 'Common CAC Registration Mistakes to Avoid',
// slug: 'common-cac-registration-mistakes-to-avoid',
// description:
//   'Avoid common mistakes when registering your business with CAC. Learn about incorrect information, unsuitable business names, and incomplete applications.',
// category: 'Tips',
// video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
// embed_url: '',
// embed_type: 'url',
// thumbnail_url: 'https://images.pexels.com/photos/5669602/pexels-photo-5669602.jpeg?auto=compress&cs=tinysrgb&w=720',
// creator_name: 'Ellazconsult Team',
// is_published: true,
// like_count: 0,
// view_count: 0,
// created_at: new Date().toISOString()
// },
// {
// id: 'default-video-17',
// title: 'How to Get Your Tax Identification Number',
// slug: 'how-to-get-your-tax-identification-number',
// description:
//   'An introduction to taxpayer identification in Nigeria and the importance of understanding your business tax obligations after registration.',
// category: 'Business Education',
// video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
// embed_url: '',
// embed_type: 'url',
// thumbnail_url: 'https://images.pexels.com/photos/590016/pexels-photo-590016.jpeg?auto=compress&cs=tinysrgb&w=720',
// creator_name: 'Ellazconsult Team',
// is_published: true,
// like_count: 0,
// view_count: 0,
// created_at: new Date().toISOString()
// },
// {
// id: 'default-video-18',
// title: 'How to Register an NGO with CAC in Nigeria',
// slug: 'how-to-register-an-ngo-with-cac-in-nigeria',
// description:
//   'Learn about the registration process for incorporated trustees, the basic requirements, and important considerations for establishing an NGO in Nigeria.',
// category: 'Tutorial',
// video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerOptimism.mp4',
// embed_url: '',
// embed_type: 'url',
// thumbnail_url: 'https://images.pexels.com/photos/7688336/pexels-photo-7688336.jpeg?auto=compress&cs=tinysrgb&w=720',
// creator_name: 'Ellazconsult Team',
// is_published: true,
// like_count: 0,
// view_count: 0,
// created_at: new Date().toISOString()
// },
// {
// id: 'default-video-19',
// title: 'How to Verify a Registered Business on CAC',
// slug: 'how-to-verify-a-registered-business-on-cac',
// description:
//   'Learn why business verification is important and how to confirm registration details using official CAC resources.',
// category: 'Tutorial',
// video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
// embed_url: '',
// embed_type: 'url',
// thumbnail_url: 'https://images.pexels.com/photos/48148/document-agreement-documents-sign-48148.jpeg?auto=compress&cs=tinysrgb&w=720',
// creator_name: 'Ellazconsult Team',
// is_published: true,
// like_count: 0,
// view_count: 0,
// created_at: new Date().toISOString()
// },
// {
// id: 'default-video-20',
// title: 'Why Choose Ellazconsult for Your CAC Services?',
// slug: 'why-choose-ellazconsult-for-your-cac-services',
// description:
//   'Discover how Ellazconsult supports entrepreneurs, startups, and established businesses with registration assistance, compliance guidance, and business support services.',
// category: 'Company Profile',
// video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
// embed_url: '',
// embed_type: 'url',
// thumbnail_url: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=720',
// creator_name: 'Ellazconsult Team',
// is_published: true,
// like_count: 0,
// view_count: 0,
// created_at: new Date().toISOString()
// }


]

  // id: string;
  // title: string;
  // slug: string;
  // excerpt: string;
  // content: string;
  // category: string;
  // cover_image_url: string;
  // reading_time: number;
  // published: boolean;
  // published_at: string;
  // created_at: string;
  // updated_at: string;
export const DEFAULT_ARTICLES: Article[] = [
  {
    id: 'default-article1',
    title: 'Welcome to Ellazconsult CAC Agents',
    slug: 'welcome-to-ellazconsult-cac-agents',
    excerpt:
      'Your trusted partner for CAC business registration, compliance, and business education. Get your business officially registered without unnecessary stress.',
    content:
      'Ellazconsult CAC Agents is dedicated to helping entrepreneurs and business owners navigate the complexities of business registration in Nigeria. Our team provides professional assistance with transparent pricing and real support throughout the registration process.',
    category: 'Introduction',
    cover_image_url: '/images/default-article-cover.jpg',
    reading_time: 3,
    published: true,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  
{
  id: 'default-article2',
  title: 'Welcome to Ellazconsult CAC Agents – Your Trusted Partner for Business Registration in Nigeria',
  slug: 'welcome-to-ellazconsult-cac-agents',
  excerpt:
    'Welcome to Ellazconsult CAC Agents, your trusted partner for business registration, CAC documentation, compliance support, and business education in Nigeria. We help entrepreneurs, startups, SMEs, and established business owners formalize their businesses with professional guidance, transparent pricing, and reliable support from start to finish.',

  content: `
# Welcome to Ellazconsult CAC Agents

Starting and managing a business is an exciting journey, but navigating the legal and administrative requirements of business registration can sometimes feel overwhelming. At Ellazconsult CAC Agents, we understand these challenges, and we are committed to making the process easier, faster, and more convenient for entrepreneurs and business owners across Nigeria.

Our mission is simple: to help individuals and businesses establish a strong legal foundation through proper registration, documentation, compliance guidance, and practical business education.

Whether you are starting a small business, launching a startup, building a personal brand, or expanding an existing company, Ellazconsult CAC Agents is here to guide you every step of the way.

## Who We Are

Ellazconsult CAC Agents is a professional business registration and support service dedicated to helping Nigerians navigate the Corporate Affairs Commission (CAC) registration process.

We work with aspiring entrepreneurs, small business owners, freelancers, consultants, online vendors, startups, and established organizations that want to formalize their business operations.

We believe every serious business deserves the opportunity to operate with proper documentation, credibility, and confidence.

Our approach combines professional assistance, clear communication, transparent pricing, and customer-focused service to ensure that our clients understand the registration process and the requirements involved.

## Our Services

At Ellazconsult CAC Agents, we offer a range of business registration and support services designed to meet different business needs.

### 1. Business Name Registration

Are you planning to start a business or take your existing business to the next level?

We assist individuals and entrepreneurs with business name availability checks, name reservation, preparation of registration information, submission support, and guidance through the CAC registration process.

A registered business name can help establish your business identity and provide official documentation for your operations.

### 2. Limited Liability Company Registration

For entrepreneurs looking to establish a more structured business, we provide assistance with private limited liability company registration.

We guide clients through the information and documentation required for incorporation, helping them understand the process and applicable requirements.

### 3. CAC Certificate and Documentation Support

Proper business documentation is important for building trust and conducting business professionally.

We assist clients with understanding their CAC registration documents and obtaining relevant registration records through the appropriate procedures.

### 4. Post-Incorporation Services

Registering your business is only the beginning. Maintaining accurate and updated business records is equally important.

We provide guidance and assistance with applicable post-incorporation services, including:

- Changes to business information.
- Updates to directors and shareholders.
- Changes of registered address.
- Business name amendments.
- Annual returns filing.
- Other applicable CAC record updates.

### 5. Business Compliance and Advisory

Many business owners are unaware of their regulatory responsibilities after registration.

We help clients understand relevant compliance requirements, important filing obligations, and the importance of keeping their business information current.

Our goal is to help you avoid unnecessary mistakes and build a business that is properly documented.

## Why Register Your Business in Nigeria?

Business registration is an important step toward building a credible and sustainable business.

Here are some reasons why formalizing your business matters:

**1. Business Credibility:** A registered business can improve your professional image and help customers, suppliers, and potential partners take your business more seriously.

**2. Access to Business Opportunities:** Certain contracts, partnerships, funding opportunities, and corporate transactions may require proof of business registration.

**3. Business Banking:** CAC documentation may be required when opening a business bank account, depending on the financial institution's requirements.

**4. Legal Business Identity:** Registration gives your business an official identity under the applicable Nigerian legal framework.

**5. Business Growth:** Proper documentation creates a stronger foundation for expanding your operations, building partnerships, and attracting investment.

**6. Professional Recognition:** Having registered business documents can help distinguish your business from informal operations.

## Our Registration Process

At Ellazconsult CAC Agents, we aim to make business registration straightforward and convenient.

Here is how our process works:

### Step 1: Contact Us

Reach out to our team and tell us about the business you want to register.

### Step 2: Choose Your Registration Type

We help you understand the available registration options and identify the appropriate structure for your business goals.

### Step 3: Provide the Required Information

Submit the necessary personal and business details, together with any applicable supporting documents.

### Step 4: Name Availability and Verification

We guide you through the name reservation and availability process, subject to CAC approval.

### Step 5: Registration Processing

After the required information has been reviewed and payment confirmed, we assist with processing and submission through the appropriate CAC channels.

### Step 6: Documentation and Delivery

Once the registration is approved, we guide you on accessing your relevant CAC registration documents.

## Why Choose Ellazconsult CAC Agents?

We understand that choosing someone to handle your business registration requires trust.

That is why we are committed to providing a professional and customer-focused experience.

Here is what you can expect from us:

- **Professional Guidance:** We explain the process and help you understand what is required.
- **Transparent Pricing:** We aim to communicate our service charges and applicable government fees clearly.
- **Reliable Support:** Our team provides assistance throughout the registration process.
- **Convenience:** We help reduce the stress associated with navigating registration procedures independently.
- **Customer Satisfaction:** We prioritize clear communication and responsive customer service.
- **Business Education:** We share useful information to help entrepreneurs make informed decisions.

## Who Can Benefit from Our Services?

Our services are suitable for:

- Entrepreneurs starting a new business.
- Small and medium-sized business owners.
- Online vendors and e-commerce entrepreneurs.
- Freelancers and independent professionals.
- Consultants and service providers.
- Startup founders.
- Existing business owners who need CAC updates.
- Individuals interested in formalizing their business activities.

Regardless of the size of your business, having the right documentation is an important step toward building a more organized and credible operation.

## Important Things to Know Before Registering

Before beginning your registration, it is important to consider a few things:

- Choose a business name that reflects your business identity.
- Ensure that the information you provide is accurate.
- Understand the difference between a business name and a limited liability company.
- Keep copies of your registration documents.
- Understand the compliance obligations that apply to your chosen business structure.
- Be cautious about sharing sensitive personal information with unauthorized individuals.

We encourage all clients to provide accurate information to avoid unnecessary delays or complications during the registration process.

## Our Commitment to Entrepreneurs

At Ellazconsult CAC Agents, we believe that access to professional business registration support should not be unnecessarily complicated.

We are passionate about helping Nigerians turn business ideas into properly documented business ventures.

Beyond registration, we want to empower entrepreneurs with the knowledge and guidance they need to make better business decisions.

We are committed to building lasting relationships with our clients through honesty, professionalism, accountability, and quality service.

## Start Your Business Registration Today!

Your business deserves a strong foundation.

Whether you need a new business name registration, company incorporation, annual returns filing, CAC updates, or professional guidance on business documentation, Ellazconsult CAC Agents is ready to assist you.

Don't let registration procedures discourage you from pursuing your business dreams.

Take the next step toward building a recognized and properly documented business in Nigeria.

**Ellazconsult CAC Agents – Making Business Registration Easier, One Entrepreneur at a Time.**

Contact us today to get started and let us help you take your business to the next level.
`,

  category: 'Introduction',
  cover_image_url: '/images/default-article-cover.jpg',
  reading_time: 8,
  published: true,
  published_at: new Date().toISOString(),
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
},

{
  id: 'default-article3',
  title: 'Ellazconsult CAC Agents: Your Trusted Partner for Business Registration in Nigeria',
  slug: 'ellazconsult-cac-agents-your-trusted-partner-for-business-registration-in-nigeria',
  excerpt:
    'Ellazconsult CAC Agents is your trusted partner for business registration and corporate affairs services in Nigeria. We help entrepreneurs, startups, SMEs, and established businesses navigate the Corporate Affairs Commission (CAC) registration process with professional guidance, transparent pricing, and reliable support. From business name registration to company incorporation, document processing, and post-registration services, we make establishing your business easier, faster, and stress-free.',
  content: `
# Ellazconsult CAC Agents: Your Trusted Partner for Business Registration in Nigeria

Starting a business is an exciting journey, but turning your business idea into a legally recognized entity requires proper planning and documentation. One of the most important steps in establishing a business in Nigeria is registering it with the Corporate Affairs Commission (CAC).

At Ellazconsult CAC Agents, we understand that starting and managing a business can be challenging, especially when dealing with government procedures, documentation, and regulatory requirements. That is why we are committed to providing reliable, affordable, and professional CAC registration services to entrepreneurs, business owners, startups, and organizations across Nigeria.

Our goal is simple: to make business registration straightforward, accessible, and stress-free while helping you establish a strong legal foundation for your business.

## What Is the Corporate Affairs Commission (CAC)?

The Corporate Affairs Commission (CAC) is the government agency responsible for regulating and administering the registration of businesses and companies in Nigeria.

The commission oversees the registration of different business structures, including business names, limited liability companies, incorporated trustees, and other registered entities.

Registering your business with the CAC gives your business formal legal recognition and helps establish credibility with customers, suppliers, financial institutions, and potential business partners.

Whether you are a freelancer, small business owner, entrepreneur, consultant, or investor, obtaining the appropriate business registration can be an important step toward achieving your business goals.

## Why Is Business Registration Important in Nigeria?

Many entrepreneurs operate businesses without formal registration because they are unsure of the process or believe it is complicated. However, registering your business offers several important benefits.

### 1. Legal Recognition

CAC registration provides official recognition for your business under the applicable Nigerian laws. It establishes your business as a recognized entity and helps you operate with greater confidence.

### 2. Business Credibility

Customers and business partners are more likely to trust businesses that have proper registration documents. Having a registered business can improve your professional image and demonstrate your commitment to operating legitimately.

### 3. Access to Business Banking

Business registration documentation is commonly required when opening a corporate bank account. It helps you separate personal and business finances and maintain more organized financial records.

### 4. Access to Business Opportunities

Some government contracts, corporate partnerships, grants, procurement opportunities, and supplier arrangements require businesses to provide evidence of registration.

A registered business may therefore be better positioned to pursue these opportunities, subject to the relevant eligibility requirements.

### 5. Business Name Protection

Registering a business name or company helps establish your legal rights and identity within the applicable registration framework. It also helps reduce the risk of confusion with other registered business names.

## Types of Business Registration Available Through CAC

Choosing the right business structure is an important decision. At Ellazconsult, we help clients understand the available options and identify the structure that suits their business objectives.

### Business Name Registration

Business name registration is a popular option for small businesses, freelancers, sole proprietors, and partnerships.

It is suitable for individuals who want to establish a formal business identity without incorporating a limited liability company.

Examples include:
- Fashion and clothing businesses.
- Catering and food businesses.
- Consulting services.
- Online stores and retail businesses.
- Photography and creative services.
- Cleaning and logistics businesses.

### Private Limited Liability Company (LTD)

A private limited liability company is a separate legal entity from its shareholders.

This structure is suitable for entrepreneurs who want to establish a more formal corporate organization, attract investors, employ staff, or expand their operations.

Depending on the business, it can also provide a framework for separating company obligations from the personal liabilities of shareholders, subject to applicable law.

### Incorporated Trustees

Incorporated trustees are commonly used by organizations established for charitable, religious, educational, social, cultural, and other approved non-profit purposes.

Examples include:
- Churches and religious organizations.
- Foundations and charitable organizations.
- Community development associations.
- Professional and social associations.
- Non-governmental organizations (NGOs).

Our team can guide you through the relevant registration requirements and documentation.

## Our CAC Registration Services

Ellazconsult CAC Agents provides professional assistance with a range of Corporate Affairs Commission services.

Our services include:

- Business name registration.
- Private limited company incorporation.
- Company registration for foreign-owned businesses.
- Incorporated trustee registration.
- Business name availability searches.
- Company name reservation.
- CAC status reports and document retrieval.
- Changes to registered business information.
- Changes of directors and shareholders.
- Changes of business addresses.
- Annual returns filing assistance.
- Post-incorporation compliance support.
- CAC certificate and document assistance.

Our objective is to provide dependable support from the initial consultation through the relevant registration stages.

## Requirements for CAC Business Registration in Nigeria

The documents and information required depend on the type of registration you intend to complete.

For a typical business name registration, applicants may need to provide:

- Proposed business name.
- Nature of business activities.
- Full name of the business owner.
- Residential address.
- Email address and telephone number.
- Valid identification document.
- Other information requested during registration.

For limited liability company incorporation, additional requirements may include:

- Proposed company name.
- Details of directors.
- Details of shareholders.
- Registered office address.
- Share capital information.
- Nature of business activities.
- Identification documents.
- Other statutory incorporation information.

For incorporated trustees, applicants may need additional information relating to trustees, the organization's objectives, its constitution, and other supporting documentation.

At Ellazconsult, we help clients understand the applicable requirements before proceeding, reducing avoidable mistakes and delays.

## Why Choose Ellazconsult CAC Agents?

Choosing the right registration agent can make a significant difference in your business registration experience.

At Ellazconsult CAC Agents, we focus on providing professional assistance, clear communication, and dependable customer support.

### Professional Guidance

We help you understand the registration process, available business structures, and the documentation required for your application.

### Transparent Pricing

We believe clients deserve to understand what they are paying for. We aim to provide clear pricing information and explain applicable government fees and professional service charges before proceeding.

### Reliable Customer Support

We understand that clients may have questions at different stages of the registration process. Our team is available to provide guidance and updates throughout the service.

### Attention to Detail

Incorrect information and incomplete documentation can cause unnecessary delays. We pay attention to application details to help minimize avoidable errors.

### Convenient Registration Process

You do not have to struggle with complicated procedures alone. We help simplify the process and provide assistance with the relevant documentation and submission requirements.

### Support Beyond Registration

Our relationship with clients does not have to end when their certificates are issued. We can also assist with relevant post-registration services and compliance requirements.

## How Our CAC Registration Process Works

We have designed our process to make business registration easier for individuals and organizations.

### Step 1: Initial Consultation

Contact Ellazconsult and tell us about the business or organization you want to register.

We will help you understand the available registration options and the requirements applicable to your situation.

### Step 2: Business Name Search and Reservation

For registrations that require name approval, we assist with checking the availability of your proposed name and the relevant reservation process.

It is advisable to have alternative names available in case your preferred name is unavailable.

### Step 3: Documentation and Information Collection

We guide you through the required information and documentation needed for your application.

Our team reviews the supplied details to help identify missing or inconsistent information before submission.

### Step 4: Application Submission

Once the necessary information is available and applicable payments have been confirmed, we assist with the relevant CAC application process.

### Step 5: Application Tracking

We monitor the application and provide updates where necessary. Processing times may vary depending on the type of registration, CAC procedures, and whether additional information is requested.

### Step 6: Certificate and Registration Documents

Following successful approval, the relevant registration documents are made available to the client.

We also provide guidance on understanding and keeping your registration documents safe.

## Common Mistakes to Avoid During CAC Registration

Although business registration is an important process, applicants sometimes make mistakes that can lead to delays or complications.

Here are some common mistakes to avoid:

1. **Choosing an unsuitable business structure:** Always consider your business goals before deciding between a business name and a limited liability company.
2. **Submitting incorrect personal information:** Ensure names, addresses, and identification details are accurate.
3. **Using incomplete documentation:** Provide all required documents and information.
4. **Ignoring name availability:** Have alternative business names ready.
5. **Providing unclear business activities:** Describe your business activities accurately.
6. **Ignoring post-registration obligations:** Remember that registration may come with ongoing statutory and regulatory responsibilities.

Working with an experienced registration agent can help you avoid many of these common challenges.

## Who Needs CAC Registration Services?

Our services are designed to support a wide range of individuals and organizations, including:

- Entrepreneurs starting new businesses.
- Small and medium-sized enterprises (SMEs).
- Freelancers and independent professionals.
- Online business owners.
- Retailers and wholesalers.
- Consultants and service providers.
- Startups and technology companies.
- Non-governmental organizations.
- Religious and charitable organizations.
- Existing businesses requiring post-registration services.

Whether you are starting from scratch or formalizing an existing business, Ellazconsult is ready to help.

## Frequently Asked Questions About CAC Registration in Nigeria

### How long does CAC registration take?

Processing time depends on the registration type, application completeness, and CAC processing requirements. We provide guidance and updates throughout the process.

### Can I register my business online?

Yes. CAC provides an online registration platform through which eligible applications can be processed. Ellazconsult can assist you with the relevant online procedures.

### Can I register my business from outside Nigeria?

Depending on the registration type and applicable requirements, registration can be facilitated remotely. Applicants must provide the required information and documentation.

### What is the difference between a business name and a limited liability company?

A business name is generally suitable for sole proprietors and partnerships, while a limited liability company is a separate legal entity with shareholders and directors.

The best option depends on your business goals, ownership structure, and legal obligations.

### Do I need a registered business before opening a business bank account?

Banks commonly request CAC registration documents when opening a corporate account. Their specific requirements may vary.

### Can I make changes to my business information after registration?

Yes. Certain changes, such as business addresses, ownership details, directors, and other registered information, can be processed through the applicable CAC procedures.

### Does business registration mean I have completed all tax and regulatory obligations?

No. CAC registration is an important starting point, but businesses may have additional tax, licensing, industry-specific, and statutory compliance obligations depending on their activities and structure.

## Build Your Business on a Strong Foundation with Ellazconsult

Your business deserves a solid foundation. Whether you are launching a new idea, expanding an existing business, or establishing a non-profit organization, proper registration is an important step toward building credibility and creating opportunities for growth.

At Ellazconsult CAC Agents, we are passionate about helping Nigerian entrepreneurs and business owners navigate the registration process with confidence.

We combine professional guidance, transparent pricing, attention to detail, and reliable customer support to make business registration easier.

You do not have to navigate the process alone. Let our team guide you through the necessary steps while you focus on building your business.

## Get Started Today

Are you ready to register your business in Nigeria?

Contact Ellazconsult CAC Agents today for professional assistance with business name registration, company incorporation, incorporated trustees, and other CAC-related services.

**Ellazconsult CAC Agents — Making Business Registration Easier, One Entrepreneur at a Time.**

Start your registration journey today and take the next step toward building a recognized and successful business in Nigeria.
`,
  category: 'Introduction',
  cover_image_url: '/images/default-article-cover.jpg',
  reading_time: 12,
  published: true,
  published_at: new Date().toISOString(),
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
},

{
  id: 'default-article4',
  title: '10 Benefits of Registering Your Business with CAC in Nigeria',
  slug: '10-benefits-of-registering-your-business-with-cac-in-nigeria',
  excerpt:
    'Discover 10 important benefits of registering your business with the Corporate Affairs Commission (CAC) in Nigeria. Learn how business registration improves credibility, builds customer trust, provides access to corporate banking, creates business opportunities, and establishes a strong legal foundation. Ellazconsult CAC Agents makes business registration simple, affordable, and stress-free.',
  content: `
# 10 Benefits of Registering Your Business with CAC in Nigeria

Are you planning to start a business in Nigeria? Or have you already started operating but have not officially registered your business?

One of the most important steps you can take toward building a successful and sustainable business is registering it with the Corporate Affairs Commission (CAC).

Business registration is more than just obtaining a certificate. It is an important step toward establishing your business identity, improving credibility, accessing opportunities, and creating a professional business structure.

At Ellazconsult CAC Agents, we help entrepreneurs, startups, small business owners, and established companies complete their CAC registration with professional guidance and reliable support.

In this article, we explore 10 major benefits of registering your business with CAC in Nigeria and why you should consider making it a priority.

## What Is CAC Business Registration?

The Corporate Affairs Commission (CAC) is the Nigerian government agency responsible for registering and regulating businesses and companies.

Through CAC, individuals and organizations can register different business structures, including:

- Business names.
- Private limited liability companies.
- Public limited liability companies.
- Incorporated trustees.
- Other eligible corporate entities.

Once your application is approved, you receive the relevant registration documents confirming your business's legal registration status.

## 10 Benefits of Registering Your Business with CAC

### 1. Gives Your Business Legal Recognition

One of the biggest advantages of CAC registration is that it gives your business formal recognition under Nigerian law.

Instead of operating solely as an informal business, you establish a recognized business identity through the appropriate registration structure.

This provides a stronger foundation for conducting business, entering commercial relationships, and complying with applicable regulations.

### 2. Builds Customer Trust and Credibility

Trust is essential in business.

Customers want to deal with businesses they believe are genuine, reliable, and professionally managed.

Having CAC registration documents can improve your business image and demonstrate that you have taken steps to formalize your operations.

This can be particularly helpful for online businesses, consultants, contractors, and service providers who need to establish credibility with new customers.

### 3. Makes Opening a Business Bank Account Easier

Business registration is commonly required when opening a corporate bank account in Nigeria.

A registered business can use its CAC documentation when applying for a business banking relationship, subject to the bank's requirements.

A separate business account also helps you:

- Keep personal and business funds separate.
- Track business income and expenses.
- Maintain better financial records.
- Receive payments professionally.
- Manage business transactions more efficiently.

### 4. Gives You Access to More Business Opportunities

Many organizations prefer working with registered businesses.

For example, companies, government institutions, NGOs, and corporate organizations may request CAC documents before awarding contracts or entering partnerships.

With proper registration, your business can be better positioned to pursue:

- Government procurement opportunities.
- Corporate contracts.
- Supplier agreements.
- Business partnerships.
- Institutional collaborations.
- Eligible grants and funding opportunities.

Registration does not automatically guarantee these opportunities, but it can help satisfy an important eligibility requirement.

### 5. Helps Establish Your Business Name

Your business name is an important part of your identity.

Registering your business name through CAC helps establish its official registration status and reduces the likelihood of confusion with identical or conflicting registered names.

It also gives you a recognized business identity that you can use across your business documents, invoices, marketing materials, and professional communications.

However, CAC registration is not the same as trademark registration. If you want broader brand protection, you may also need to consider trademark registration.

### 6. Improves Your Chances of Accessing Financing

Access to funding is one of the challenges many Nigerian entrepreneurs face.

Banks, financial institutions, investors, and funding organizations may request business registration documents when evaluating applications.

A registered business can present a more formal structure when seeking:

- Business loans.
- Investment opportunities.
- Working capital.
- Equipment financing.
- Eligible entrepreneurship programmes.
- Strategic investment partnerships.

Other requirements, such as financial statements, business plans, credit assessments, and collateral, may also apply.

### 7. Creates Opportunities for Business Expansion

As your business grows, you may need to employ staff, establish partnerships, open additional locations, or expand into new markets.

Having the appropriate registration structure provides a foundation for these activities.

For entrepreneurs planning to grow beyond a small personal operation, formal registration can make business organization and expansion easier.

### 8. Helps Separate Personal and Business Responsibilities

Choosing an appropriate legal structure can help you manage your business responsibilities more effectively.

For example, a limited liability company is a separate legal entity from its shareholders.

This structure generally provides limited liability protection, subject to applicable laws and exceptions.

A business name registration, however, does not create the same separate legal personality.

Understanding this difference is important when choosing the right registration option.

### 9. Makes Business Documentation More Professional

Registered businesses can use their official details when preparing important business documents.

These may include:

- Invoices and receipts.
- Business proposals.
- Contracts and agreements.
- Company profiles.
- Supplier registration forms.
- Corporate presentations.
- Official correspondence.

Professional documentation helps create a consistent business identity and can improve how customers and partners perceive your organization.

### 10. Supports Long-Term Business Compliance

Business registration is an important starting point for operating within the formal business environment.

Depending on your business structure and activities, you may also have responsibilities relating to annual returns, tax registration, statutory filings, licences, and other regulatory obligations.

Keeping your business information updated and fulfilling relevant requirements can help you avoid unnecessary compliance problems.

## Types of CAC Registration You Can Choose in Nigeria

Before registering your business, it is important to understand the available options.

### Business Name Registration

This option is commonly suitable for:

- Small business owners.
- Freelancers.
- Sole proprietors.
- Individual entrepreneurs.
- Small partnerships.
- Retail and online businesses.

It is generally a straightforward way to formalize a small business.

### Limited Liability Company Registration

A limited liability company is suitable for entrepreneurs who want a separate legal entity with shareholders and directors.

It may be appropriate for:

- Growing businesses.
- Startups.
- Businesses seeking investors.
- Companies planning corporate expansion.
- Organizations entering larger commercial agreements.

### Incorporated Trustees Registration

This structure is commonly used by organizations established for non-profit, charitable, religious, educational, and social purposes.

Examples include foundations, churches, NGOs, and associations.

Choosing the right structure depends on your objectives, ownership arrangements, and legal responsibilities.

## Documents and Information Required for CAC Registration

The requirements depend on the type of business you want to register.

For business name registration, you may need:

- Proposed business name.
- Business activity description.
- Applicant's full name.
- Residential address.
- Email address.
- Phone number.
- Valid identification document.
- Other information requested during the application.

For company incorporation, additional information may include:

- Company name.
- Directors' details.
- Shareholders' details.
- Registered office address.
- Share capital information.
- Company objectives and activities.
- Identification documents.
- Other statutory information.

Ellazconsult CAC Agents can guide you through the relevant requirements and help ensure that your application information is properly prepared.

## Why Choose Ellazconsult CAC Agents?

At Ellazconsult CAC Agents, we understand that business registration can feel complicated, particularly for first-time entrepreneurs.

Our goal is to simplify the process and provide professional assistance from start to finish.

### Affordable and Transparent Pricing

We provide clear information about applicable registration costs and our professional service charges.

### Professional Assistance

Our team helps you understand the registration process and the requirements relevant to your business.

### Reliable Support

We provide guidance and updates throughout the registration process.

### Attention to Detail

We help review the information and documents supplied to reduce avoidable application errors.

### Convenient Service

You can contact us to discuss your registration needs and receive assistance without having to navigate every step alone.

## How to Register Your Business with Ellazconsult

Getting started is simple.

**Step 1: Contact Us**

Reach out to Ellazconsult CAC Agents and explain the type of business you want to register.

**Step 2: Choose Your Business Structure**

We help you understand the differences between business name registration, limited liability company incorporation, and other applicable registration options.

**Step 3: Submit Your Information**

Provide the required personal, business, and supporting information.

**Step 4: Application Processing**

We assist with the relevant CAC application procedures and submission.

**Step 5: Receive Your Registration Documents**

Once the application is successfully approved, your relevant registration documents will be made available.

## Frequently Asked Questions

### Is CAC registration compulsory in Nigeria?

Businesses must comply with applicable Nigerian registration laws and requirements. The appropriate registration obligations depend on the nature and structure of the business.

### Can I register my business without visiting a CAC office?

Yes. Eligible registration applications can be processed through CAC's online platform, and professional agents can assist with the process remotely.

### Can I register my business using my home address?

Depending on the registration type and applicable requirements, a residential address may be acceptable as a registered or business address. You should confirm the relevant requirements for your application.

### Can I register more than one business?

Yes. An individual may have interests in multiple registered businesses, subject to applicable laws and registration requirements.

### What happens after CAC registration?

After registration, you should keep your documents safe and determine whether your business needs additional tax registrations, licences, permits, annual returns, or other compliance filings.

### Can Ellazconsult help with an existing registered business?

Yes. We can assist with relevant post-registration services, including changes to business information, company details, document retrieval, and applicable annual returns.

## Conclusion: Give Your Business the Recognition It Deserves

Registering your business with the Corporate Affairs Commission is an important step toward building a credible and sustainable business in Nigeria.

From improving customer confidence to creating access to corporate banking and business opportunities, proper registration can provide a strong foundation for your entrepreneurial journey.

Do not allow uncertainty about the registration process to delay your business plans.

At Ellazconsult CAC Agents, we are committed to making business registration easier through professional guidance, transparent pricing, and dependable customer support.

**Ready to register your business in Nigeria?**

Contact Ellazconsult CAC Agents today and let us help you take the next step.

**Ellazconsult CAC Agents — Your Trusted Partner for Business Registration in Nigeria.**
`,
  category: 'Business Registration',
  cover_image_url: '/images/default-article-cover.jpg',
  reading_time: 12,
  published: true,
  published_at: new Date().toISOString(),
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}



]


export const DEFAULT_FAQS = [
  {
    id: 'faq-1',
    question: 'What is CAC registration in Nigeria?',
    answer:
      'CAC registration is the official process of registering a business or company with the Corporate Affairs Commission of Nigeria. It gives your business legal recognition and provides relevant registration documents.',
    category: 'General',
    sort_order: 1,
    is_published: true,
  },
  {
    id: 'faq-2',
    question: 'Why should I register my business with CAC?',
    answer:
      'Registering your business helps establish credibility, improves customer trust, supports business banking applications, creates access to certain business opportunities, and provides a formal business identity.',
    category: 'General',
    sort_order: 2,
    is_published: true,
  },
  {
    id: 'faq-3',
    question: 'How long does CAC business registration take in Nigeria?',
    answer:
      'CAC registration processing time depends on the type of registration, completeness of your documents, and the commission’s processing schedule. Ellazconsult helps clients prepare and submit their applications correctly to reduce avoidable delays.',
    category: 'Registration Process',
    sort_order: 3,
    is_published: true,
  },
  {
    id: 'faq-4',
    question: 'Can I register my business online in Nigeria?',
    answer:
      'Yes. Business registration applications can be submitted through the CAC online registration platform. Ellazconsult CAC Agents can assist you with the process remotely, making registration more convenient.',
    category: 'Registration Process',
    sort_order: 4,
    is_published: true,
  },
  {
    id: 'faq-5',
    question: 'What documents are required for CAC business name registration?',
    answer:
      'Generally, you need your proposed business name, business activity, full name, residential address, email address, phone number, and valid identification. Additional information may be required depending on your application.',
    category: 'Requirements',
    sort_order: 5,
    is_published: true,
  },
  {
    id: 'faq-6',
    question: 'What is the difference between a business name and a limited liability company?',
    answer:
      'A business name is commonly used by sole proprietors and partnerships, while a limited liability company is a separate legal entity owned by shareholders and managed by directors. The best option depends on your business goals and ownership structure.',
    category: 'Business Types',
    sort_order: 6,
    is_published: true,
  },
  {
    id: 'faq-7',
    question: 'How much does CAC business registration cost in Nigeria?',
    answer:
      'The cost depends on the registration type, applicable CAC government fees, and professional service charges. Contact Ellazconsult CAC Agents for current pricing and a breakdown of the costs involved.',
    category: 'Pricing',
    sort_order: 7,
    is_published: true,
  },
  {
    id: 'faq-8',
    question: 'Can I register my business without visiting a CAC office?',
    answer:
      'Yes. Many CAC registration processes can be completed online. Ellazconsult can help you prepare the necessary information and facilitate the application remotely.',
    category: 'Registration Process',
    sort_order: 8,
    is_published: true,
  },
  {
    id: 'faq-9',
    question: 'Can a foreigner register a company in Nigeria?',
    answer:
      'Yes. Foreign investors can establish eligible businesses in Nigeria, subject to applicable company incorporation, immigration, investment, and other regulatory requirements. The specific requirements depend on the ownership structure and nature of the business.',
    category: 'Company Registration',
    sort_order: 9,
    is_published: true,
  },
  {
    id: 'faq-10',
    question: 'Can I register my business using my home address?',
    answer:
      'Depending on the registration type and applicable requirements, a residential address may be used as a registered or business address. Ensure that the address information supplied meets CAC requirements.',
    category: 'Requirements',
    sort_order: 10,
    is_published: true,
  },
  {
    id: 'faq-11',
    question: 'Can I register more than one business with CAC?',
    answer:
      'Yes. An individual can own or participate in multiple registered businesses, subject to applicable laws and registration requirements. Each business must satisfy the relevant registration conditions.',
    category: 'General',
    sort_order: 11,
    is_published: true,
  },
  {
    id: 'faq-12',
    question: 'What is a CAC certificate?',
    answer:
      'A CAC certificate is an official document issued by the Corporate Affairs Commission after successful registration. It serves as evidence that a business or company has been registered.',
    category: 'Documents',
    sort_order: 12,
    is_published: true,
  },
  {
    id: 'faq-13',
    question: 'Can I change my registered business name?',
    answer:
      'Changes to a registered business name may be possible through the appropriate CAC procedures. The proposed new name must satisfy the commission’s availability and approval requirements.',
    category: 'Post-Registration',
    sort_order: 13,
    is_published: true,
  },
  {
    id: 'faq-14',
    question: 'Can I update my business address after CAC registration?',
    answer:
      'Yes. Registered businesses and companies can apply to update their registered address through the applicable CAC procedures. Supporting information may be required.',
    category: 'Post-Registration',
    sort_order: 14,
    is_published: true,
  },
  {
    id: 'faq-15',
    question: 'What are CAC annual returns?',
    answer:
      'Annual returns are statutory filings used to provide updated information about a registered entity to the Corporate Affairs Commission. Applicable businesses and companies must comply with their respective filing obligations.',
    category: 'Compliance',
    sort_order: 15,
    is_published: true,
  },
  {
    id: 'faq-16',
    question: 'Can Ellazconsult help me retrieve a lost CAC certificate?',
    answer:
      'Yes. Ellazconsult CAC Agents can assist with identifying the relevant CAC records and guiding you through the applicable document retrieval process.',
    category: 'Post-Registration',
    sort_order: 16,
    is_published: true,
  },
  {
    id: 'faq-17',
    question: 'Can I open a bank account with my CAC certificate?',
    answer:
      'Yes. CAC registration documents are commonly requested when opening a business or corporate bank account. However, banks may request additional documents depending on the account type.',
    category: 'Banking',
    sort_order: 17,
    is_published: true,
  },
  {
    id: 'faq-18',
    question: 'Does CAC registration automatically register my business for taxes?',
    answer:
      'No. CAC registration and tax compliance are separate processes. Depending on your business structure and activities, additional tax registration and filing obligations may apply.',
    category: 'Compliance',
    sort_order: 18,
    is_published: true,
  },
  {
    id: 'faq-19',
    question: 'Why should I use Ellazconsult CAC Agents?',
    answer:
      'Ellazconsult CAC Agents provides professional guidance, transparent pricing, documentation assistance, and reliable customer support to help entrepreneurs and business owners navigate the CAC registration process.',
    category: 'Ellazconsult Services',
    sort_order: 19,
    is_published: true,
  },
  {
    id: 'faq-20',
    question: 'How can I contact Ellazconsult CAC Agents to register my business?',
    answer:
      'You can contact Ellazconsult CAC Agents through our official website, phone number, or WhatsApp channel to discuss your registration needs, receive pricing information, and get professional assistance.',
    category: 'Ellazconsult Services',
    sort_order: 20,
    is_published: true,
  },
];


export const DEFAULT_TESTIMONIALS = [
  {
    id: 'testimonial-1',
    customer_name: 'Adebayo Olumide',
    customer_photo_url: '/images/testimonials/customer-1.jpg',
    testimonial:
      'Ellazconsult made registering my business name incredibly easy. Their team explained every step, provided clear guidance, and kept me updated throughout the process. I received my registration documents without unnecessary stress. I highly recommend their services.',
    service_received: 'Business Name Registration',
    rating: 5,
    is_sample: true,
    is_published: true,
    sort_order: 1,
  },
  {
    id: 'testimonial-2',
    customer_name: 'Chioma Okafor',
    customer_photo_url: '/images/testimonials/customer-2.jpg',
    testimonial:
      'I had been planning to register my business for months because I thought the process would be complicated. Ellazconsult made everything straightforward. Their customer service was excellent, and I appreciated their professionalism.',
    service_received: 'Business Name Registration',
    rating: 5,
    is_sample: true,
    is_published: true,
    sort_order: 2,
  },
  {
    id: 'testimonial-3',
    customer_name: 'Emmanuel Adekunle',
    customer_photo_url: '/images/testimonials/customer-3.jpg',
    testimonial:
      'I needed to incorporate my company and wanted a reliable CAC agent. Ellazconsult guided me through the requirements, documentation, and application process. Their communication and attention to detail were impressive.',
    service_received: 'Limited Liability Company Registration',
    rating: 5,
    is_sample: true,
    is_published: true,
    sort_order: 3,
  },
  {
    id: 'testimonial-4',
    customer_name: 'Blessing Eze',
    customer_photo_url: '/images/testimonials/customer-4.jpg',
    testimonial:
      'What I appreciated most about Ellazconsult was their transparency. They explained the registration costs and requirements before proceeding. I felt comfortable throughout the process because they were always available to answer my questions.',
    service_received: 'Business Name Registration',
    rating: 5,
    is_sample: true,
    is_published: true,
    sort_order: 4,
  },
  {
    id: 'testimonial-5',
    customer_name: 'Samuel Ibrahim',
    customer_photo_url: '/images/testimonials/customer-5.jpg',
    testimonial:
      'Professional service from beginning to end. I contacted Ellazconsult for company registration, and their team made the experience much easier than I expected. I would gladly recommend them to other entrepreneurs.',
    service_received: 'Company Incorporation',
    rating: 5,
    is_sample: true,
    is_published: true,
    sort_order: 5,
  },
  {
    id: 'testimonial-6',
    customer_name: 'Oluwaseun Johnson',
    customer_photo_url: '/images/testimonials/customer-6.jpg',
    testimonial:
      'I needed assistance with my CAC documents, and Ellazconsult was very helpful. They explained what was required, provided guidance, and handled my request professionally. Their customer support was reassuring.',
    service_received: 'CAC Document Retrieval',
    rating: 5,
    is_sample: true,
    is_published: true,
    sort_order: 6,
  },
  {
    id: 'testimonial-7',
    customer_name: 'Fatima Abdullahi',
    customer_photo_url: '/images/testimonials/customer-7.jpg',
    testimonial:
    'Ellazconsult provided the guidance I needed to formalize my business. Their team was patient, responsive, and professional. I particularly appreciated how clearly they explained each stage of the registration process.',
    service_received: 'Business Name Registration',
    rating: 5,
    is_sample: true,
    is_published: true,
    sort_order: 7,
    },
    {
      id: 'testimonial-8',
      customer_name: 'David Chukwu',
      customer_photo_url: '/images/testimonials/customer-8.jpg',
      testimonial:
      'I was impressed by the level of attention I received. The team helped me understand the company incorporation requirements and guided me through the necessary steps. It was a smooth and professional experience.',
      service_received: 'Limited Liability Company Registration',
      rating: 5,
      is_sample: true,
      is_published: true,
      sort_order: 8,
      },
/* 
  {
    id: 'testimonial-9',
    customer_name: 'Esther Akinyemi',
    customer_photo_url: '/images/testimonials/customer-9.jpg',
    testimonial:
      'As a small business owner, I wanted an affordable and dependable CAC registration service. Ellazconsult provided helpful guidance and made the process convenient. I am happy with the support I received.',
    service_received: 'Business Name Registration',
    rating: 5,
    is_sample: true,
    is_published: true,
    sort_order: 9,
  },
  {
    id: 'testimonial-10',
    customer_name: 'Michael Nwosu',
    customer_photo_url: '/images/testimonials/customer-10.jpg',
    testimonial:
      'My experience with Ellazconsult was excellent. They helped me understand my post-registration obligations and provided assistance with updating my business information. Their professionalism made a great impression.',
    service_received: 'CAC Post-Registration Services',
    rating: 5,
    is_sample: true,
    is_published: true,
    sort_order: 10,
  },
  {
    id: 'testimonial-11',
    customer_name: 'Grace Ekanem',
    customer_photo_url: '/images/testimonials/customer-11.jpg',
    testimonial:
      'I contacted Ellazconsult to help with registering our organization. Their team explained the documentation requirements and provided useful guidance throughout the process. I appreciate their patience and commitment to customer service.',
    service_received: 'Incorporated Trustees Registration',
    rating: 5,
    is_sample: true,
    is_published: true,
    sort_order: 11,
  },
  {
    id: 'testimonial-12',
    customer_name: 'Tunde Bakare',
    customer_photo_url: '/images/testimonials/customer-12.jpg',
    testimonial:
      'Finding a dependable CAC registration agent was important to me. Ellazconsult delivered a professional experience with clear communication and helpful support. I would recommend them to anyone looking to formalize their business.',
    service_received: 'Business Registration Consultation',
    rating: 5,
    is_sample: true,
    is_published: true,
    sort_order: 12,
  },
*/
];


export const DEFAULT_SERVICES = [
  {
    id: 'service-1',
    name: 'Business Name Registration',
    slug: 'business-name-registration',
    description:
      'Register your business name with the Corporate Affairs Commission (CAC) in Nigeria. We assist entrepreneurs, freelancers, and small business owners with name availability checks, application processing, and obtaining their official business registration documents.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'Business Registration',
    icon: 'briefcase-business',
    featured: true,
    is_active: true,
    sort_order: 1,
  },
  {
    id: 'service-2',
    name: 'Limited Liability Company Registration',
    slug: 'limited-liability-company-registration',
    description:
      'Incorporate your private limited liability company with CAC. Our service covers company name reservation, director and shareholder information, share capital details, incorporation documentation, and application assistance.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'Business Registration',
    icon: 'building-2',
    featured: true,
    is_active: true,
    sort_order: 2,
  },
  {
    id: 'service-3',
    name: 'NGO Registration',
    slug: 'ngo-registration',
    description:
      'Get professional assistance registering your Non-Governmental Organization in Nigeria. We guide you through the incorporated trustees registration process, including trustee information, organizational objectives, constitution, and relevant documentation.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'NGO Registration',
    icon: 'heart-handshake',
    featured: true,
    is_active: true,
    sort_order: 3,
  },
  {
    id: 'service-4',
    name: 'Church Registration',
    slug: 'church-registration',
    description:
      'Register your church or religious organization with the Corporate Affairs Commission through the incorporated trustees process. We assist with documentation, trustee information, constitution preparation guidance, and application processing.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'NGO Registration',
    icon: 'church',
    featured: true,
    is_active: true,
    sort_order: 4,
  },
  {
    id: 'service-5',
    name: 'CAC Name Reservation',
    slug: 'cac-name-reservation',
    description:
      'Secure your preferred business or company name through the CAC name reservation process. We assist with checking name availability, preparing alternative names, and submitting reservation applications.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'CAC Services',
    icon: 'file-check',
    featured: false,
    is_active: true,
    sort_order: 5,
  },
  {
    id: 'service-6',
    name: 'CAC Certificate Retrieval',
    slug: 'cac-certificate-retrieval',
    description:
      'Need another copy of your CAC registration documents? We assist with locating existing registration records and guiding you through the applicable process for retrieving your business or company documents.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'CAC Documentation',
    icon: 'file-down',
    featured: false,
    is_active: true,
    sort_order: 6,
  },
  {
    id: 'service-7',
    name: 'CAC Status Report',
    slug: 'cac-status-report',
    description:
      'Obtain assistance with requesting your CAC status report. This document provides relevant information about a registered business or company, subject to the available CAC records.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'CAC Documentation',
    icon: 'file-search',
    featured: false,
    is_active: true,
    sort_order: 7,
  },
  {
    id: 'service-8',
    name: 'CAC Annual Returns Filing',
    slug: 'cac-annual-returns-filing',
    description:
      'Stay up to date with applicable CAC annual returns obligations. We assist registered businesses, companies, and incorporated trustees with the relevant filing process and required information.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'Compliance',
    icon: 'calendar-check',
    featured: true,
    is_active: true,
    sort_order: 8,
  },
  {
    id: 'service-9',
    name: 'Change of Business Address',
    slug: 'change-of-business-address',
    description:
      'Update your registered business or company address with CAC. We guide you through the applicable procedures and documentation required to reflect your new business location.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'Post-Registration',
    icon: 'map-pin',
    featured: false,
    is_active: true,
    sort_order: 9,
  },
  {
    id: 'service-10',
    name: 'Change of Directors',
    slug: 'change-of-directors',
    description:
      'Process applicable changes to your company directors with the Corporate Affairs Commission. We assist with the required information, supporting documents, and filing procedures.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'Post-Registration',
    icon: 'users',
    featured: false,
    is_active: true,
    sort_order: 10,
  },
  {
    id: 'service-11',
    name: 'Change of Company Name',
    slug: 'change-of-company-name',
    description:
      'Planning to rebrand your company? We assist with the CAC procedures for changing an existing registered company name, including name availability checks and relevant application documentation.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'Post-Registration',
    icon: 'file-pen-line',
    featured: false,
    is_active: true,
    sort_order: 11,
  },
  {
    id: 'service-12',
    name: 'Business Name Change',
    slug: 'business-name-change',
    description:
      'Get assistance with changing your registered business name through the applicable CAC procedures. We guide you through name availability, application requirements, and supporting documentation.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'Post-Registration',
    icon: 'refresh-ccw',
    featured: false,
    is_active: true,
    sort_order: 12,
  },
  {
    id: 'service-13',
    name: 'Company Share Capital Increase',
    slug: 'company-share-capital-increase',
    description:
      'Planning to expand your company ownership structure or increase its share capital? We provide assistance with the relevant CAC procedures, documentation, and statutory filing requirements.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'Post-Registration',
    icon: 'chart-no-axes-combined',
    featured: false,
    is_active: true,
    sort_order: 13,
  },
  {
    id: 'service-14',
    name: 'Business Registration Consultation',
    slug: 'business-registration-consultation',
    description:
      'Not sure whether to register a business name, limited liability company, or incorporated trustees? Get professional guidance from Ellazconsult to understand your options, documentation requirements, and the appropriate registration structure.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'Consultation',
    icon: 'message-circle-question',
    featured: true,
    is_active: true,
    sort_order: 14,
  },
  {
    id: 'service-15',
    name: 'Foreign Company Registration Assistance',
    slug: 'foreign-company-registration-assistance',
    description:
      'We provide guidance to foreign investors and international entrepreneurs interested in establishing a business presence in Nigeria. Get assistance understanding company incorporation requirements and relevant regulatory procedures.',
    price: 0,
    price_display: 'Contact for Price',
    category: 'Business Registration',
    icon: 'globe',
    featured: false,
    is_active: true,
    sort_order: 15,
  },
];
