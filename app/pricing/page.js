'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { auth, onAuthStateChanged } from '@/lib/firebase';
import {
  CheckIcon,
  RocketLaunchIcon,
  BuildingStorefrontIcon,
  GlobeAltIcon,
  DevicePhoneMobileIcon,
  CloudArrowUpIcon,
  CpuChipIcon,
  StarIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';

export default function Pricing() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  const handleGetStarted = () => {
    router.push(user ? '/dashboard' : '/');
  };

  const maintenancePlans = [
    {
      name: 'BPL Business',
      price: '₹399',
      period: '/month',
      description: 'For BPL card holders',
      features: ['Basic Maintenance', 'Essential Support', 'Security Updates', 'BPL Card Required'],
      icon: BuildingStorefrontIcon,
    },
    {
      name: 'Mini System',
      price: '₹749',
      period: '/month',
      description: 'Perfect for startups',
      features: ['Standard Maintenance', 'Priority Support', 'Security Updates', 'Performance Monitoring', 'Monthly Reports'],
      icon: RocketLaunchIcon,
      popular: true,
    },
    {
      name: 'Large System',
      price: '₹1,099',
      period: '/month',
      description: 'For enterprise solutions',
      features: ['Premium Maintenance', '24/7 Priority Support', 'Advanced Security', 'Performance Optimization', 'Weekly Reports', 'Dedicated Manager'],
      icon: StarIcon,
    },
  ];

  const developmentPlans = [
    {
      name: 'Startup',
      price: '₹49,999',
      period: 'one-time',
      description: 'Perfect for new ventures & small businesses',
      features: ['Simple Website / Web App', 'Responsive Design', 'Basic Features & Pages', '30-Day Delivery', '3 Months Support', 'Full Source Code'],
      icon: GlobeAltIcon,
    },
    {
      name: 'Business',
      price: '₹99,999',
      period: 'one-time',
      description: 'Ideal for growing businesses & apps',
      features: ['Custom Web Application', 'Mobile App (Flutter)', 'Admin Dashboard', 'Payment Integration', '45-Day Delivery', '6 Months Support'],
      icon: DevicePhoneMobileIcon,
      popular: true,
    },
    {
      name: 'Enterprise',
      price: '₹1,99,999+',
      period: 'custom quote',
      description: 'Large-scale & complex applications',
      features: ['Full-Stack Solution', 'AI / ML Integration', 'Scalable Cloud Architecture', '60-90 Day Delivery', '1 Year Support', 'Dedicated Project Manager'],
      icon: CpuChipIcon,
    },
  ];

  const websitePlans = [
    {
      name: 'Static Page',
      price: '₹2,500',
      period: 'one-time',
      description: 'Simple static website',
      features: ['Single Static Page', 'Responsive Design', 'SEO Optimized', 'Fast Loading'],
      icon: GlobeAltIcon,
    },
    {
      name: 'API Integrated',
      price: '₹2,500 + ₹250/API',
      period: 'one-time',
      description: 'Dynamic pages with API integration',
      features: ['API Integration', 'Dynamic Content', 'Custom Functionality', 'Scalable Architecture'],
      icon: CloudArrowUpIcon,
    },
  ];

  const renderPlanCard = (plan, index, big) => (
    <div key={index} className={`card-premium relative ${plan.popular ? '!border-garnet-500 shadow-glow' : ''}`}>
      {plan.popular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-garnet-500 to-garnet-glow text-white px-4 py-1 rounded-full text-xs font-mono font-semibold flex items-center gap-1 uppercase tracking-wide">
          <StarIcon className="w-3.5 h-3.5" />
          Most Popular
        </div>
      )}
      <div className="w-14 h-14 bg-gradient-to-br from-garnet-500 to-garnet-glow rounded-2xl flex items-center justify-center mb-4">
        <plan.icon className="w-7 h-7 text-white" />
      </div>
      <h3 className="text-xl font-display font-bold text-ink">{plan.name}</h3>
      <p className="text-[#7A6F68] text-sm mb-2">{plan.description}</p>
      <div className="mb-4">
        <span className={`${big ? 'text-4xl' : 'text-3xl'} font-display font-bold text-ink`}>{plan.price}</span>
        <span className="text-[#7A6F68] text-sm ml-1">{plan.period}</span>
      </div>
      <ul className="space-y-2 mb-6">
        {plan.features.map((feature, idx) => (
          <li key={idx} className="flex items-center gap-2 text-[#4A413B]">
            <CheckIcon className="w-5 h-5 text-garnet-500 flex-shrink-0" />
            <span className="text-sm">{feature}</span>
          </li>
        ))}
      </ul>
      <button onClick={handleGetStarted} className={`w-full py-3 rounded-xl font-semibold transition-all ${plan.popular ? 'btn-primary' : 'btn-secondary'}`}>
        {plan.name === 'Enterprise' ? 'Get Custom Quote' : 'Choose Plan'}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper">
      <nav className="glass fixed w-full z-50 top-0 border-b border-black/5">
        <div className="container-custom">
          <div className="flex justify-between items-center h-20">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-gradient-to-br from-garnet-500 to-garnet-glow rounded-xl flex items-center justify-center">
                <span className="text-white font-display font-bold text-xl">S</span>
              </div>
              <span className="text-2xl font-display font-bold">
                <span className="gradient-text">Softmax</span><span className="text-ink">.in</span>
              </span>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/ourprojects" className="text-[#4A413B] hover:text-garnet-500 transition-colors font-medium">Projects</Link>
              <Link href={user ? '/dashboard' : '/'} className="btn-primary text-sm">{user ? 'Dashboard' : 'Get Started'}</Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="pt-28 pb-12">
        <div className="container-custom">
          <div className="text-center mb-16">
            <span className="eyebrow mb-4">Pricing Plans</span>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-ink mb-4 mt-4">
              Choose Your <span className="gradient-text">Perfect Plan</span>
            </h1>
            <p className="text-xl text-[#7A6F68] max-w-2xl mx-auto">
              Flexible pricing for maintenance and development, tailored to your needs
            </p>
          </div>

          <div className="mb-20">
            <h2 className="text-3xl font-display font-bold text-ink mb-2 text-center">
              Maintenance <span className="gradient-text">Plans</span>
            </h2>
            <p className="text-center text-[#7A6F68] mb-10">Choose the perfect maintenance plan for your business</p>
            <div className="grid md:grid-cols-3 gap-8">
              {maintenancePlans.map((plan, i) => renderPlanCard(plan, i, true))}
            </div>
          </div>

          <div className="mb-20">
            <h2 className="text-3xl font-display font-bold text-ink mb-2 text-center">
              Development <span className="gradient-text">Packages</span>
            </h2>
            <p className="text-center text-[#7A6F68] mb-10">Custom development solutions for every business need</p>
            <div className="grid md:grid-cols-3 gap-8">
              {developmentPlans.map((plan, i) => renderPlanCard(plan, i, false))}
            </div>
          </div>

          <div className="mb-16">
            <h2 className="text-3xl font-display font-bold text-ink mb-2 text-center">
              Website <span className="gradient-text">Services</span>
            </h2>
            <p className="text-center text-[#7A6F68] mb-10">Quick website solutions for your business</p>
            <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
              {websitePlans.map((plan, i) => renderPlanCard(plan, i, false))}
            </div>
          </div>

          <div className="bg-ink rounded-2xl p-8 md:p-12 text-center text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-ledger-grid bg-[length:40px_40px] opacity-20" />
            <div className="relative">
              <h3 className="text-2xl md:text-3xl font-display font-bold mb-2">Need a Custom Solution?</h3>
              <p className="text-[#C9BFB7] mb-6 max-w-lg mx-auto">Contact us for a personalized quote tailored to your specific requirements</p>
              <button onClick={handleGetStarted} className="btn-gold px-8 py-3 text-base inline-flex">
                Contact Sales
                <ArrowRightIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
