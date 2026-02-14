"use client";

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, useScroll, useTransform } from 'framer-motion';
import { 
  Zap, 
  Shield, 
  Layers, 
  ArrowRight, 
  Check, 
  Menu, 
  X,
  Github,
  Twitter,
  Linkedin,
  ChevronRight
} from 'lucide-react';
import { LandingLoginButton } from 'logeral-auth';

// Custom mixed border radius utility
const corners = {
  mixed: "rounded-tl-xl rounded-br-lg rounded-tr rounded-bl",
  mixedAlt: "rounded-tl-lg rounded-br-xl rounded-bl rounded-tr",
  mixedSoft: "rounded-tl rounded-br-xl rounded-tr-lg rounded-bl",
  organic: "rounded-tl-lg rounded-br rounded-tr-xl rounded-bl-sm"
};

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchParams = useSearchParams();
  const openAuth = searchParams.get('auth') === 'open';
  const nextPath = searchParams.get('next') ?? '/test';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      isScrolled ? 'bg-zinc-50/80 backdrop-blur-md border-b border-zinc-200/50' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className={`w-10 h-10 bg-zinc-900 ${corners.mixed} flex items-center justify-center`}>
              <Zap className="w-5 h-5 text-zinc-100" />
            </div>
            <span className="text-xl font-semibold text-zinc-900 tracking-tight">ZincFlow</span>
          </motion.div>

          <div className="hidden md:flex items-center gap-8">
            {['Features', 'Integrations', 'Pricing', 'Docs'].map((item, i) => (
              <motion.a
                key={item}
                href={`#${item.toLowerCase()}`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors"
              >
                {item}
              </motion.a>
            ))}
          </div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden md:flex items-center gap-4"
          >
            <LandingLoginButton
              initialOpenAuth={openAuth}
              redirectTo={nextPath}
              allowEmailPassword
              signInLabel="Get started"
              className={`px-5 py-2.5 bg-zinc-900 text-zinc-50 text-sm font-medium ${corners.mixedAlt} hover:bg-zinc-800 transition-all hover:shadow-lg hover:shadow-zinc-900/10`}
              signedInDisplay="user-button"
            />
          </motion.div>

          <button 
            className="md:hidden text-zinc-900"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-zinc-50 border-b border-zinc-200"
        >
          <div className="px-6 py-4 space-y-3">
            {['Features', 'Integrations', 'Pricing', 'Docs'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="block text-zinc-600 font-medium py-2">
                {item}
              </a>
            ))}
            <div className="pt-2 border-t border-zinc-200">
              <LandingLoginButton
                initialOpenAuth={openAuth}
                redirectTo={nextPath}
                allowEmailPassword
                signInLabel="Get started"
                signedInDisplay="user-button"
                className="w-full text-left px-0 py-2 text-zinc-600 font-medium hover:text-zinc-900 bg-transparent"
              />
            </div>
          </div>
        </motion.div>
      )}
    </nav>
  );
};

