'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { auth, signInWithPopup, googleProvider, onAuthStateChanged } from '@/lib/firebase';
import { 
  CodeBracketIcon, 
  CloudIcon, 
  CpuChipIcon, 
  ShoppingCartIcon,
  UserGroupIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  SparklesIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  CheckBadgeIcon,
  DevicePhoneMobileIcon,
  GlobeAltIcon,
  CommandLineIcon
} from '@heroicons/react/24/outline';

export default function Home() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      router.push('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const handleGetStarted = () => {
    if (user) {
      router.push('/dashboard');
    } else {
      handleLogin();
    }
  };

  const services = [
    { icon: CodeBracketIcon, title: 'Custom Software', desc: 'Tailored solutions for your unique business needs', color: 'from-blue-500 to-cyan-500' },
    { icon: CloudIcon, title: 'SaaS Services', desc: 'Scalable cloud-based applications', color: 'from-purple-500 to-pink-500' },
    { icon: CpuChipIcon, title: 'AI Automations', desc: 'Intelligent automation for efficiency', color: 'from-indigo-500 to-purple-500' },
    { icon: ShoppingCartIcon, title: 'E-Commerce', desc: 'Complete online store solutions', color: 'from-green-500 to-emerald-500' },
    { icon: UserGroupIcon, title: 'CRM & ERP', desc: 'Enterprise resource management', color: 'from-orange-500 to-red-500' },
    { icon: DevicePhoneMobileIcon, title: 'Mobile Apps', desc: 'iOS & Android app development', color: 'from-teal-500 to-cyan-500' },
  ];

  const stats = [
    { number: '500+', label: 'Projects Delivered', icon: CheckBadgeIcon },
    { number: '98%', label: 'Client Satisfaction', icon: ChartBarIcon },
    { number: '50+', label: 'Expert Team', icon: UserGroupIcon },
    { number: '24/7', label: 'Support Available', icon: ShieldCheckIcon },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Modern Navbar */}
      <nav className="glass fixed w-full z-50 top-0">
        <div className="container-custom">
          <div className="flex justify-between items-center h-20">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">S</span>
              </div>
              <span className="text-2xl font-bold">
                <span className="gradient-text">Softmax</span>
                <span className="text-slate-700">.in</span>
              </span>
            </Link>
            
            <div className="hidden md:flex items-center gap-8">
              <Link href="/pricing" className="text-slate-600 hover:text-indigo-600 transition-colors font-medium">
                Pricing
              </Link>
              <Link href="/ourprojects" className="text-slate-600 hover:text-indigo-600 transition-colors font-medium">
                Projects
              </Link>
              {user ? (
                <button
                  onClick={() => router.push('/dashboard')}
                  className="btn-primary text-sm"
                >
                  Dashboard
                </button>
              ) : (
                <button
                  onClick={handleLogin}
                  className="btn-primary text-sm flex items-center gap-2"
                >
                  <span>Sign In</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-gradient pt-32 pb-20">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-slide-up">
              <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
                <SparklesIcon className="w-4 h-4" />
                <span>Next-Gen Development</span>
              </div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-slate-900 leading-tight mb-6">
                Transform Your Ideas Into{' '}
                <span className="gradient-text">Digital Reality</span>
              </h1>
              <p className="text-xl text-slate-600 mb-8 max-w-lg">
                We build custom software, SaaS solutions, AI automations, and mobile apps 
                that drive business growth and innovation.
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={handleGetStarted}
                  className="btn-primary flex items-center gap-2 text-base"
                >
                  <span>Start Your Project</span>
                  <RocketLaunchIcon className="w-5 h-5" />
                </button>
                <Link
                  href="/pricing"
                  className="btn-secondary text-base"
                >
                  View Pricing
                </Link>
              </div>
              <div className="flex items-center gap-6 mt-8">
                {stats.map((stat, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <stat.icon className="w-5 h-5 text-indigo-500" />
                    <div>
                      <div className="font-bold text-slate-900">{stat.number}</div>
                      <div className="text-xs text-slate-500">{stat.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative animate-float hidden lg:block">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur-3xl opacity-20"></div>
                <div className="relative glass rounded-3xl p-8">
                  <div className="grid grid-cols-2 gap-4">
                    {services.slice(0, 4).map((service, idx) => (
                      <div key={idx} className="card-premium p-4 text-center">
                        <div className={`w-12 h-12 bg-gradient-to-r ${service.color} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                          <service.icon className="w-6 h-6 text-white" />
                        </div>
                        <h4 className="font-semibold text-slate-900 text-sm">{service.title}</h4>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl">
                    <p className="text-sm text-slate-600 text-center">
                      <span className="font-semibold text-indigo-600">500+</span> projects delivered globally
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20">
        <div className="container-custom">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium mb-4">
              Our Services
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              What We <span className="gradient-text">Offer</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Comprehensive digital solutions tailored to your business needs
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <div
                key={index}
                className="card-premium group animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`w-14 h-14 bg-gradient-to-r ${service.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <service.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{service.title}</h3>
                <p className="text-slate-600">{service.desc}</p>
                <div className="mt-4 flex items-center text-indigo-600 font-medium">
                  <span>Learn More</span>
                  <ArrowRightIcon className="w-4 h-4 ml-2 group-hover:translate-x-2 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-indigo-600 to-purple-600">
        <div className="container-custom">
          <div className="text-center text-white">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Build Something <span className="text-yellow-300">Amazing</span>?
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Join 500+ satisfied clients who trusted us with their digital transformation
            </p>
            <button
              onClick={handleGetStarted}
              className="bg-white text-indigo-600 px-10 py-4 rounded-xl text-lg font-semibold hover:shadow-2xl transition-all transform hover:scale-105 inline-flex items-center gap-2"
            >
              <span>Get Started Now</span>
              <RocketLaunchIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="container-custom">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-xl">S</span>
                </div>
                <span className="text-2xl font-bold">Softmax.in</span>
              </div>
              <p className="text-slate-400 text-sm">Transforming ideas into digital reality since 2020</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Services</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li>Custom Software</li>
                <li>SaaS Solutions</li>
                <li>AI Automations</li>
                <li>Mobile Apps</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><Link href="/pricing">Pricing</Link></li>
                <li><Link href="/ourprojects">Projects</Link></li>
                <li>About Us</li>
                <li>Contact</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li>Email: info@softmax.in</li>
                <li>Phone: +91 98765 43210</li>
                <li>Location: India</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400 text-sm">
            © 2026 Softmax Technologies. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}