'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  auth,
  onAuthStateChanged,
  db,
  doc,
  getDoc,
  signInWithGooglePopup,
  signInWithGoogleIdToken,
} from '@/lib/firebase';
import {
  CodeBracketIcon,
  CloudIcon,
  CpuChipIcon,
  ShoppingCartIcon,
  UserGroupIcon,
  ArrowRightIcon,
  SparklesIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  CheckBadgeIcon,
  DevicePhoneMobileIcon,
} from '@heroicons/react/24/outline';

export default function Home() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const oneTapInitialized = useRef(false);
  const router = useRouter();

  const routeAfterAuth = async (uid) => {
    try {
      const snap = await getDoc(doc(db, 'clients', uid));
      const data = snap.exists() ? snap.data() : null;
      if (data?.profileCompleted) {
        router.push('/dashboard');
      } else {
        router.push('/profile?welcome=1');
      }
    } catch {
      router.push('/dashboard');
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Google One Tap — only prompt for signed-out visitors, once the GSI script has loaded
  useEffect(() => {
    if (loading || user || oneTapInitialized.current) return;
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const tryInit = () => {
      if (!window.google?.accounts?.id) {
        setTimeout(tryInit, 300);
        return;
      }
      oneTapInitialized.current = true;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          try {
            const result = await signInWithGoogleIdToken(response.credential);
            await routeAfterAuth(result.user.uid);
          } catch (err) {
            console.error('One Tap sign-in error:', err);
          }
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      window.google.accounts.id.prompt();
    };
    tryInit();
  }, [loading, user]);

  const handleLogin = async () => {
    try {
      const result = await signInWithGooglePopup();
      await routeAfterAuth(result.user.uid);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const handleGetStarted = () => {
    if (user) {
      routeAfterAuth(user.uid);
    } else {
      handleLogin();
    }
  };

  const services = [
    { icon: CodeBracketIcon, title: 'Custom Software', desc: 'Tailored builds engineered around how your business actually runs.' },
    { icon: CloudIcon, title: 'SaaS Platforms', desc: 'Multi-tenant, cloud-native products that scale with your users.' },
    { icon: CpuChipIcon, title: 'AI Automation', desc: 'Workflows that remove manual work and compound your output.' },
    { icon: ShoppingCartIcon, title: 'E-Commerce', desc: 'Storefronts and checkout systems built to convert.' },
    { icon: UserGroupIcon, title: 'CRM & ERP', desc: 'Internal systems your whole team will actually want to use.' },
    { icon: DevicePhoneMobileIcon, title: 'Mobile Apps', desc: 'Native-feel iOS & Android apps, shipped fast.' },
  ];

  const stats = [
    { number: '500+', label: 'Projects Shipped', icon: CheckBadgeIcon },
    { number: '98%', label: 'Client Retention', icon: ChartBarIcon },
    { number: '50+', label: 'Engineers & Designers', icon: UserGroupIcon },
    { number: '24/7', label: 'Support Desk', icon: ShieldCheckIcon },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-body">
      {/* Navbar */}
      <nav className="fixed w-full z-50 top-0 bg-ink/80 backdrop-blur-md border-b border-white/5">
        <div className="container-custom">
          <div className="flex justify-between items-center h-20">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-garnet-500 to-garnet-glow shadow-glow">
                <span className="text-white font-display font-bold text-xl">S</span>
              </div>
              <span className="text-2xl font-display font-bold text-[#F5EFEA]">
                Softmax<span className="text-garnet-glow">.in</span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <Link href="/pricing" className="text-[#D9CFC7] hover:text-white transition-colors font-medium text-sm">Pricing</Link>
              <Link href="/ourprojects" className="text-[#D9CFC7] hover:text-white transition-colors font-medium text-sm">Projects</Link>
              {user ? (
                <button onClick={() => routeAfterAuth(user.uid)} className="btn-primary text-sm">Dashboard</button>
              ) : (
                <button onClick={handleLogin} className="btn-primary text-sm flex items-center gap-2">
                  <span>Sign In</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              )}
            </div>

            <button className="md:hidden p-2 rounded-lg text-white/80 hover:bg-white/5 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* One Tap container (GSI renders its own floating card; this div is a fallback mount point) */}
      <div id="g_id_onload" data-auto_prompt="false" className="hidden" />

      {/* Hero Section */}
      <section className="hero-gradient pt-36 pb-24">
        <div className="container-custom relative">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div className="animate-slide-up">
              <div className="eyebrow mb-6">
                <span className="status-dot"></span>
                Now Building — Cohort 07
              </div>
              <h1 className="text-5xl md:text-6xl lg:text-[4.2rem] font-display font-bold leading-[1.05] mb-6 text-[#F5EFEA]">
                Software that ships,<br />
                <span className="gradient-text">not just decks.</span>
              </h1>
              <p className="text-lg text-[#C9BFB7] mb-9 max-w-lg leading-relaxed">
                Softmax builds custom software, SaaS products, AI automation and mobile
                apps — then gives you a real-time portal to track every stage of the build.
              </p>
              <div className="flex flex-wrap gap-4">
                <button onClick={handleGetStarted} className="btn-primary text-base">
                  <span>Start Your Project</span>
                  <RocketLaunchIcon className="w-5 h-5" />
                </button>
                <Link href="/pricing" className="btn-secondary text-base !bg-transparent !border-white/15 !text-white hover:!border-garnet-glow hover:!text-garnet-glow">
                  View Pricing
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-12 pt-8 border-t border-white/10">
                {stats.map((stat, index) => (
                  <div key={index}>
                    <div className="font-display font-bold text-2xl text-white">{stat.number}</div>
                    <div className="text-xs text-[#A79C93] font-mono mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative animate-float hidden lg:block">
              <div className="relative">
                <div className="absolute inset-0 bg-garnet-500 rounded-3xl blur-3xl opacity-20"></div>
                <div className="relative rounded-3xl p-7 bg-ink-soft border border-white/10 shadow-premium">
                  <div className="flex items-center justify-between mb-5 font-mono text-xs text-[#A79C93]">
                    <span>project_status.log</span>
                    <span className="status-dot"></span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {services.slice(0, 4).map((service, idx) => (
                      <div key={idx} className="rounded-xl p-4 bg-white/[0.03] border border-white/10 hover:border-garnet-glow/40 transition-colors">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3 bg-gradient-to-br from-garnet-500 to-garnet-glow">
                          <service.icon className="w-5 h-5 text-white" />
                        </div>
                        <h4 className="font-semibold text-white text-sm">{service.title}</h4>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-garnet-500/10 to-gold-500/10 border border-white/10">
                    <p className="text-sm text-[#D9CFC7] text-center font-mono">
                      <span className="font-semibold text-garnet-glow">500+</span> builds delivered
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 bg-paper">
        <div className="container-custom">
          <div className="text-center mb-16">
            <span className="eyebrow mb-4">What we build</span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-ink mb-4 mt-4">
              Every service, <span className="gradient-text">one portal</span>
            </h2>
            <p className="text-lg text-[#7A6F68] max-w-2xl mx-auto">
              Whatever we build for you, you track it here — status, tickets, and payments in one place.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <div
                key={index}
                className="card-premium group animate-slide-up"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 bg-gradient-to-br from-garnet-500 to-garnet-glow group-hover:scale-105 transition-transform">
                  <service.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-display font-semibold text-ink mb-2">{service.title}</h3>
                <p className="text-[#7A6F68] text-sm leading-relaxed">{service.desc}</p>
                <div className="mt-5 flex items-center text-garnet-500 font-medium text-sm">
                  <span>Learn more</span>
                  <ArrowRightIcon className="w-4 h-4 ml-2 group-hover:translate-x-1.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-ink relative overflow-hidden">
        <div className="absolute inset-0 bg-ledger-grid bg-[length:46px_46px] opacity-40" style={{ maskImage: 'radial-gradient(circle at center, black, transparent 70%)' }} />
        <div className="container-custom relative">
          <div className="text-center text-white">
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-5">
              Ready to build something <span className="gradient-text">worth shipping</span>?
            </h2>
            <p className="text-lg text-[#C9BFB7] mb-9 max-w-2xl mx-auto">
              Join 500+ clients already tracking their build inside the Softmax client portal.
            </p>
            <button onClick={handleGetStarted} className="btn-primary text-base px-9 py-4">
              <span>Get Started Now</span>
              <RocketLaunchIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ink-soft text-white py-14 border-t border-white/5">
        <div className="container-custom">
          <div className="grid md:grid-cols-4 gap-10">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-garnet-500 to-garnet-glow">
                  <span className="text-white font-display font-bold text-xl">S</span>
                </div>
                <span className="text-2xl font-display font-bold">Softmax.in</span>
              </div>
              <p className="text-[#A79C93] text-sm leading-relaxed">Transforming ideas into shipped software since 2020.</p>
            </div>
            <div>
              <h4 className="font-display font-semibold mb-4 text-sm tracking-wide uppercase text-[#D9CFC7]">Services</h4>
              <ul className="space-y-2.5 text-[#A79C93] text-sm">
                <li>Custom Software</li>
                <li>SaaS Platforms</li>
                <li>AI Automation</li>
                <li>Mobile Apps</li>
              </ul>
            </div>
            <div>
              <h4 className="font-display font-semibold mb-4 text-sm tracking-wide uppercase text-[#D9CFC7]">Company</h4>
              <ul className="space-y-2.5 text-[#A79C93] text-sm">
                <li><Link href="/pricing" className="hover:text-garnet-glow transition-colors">Pricing</Link></li>
                <li><Link href="/ourprojects" className="hover:text-garnet-glow transition-colors">Projects</Link></li>
                <li>About Us</li>
                <li>Contact</li>
              </ul>
            </div>
            <div>
              <h4 className="font-display font-semibold mb-4 text-sm tracking-wide uppercase text-[#D9CFC7]">Contact</h4>
              <ul className="space-y-2.5 text-[#A79C93] text-sm font-mono">
                <li>info@softmax.in</li>
                <li>+91 98765 43210</li>
                <li>India</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 mt-10 pt-8 text-center text-[#A79C93] text-sm font-mono">
            © 2026 Softmax Technologies. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