const Hero = () => {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 150]);
  const y2 = useTransform(scrollY, [0, 500], [0, -100]);

  return (
    <section className="relative min-h-screen bg-zinc-50 pt-32 pb-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className={`inline-flex items-center gap-2 px-4 py-2 bg-zinc-200/50 border border-zinc-300/50 ${corners.mixed} mb-8`}>
              <span className="w-2 h-2 rounded-full bg-zinc-400 animate-pulse" />
              <span className="text-xs font-medium text-zinc-600 uppercase tracking-wider">
                Now in Public Beta
              </span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-bold text-zinc-900 tracking-tight leading-[1.1] mb-6">
              Build faster with{' '}
              <span className="text-zinc-400">zinc-grade</span> infrastructure
            </h1>
            
            <p className="text-lg text-zinc-600 leading-relaxed mb-8 max-w-lg">
              The monochrome-first platform for modern development. 
              Seamless integrations, atomic deployments, and a design system 
              that respects your aesthetic.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <button className={`group px-8 py-4 bg-zinc-900 text-white font-medium ${corners.mixed} hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 hover:shadow-xl hover:shadow-zinc-900/10`}>
                Start Building Free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className={`px-8 py-4 bg-zinc-200 text-zinc-900 font-medium ${corners.mixedAlt} hover:bg-zinc-300 transition-colors`}>
                View Documentation
              </button>
            </div>

            <div className="mt-12 flex items-center gap-6 text-sm text-zinc-500">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-zinc-400" />
                <span>No credit card</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-zinc-400" />
                <span>14-day trial</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-zinc-400" />
                <span>Cancel anytime</span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            style={{ y: y1 }}
            className="relative"
          >
            <div className={`relative bg-zinc-200 p-2 ${corners.mixed} shadow-2xl shadow-zinc-900/5`}>
              <div className={`bg-zinc-100 ${corners.mixedAlt} p-6 aspect-square lg:aspect-[4/3] relative overflow-hidden`}>
                {/* Abstract UI Mockup */}
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-200/50 to-transparent" />
                <div className="relative space-y-4">
                  <div className="flex gap-2">
                    <div className={`w-32 h-8 bg-zinc-300/50 ${corners.organic}`} />
                    <div className={`w-16 h-8 bg-zinc-300/30 ${corners.mixed}`} />
                  </div>
                  <div className={`w-full h-48 bg-zinc-300/30 ${corners.mixedSoft} flex items-center justify-center`}>
                    <div className="grid grid-cols-3 gap-2 p-4 w-full">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className={`h-16 bg-zinc-400/20 ${corners.mixed}`} />
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <div className={`w-24 h-10 bg-zinc-900 ${corners.mixed}`} />
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating elements */}
            <motion.div 
              style={{ y: y2 }}
              className={`absolute -bottom-6 -left-6 bg-white p-4 shadow-xl ${corners.mixedAlt} border border-zinc-100`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 bg-zinc-100 ${corners.mixed} flex items-center justify-center`}>
                  <Zap className="w-5 h-5 text-zinc-600" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-zinc-900">Deploy Status</div>
                  <div className="text-xs text-zinc-500">Live in 12ms</div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const GradientDivider = ({ from, to }: { from: string, to: string }) => (
  <div className={`h-32 bg-gradient-to-b ${from} ${to}`} />
);

const Features = () => {
  const features = [
    {
      icon: Layers,
      title: "Atomic Components",
      description: "Build with precision using our zinc-scoped component library with mixed-radius geometry."
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "Bank-grade encryption with a monochrome security dashboard that focuses on what matters."
    },
    {
      icon: Zap,
      title: "Edge Deployment",
      description: "Deploy globally in seconds. Our zinc infrastructure ensures low-latency everywhere."
    }
  ];

  return (
    <section className="bg-zinc-100 py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl lg:text-5xl font-bold text-zinc-900 mb-4">
            Designed for distinction
          </h2>
          <p className="text-zinc-600 max-w-2xl mx-auto text-lg">
            Every pixel calibrated. Every interaction intentional. 
            A platform that respects the grayscale.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.2 }}
              whileHover={{ y: -5 }}
              className={`group bg-zinc-50 p-8 ${corners.mixed} border border-zinc-200/50 hover:shadow-xl hover:shadow-zinc-900/5 transition-all duration-500`}
            >
              <div className={`w-12 h-12 bg-zinc-200 ${corners.mixedAlt} flex items-center justify-center mb-6 group-hover:bg-zinc-900 transition-colors duration-500`}>
                <feature.icon className="w-6 h-6 text-zinc-600 group-hover:text-zinc-100 transition-colors duration-500" />
              </div>
              <h3 className="text-xl font-semibold text-zinc-900 mb-3">{feature.title}</h3>
              <p className="text-zinc-600 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-20 grid lg:grid-cols-2 gap-12 items-center"
        >
          <div className={`bg-zinc-200 p-8 ${corners.mixed} relative overflow-hidden`}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,_rgba(255,255,255,0.4)_0%,_transparent_50%)]" />
            <div className={`bg-zinc-50 h-64 ${corners.mixedAlt} relative z-10 flex items-center justify-center`}>
              <div className="text-center">
                <div className={`w-20 h-20 mx-auto bg-zinc-200 ${corners.mixed} mb-4 flex items-center justify-center`}>
                  <Layers className="w-10 h-10 text-zinc-400" />
                </div>
                <div className="h-2 w-32 bg-zinc-200 rounded-full mx-auto" />
              </div>
            </div>
          </div>
          
          <div className="space-y-6">
            <h3 className="text-3xl font-bold text-zinc-900">
              Asymmetric by design
            </h3>
            <p className="text-zinc-600 text-lg leading-relaxed">
              We embrace the 4px to 12px spectrum. Our interface uses varied corner radii 
              to create visual rhythm without color distraction. It's subtle, intentional, 
              and distinctly modern.
            </p>
            <ul className="space-y-4">
              {['Custom border radii', 'Zinc-scale typography', 'Contrast-first accessibility'].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-zinc-700">
                  <div className={`w-6 h-6 bg-zinc-300 ${corners.organic} flex items-center justify-center`}>
                    <Check className="w-3 h-3 text-zinc-700" />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Integrations = () => {
  return (
    <section className="bg-zinc-200 py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-6xl font-bold text-zinc-900 mb-6">
              Seamless connections
            </h2>
            <p className="text-zinc-700 text-lg mb-8 leading-relaxed">
              Integrate with your existing stack through our zinc-toned dashboard. 
              No colorful distractions, just pure functionality.
            </p>
            
            <div className="space-y-4">
              {[1, 2, 3].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className={`flex items-center gap-4 p-4 bg-zinc-100 ${corners.mixed} border border-zinc-300/50 hover:border-zinc-400 transition-colors cursor-pointer group`}
                >
                  <div className={`w-12 h-12 bg-zinc-300 ${corners.mixedAlt} flex items-center justify-center group-hover:bg-zinc-900 transition-colors`}>
                    <div className="w-6 h-6 bg-zinc-500 group-hover:bg-zinc-300 rounded-sm" />
                  </div>
                  <div className="flex-1">
                    <div className="h-2 w-24 bg-zinc-400 rounded-full mb-2" />
                    <div className="h-2 w-16 bg-zinc-300 rounded-full" />
                  </div>
                  <ChevronRight className="w-5 h-5 text-zinc-400" />
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className={`bg-zinc-300 p-12 ${corners.mixed} relative`}
          >
            <div className="grid grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.05 }}
                  className={`aspect-square bg-zinc-200 ${corners.mixedAlt} shadow-lg flex items-center justify-center`}
                >
                  <div className="text-center">
                    <div className={`w-8 h-8 mx-auto bg-zinc-400/50 ${corners.organic} mb-2`} />
                    <div className="h-1.5 w-12 bg-zinc-400/50 rounded-full mx-auto" />
                  </div>
                </motion.div>
              ))}
            </div>
            
            <div className="absolute -top-4 -right-4 bg-zinc-900 text-zinc-100 px-4 py-2 text-sm font-medium rounded-lg">
              200+ Integrations
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const Pricing = () => {
  const plans = [
    {
      name: "Starter",
      price: "0",
      description: "For personal projects and experimentation",
      features: ["3 projects", "10GB bandwidth", "Basic analytics", "Community support"]
    },
    {
      name: "Pro",
      price: "29",
      description: "For growing teams and professional use",
      features: ["Unlimited projects", "100GB bandwidth", "Advanced analytics", "Priority support", "Custom domains"],
      popular: true
    },
    {
      name: "Enterprise",
      price: "99",
      description: "For organizations requiring scale",
      features: ["Everything in Pro", "Unlimited bandwidth", "SLA guarantee", "Dedicated support", "SSO Authentication"]
    }
  ];

  return (
    <section className="bg-zinc-100 py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl lg:text-5xl font-bold text-zinc-900 mb-4">
            Simple, zinc-scale pricing
          </h2>
          <p className="text-zinc-600 text-lg">
            No hidden fees. No colorful upsells. Just straightforward value.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -8 }}
              className={`relative bg-zinc-50 ${corners.mixed} p-8 border ${
                plan.popular ? 'border-zinc-900' : 'border-zinc-200'
              } hover:shadow-2xl hover:shadow-zinc-900/10 transition-all duration-500`}
            >
              {plan.popular && (
                <div className={`absolute -top-4 left-1/2 -translate-x-1/2 bg-zinc-900 text-zinc-100 px-4 py-1 text-xs font-bold uppercase tracking-wider ${corners.mixedAlt}`}>
                  Most Popular
                </div>
              )}
              
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-zinc-900 mb-2">{plan.name}</h3>
                <p className="text-zinc-600 text-sm">{plan.description}</p>
              </div>

              <div className="mb-8">
                <span className="text-4xl font-bold text-zinc-900">${plan.price}</span>
                <span className="text-zinc-500">/month</span>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-zinc-700">
                    <Check className="w-4 h-4 text-zinc-500" />
                    {feature}
                  </li>
                ))}
              </ul>

              <button className={`w-full py-3 font-medium transition-all ${plan.popular ? `bg-zinc-900 text-zinc-50 ${corners.mixed} hover:bg-zinc-800` : `bg-zinc-200 text-zinc-900 ${corners.mixedAlt} hover:bg-zinc-300`}`}>
                Get Started
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="bg-zinc-900 text-zinc-400 py-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className={`w-8 h-8 bg-zinc-100 ${corners.mixed} flex items-center justify-center`}>
                <Zap className="w-4 h-4 text-zinc-900" />
              </div>
              <span className="text-xl font-semibold text-zinc-100">ZincFlow</span>
            </div>
            <p className="text-zinc-500 max-w-sm">
              The monochrome infrastructure platform for teams that value 
              precision over pizzazz.
            </p>
          </div>
          
          <div>
            <h4 className="text-zinc-100 font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-zinc-100 transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-zinc-100 transition-colors">Integrations</a></li>
              <li><a href="#" className="hover:text-zinc-100 transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-zinc-100 transition-colors">Changelog</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-zinc-100 font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-zinc-100 transition-colors">About</a></li>
              <li><a href="#" className="hover:text-zinc-100 transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-zinc-100 transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-zinc-100 transition-colors">Contact</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm">© 2024 ZincFlow. All rights reserved.</p>
          <div className="flex gap-6">
            <Github className="w-5 h-5 hover:text-zinc-100 cursor-pointer transition-colors" />
            <Twitter className="w-5 h-5 hover:text-zinc-100 cursor-pointer transition-colors" />
            <Linkedin className="w-5 h-5 hover:text-zinc-100 cursor-pointer transition-colors" />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default function LandingPage() {
  return (
    <div className="bg-zinc-50">
      <Navbar />
      
      <main>
        <Hero />
        
        <GradientDivider from="from-zinc-50" to="to-zinc-100" />
        
        <section id="features">
          <Features />
        </section>
        
        <GradientDivider from="from-zinc-100" to="to-zinc-200" />
        
        <section id="integrations">
          <Integrations />
        </section>
        
        <GradientDivider from="from-zinc-200" to="to-zinc-100" />
        
        <section id="pricing">
          <Pricing />
        </section>
        
        <GradientDivider from="from-zinc-100" to="to-zinc-900" />
        
        <Footer />
      </main>
    </div>
  );
}