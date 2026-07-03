'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { auth, onAuthStateChanged } from '@/lib/firebase';
import { 
  CheckIcon,
  SparklesIcon,
  RocketLaunchIcon,
  BuildingStorefrontIcon,
  GlobeAltIcon,
  DevicePhoneMobileIcon,
  CloudArrowUpIcon,
  CpuChipIcon
} from '@heroicons/react/24/outline';

export default function Pricing() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleGetStarted = (plan) => {
    if (user) {
      router.push('/dashboard');
    } else {
      router.push('/');
    }
  };

  const maintenancePlans = [
    {
      name: 'BPL Business',
      price: '₹399',
      period: '/month',
      description: 'For BPL card holders',
      features: [
        'Basic Maintenance',
        'Essential Support',
        'Security Updates',
        'BPL Card Required'
      ],
      icon: BuildingStorefrontIcon,
      color: 'from-green-500 to-emerald-600'
    },
    {
      name: 'Mini System',
      price: '₹749',
      period: '/month',
      description: 'Perfect for startups',
      features: [
        'Standard Maintenance',
        'Priority Support',
        'Security Updates',
        'Performance Monitoring',
        'Monthly Reports'
      ],
      icon: RocketLaunchIcon,
      color: 'from-blue-500 to-indigo-600',
      popular: true
    },
    {
      name: 'Large System',
      price: '₹1,099',
      period: '/month',
      description: 'For enterprise solutions',
      features: [
        'Premium Maintenance',
        '24/7 Priority Support',
        'Advanced Security',
        'Performance Optimization',
        'Weekly Reports',
        'Dedicated Manager'
      ],
      icon: SparklesIcon,
      color: 'from-purple-500 to-pink-600'
    }
  ];

  const developmentPlans = [
    {
      name: 'Startup',
      price: '₹49,999',
      period: 'one-time',
      description: 'Perfect for new ventures & small businesses',
      features: [
        'Simple Website / Web App',
        'Responsive Design',
        'Basic Features & Pages',
        '30-Day Delivery',
        '3 Months Support',
        'Full Source Code'
      ],
      icon: GlobeAltIcon,
      color: 'from-blue-500 to-cyan-600'
    },
    {
      name: 'Business',
      price: '₹99,999',
      period: 'one-time',
      description: 'Ideal for growing businesses & apps',
      features: [
        'Custom Web Application',
        'Mobile App (Flutter)',
        'Admin Dashboard',
        'Payment Integration',
        '45-Day Delivery',
        '6 Months Support'
      ],
      icon: DevicePhoneMobileIcon,
      color: 'from-indigo-500 to-purple-600',
      popular: true
    },
    {
      name: 'Enterprise',
      price: '₹1,99,999+',
      period: 'custom quote',
      description: 'Large-scale & complex applications',
      features: [
        'Full-Stack Solution',
        'AI / ML Integration',
        'Scalable Cloud Architecture',
        '60-90 Day Delivery',
        '1 Year Support',
        'Dedicated Project Manager'
      ],
      icon: CpuChipIcon,
      color: 'from-purple-500 to-pink-600'
    }
  ];

  const websitePlans = [
    {
      name: 'Static Page',
      price: '₹2,500',
      period: 'one-time',
      description: 'Simple static website',
      features: [
        'Single Static Page',
        'Responsive Design',
        'SEO Optimized',
        'Fast Loading'
      ],
      icon: GlobeAltIcon
    },
    {
      name: 'API Integrated',
      price: '₹2,500 + ₹250/API',
      period: 'one-time',
      description: 'Dynamic pages with API integration',
      features: [
        'API Integration',
        'Dynamic Content',
        'Custom Functionality',
        'Scalable Architecture'
      ],
      icon: CloudArrowUpIcon
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm fixed w-full z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="text-2xl font-bold">
                <span className="gradient-text">Softmax</span>
                <span className="text-gray-700">.in</span>
              </Link>
              <span className="ml-4 text-sm text-gray-500">Pricing</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/ourprojects" className="text-gray-700 hover:text-blue-600 transition-colors">
                Projects
              </Link>
              {user ? (
                <Link href="/dashboard" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all">
                  Dashboard
                </Link>
              ) : (
                <Link href="/" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all">
                  Get Started
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Choose Your <span className="gradient-text">Plan</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Flexible pricing options for maintenance and development services
            </p>
          </div>

          {/* Maintenance Plans */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-2 text-center">
              Maintenance <span className="gradient-text">Plans</span>
            </h2>
            <p className="text-center text-gray-600 mb-8">Choose the perfect maintenance plan for your business</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {maintenancePlans.map((plan, index) => (
                <div
                  key={index}
                  className={`bg-white rounded-2xl shadow-lg overflow-hidden border-2 transition-all hover:shadow-2xl hover:-translate-y-2 ${
                    plan.popular ? 'border-blue-500 relative' : 'border-transparent'
                  }`}
                >
                  {plan.popular && (
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-center py-1 text-sm font-semibold">
                      Most Popular
                    </div>
                  )}
                  <div className="p-6">
                    <div className={`w-14 h-14 bg-gradient-to-r ${plan.color} rounded-xl flex items-center justify-center mb-4`}>
                      <plan.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">{plan.description}</p>
                    <div className="mb-4">
                      <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                      <span className="text-gray-600">{plan.period}</span>
                    </div>
                    <ul className="space-y-2 mb-6">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-gray-600">
                          <CheckIcon className="w-5 h-5 text-green-500 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      onClick={() => handleGetStarted(plan.name)}
                      className={`w-full py-3 rounded-xl font-semibold transition-all ${
                        plan.popular
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-lg'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Choose Plan
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Development Plans */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-2 text-center">
              Development <span className="gradient-text">Packages</span>
            </h2>
            <p className="text-center text-gray-600 mb-8">Custom development solutions for every business need</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {developmentPlans.map((plan, index) => (
                <div
                  key={index}
                  className={`bg-white rounded-2xl shadow-lg overflow-hidden border-2 transition-all hover:shadow-2xl hover:-translate-y-2 ${
                    plan.popular ? 'border-indigo-500 relative' : 'border-transparent'
                  }`}
                >
                  {plan.popular && (
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-center py-1 text-sm font-semibold">
                      ⭐ Most Popular
                    </div>
                  )}
                  <div className="p-6">
                    <div className={`w-14 h-14 bg-gradient-to-r ${plan.color} rounded-xl flex items-center justify-center mb-4`}>
                      <plan.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">{plan.description}</p>
                    <div className="mb-4">
                      <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                      <span className="text-gray-600 text-sm ml-1">{plan.period}</span>
                    </div>
                    <ul className="space-y-2 mb-6">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-gray-600">
                          <CheckIcon className="w-5 h-5 text-green-500 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      onClick={() => handleGetStarted(plan.name)}
                      className={`w-full py-3 rounded-xl font-semibold transition-all ${
                        plan.popular
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {plan.name === 'Enterprise' ? 'Get Custom Quote' : 'Get Started'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Website Plans */}
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2 text-center">
              Website <span className="gradient-text">Services</span>
            </h2>
            <p className="text-center text-gray-600 mb-8">Quick website solutions for your business</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {websitePlans.map((plan, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl shadow-lg p-6 border-2 border-transparent hover:border-blue-500 transition-all hover:shadow-2xl hover:-translate-y-2"
                >
                  <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center mb-4">
                    <plan.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                  <p className="text-gray-600 text-sm mb-2">{plan.description}</p>
                  <div className="mb-4">
                    <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                    <span className="text-gray-600 text-sm ml-1">{plan.period}</span>
                  </div>
                  <ul className="space-y-2 mb-6">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-gray-600">
                        <CheckIcon className="w-5 h-5 text-green-500 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => handleGetStarted(plan.name)}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    Get Started
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="mt-16 bg-gradient-custom rounded-2xl p-8 text-center text-white">
            <h3 className="text-2xl font-bold mb-2">Need a Custom Solution?</h3>
            <p className="text-white/90 mb-4">Contact us for a personalized quote tailored to your needs</p>
            <button
              onClick={() => handleGetStarted('custom')}
              className="bg-white text-blue-600 px-8 py-3 rounded-xl font-semibold hover:shadow-2xl transition-all"
            >
              Contact Sales
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}