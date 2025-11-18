
import React from 'react';
import { BrainCircuitIcon, CitationIcon, DocumentIcon, LogoIcon, QuoteIcon, UploadIcon, UserIcon, StarIcon, CheckIcon } from './Icons';

type AuthAction = 'login' | 'signup';

interface LandingPageProps {
  onAuthAction: (action: AuthAction) => void;
}

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
  <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200/80 text-center transform hover:-translate-y-1 transition-transform duration-300">
    <div className="inline-block bg-blue-100 p-3 rounded-full mb-4">{icon}</div>
    <h3 className="text-lg font-bold text-slate-800 mb-2">{title}</h3>
    <p className="text-slate-600 text-sm">{children}</p>
  </div>
);

const AppPreview = () => (
    <div className="relative mt-16 w-full max-w-6xl mx-auto group">
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-indigo-600 rounded-2xl blur-lg opacity-25 group-hover:opacity-50 transition duration-1000 animate-tilt"></div>
        <div className="relative border-slate-700/50 border rounded-xl shadow-2xl bg-slate-800 p-2">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-6 bg-slate-800 rounded-t-lg border-2 border-b-0 border-slate-700/50"></div>
            <div className="aspect-video bg-slate-100 rounded-lg overflow-hidden">
                <img src="https://i.imgur.com/uGg0YpC.png" alt="ScholarSynth App Preview" className="w-full h-full object-cover object-left-top"/>
            </div>
        </div>
    </div>
);

const TestimonialCard: React.FC<{ name: string; role: string; avatar: string; children: React.ReactNode; }> = ({ name, role, avatar, children }) => (
    <div className="bg-white p-8 rounded-xl shadow-lg border border-slate-200/80 relative overflow-hidden">
        <QuoteIcon className="absolute -top-2 -left-2 h-20 w-20 text-slate-100/80 dark:text-slate-700/50" />
        <div className="relative">
            <div className="flex text-yellow-400 mb-4">
                {[...Array(5)].map((_, i) => <StarIcon key={i} className="h-5 w-5" />)}
            </div>
            <p className="text-slate-700 mb-6 italic">"{children}"</p>
            <div className="flex items-center">
                <img className="h-12 w-12 rounded-full object-cover" src={avatar} alt={name} />
                <div className="ml-4">
                    <p className="font-semibold text-slate-900">{name}</p>
                    <p className="text-sm text-slate-500">{role}</p>
                </div>
            </div>
        </div>
    </div>
);

const PricingCard: React.FC<{
    plan: string;
    price: string;
    description: string;
    features: string[];
    isPopular?: boolean;
    onSignUp: () => void;
}> = ({ plan, price, description, features, isPopular, onSignUp }) => (
    <div className={`rounded-3xl p-8 ring-1 ${isPopular ? 'ring-blue-600 bg-slate-100' : 'ring-slate-200'}`}>
        <h3 className={`text-lg font-semibold leading-8 ${isPopular ? 'text-blue-600' : 'text-slate-900'}`}>{plan}</h3>
        <p className={`mt-4 text-sm leading-6 text-slate-600`}>{description}</p>
        <p className="mt-6 flex items-baseline gap-x-1">
            <span className={`text-4xl font-bold tracking-tight text-slate-900`}>{price}</span>
            {price !== 'Free' && <span className={`text-sm font-semibold leading-6 text-slate-600`}>/month</span>}
        </p>
        <button
            onClick={onSignUp}
            className={`mt-6 block w-full rounded-md px-3 py-2 text-center text-sm font-semibold leading-6 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${isPopular ? 'bg-blue-600 text-white hover:bg-blue-500 focus-visible:outline-blue-600' : 'bg-white text-blue-600 ring-1 ring-inset ring-blue-200 hover:ring-blue-300'}`}
        >
            {plan === 'Free' ? 'Start for free' : 'Upgrade now'}
        </button>
        <ul role="list" className={`mt-8 space-y-3 text-sm leading-6 text-slate-600`}>
            {features.map((feature) => (
                <li key={feature} className="flex gap-x-3">
                    <CheckIcon className={`h-6 w-5 flex-none text-blue-600`} aria-hidden="true" />
                    {feature}
                </li>
            ))}
        </ul>
    </div>
);

const LandingPage: React.FC<LandingPageProps> = ({ onAuthAction }) => {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <header className="absolute inset-x-0 top-0 z-50">
        <nav className="flex items-center justify-between p-6 lg:px-8" aria-label="Global">
            <div className="flex lg:flex-1"><a href="#" className="-m-1.5 p-1.5"><LogoIcon className="h-8 w-auto text-blue-600"/></a></div>
            <div className="flex lg:flex-1 justify-end items-center gap-x-6">
                <a href="#pricing" className="text-sm font-semibold leading-6 text-slate-900 hover:text-blue-600">Pricing</a>
                <button onClick={() => onAuthAction('login')} className="text-sm font-semibold leading-6 text-slate-900 hover:text-blue-600">Log in <span aria-hidden="true">&rarr;</span></button>
                <button onClick={() => onAuthAction('signup')} className="rounded-md bg-blue-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500">Sign up</button>
            </div>
        </nav>
      </header>

      <main>
        <div className="relative isolate px-6 pt-14 lg:px-8">
            <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
                <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#80d4ff] to-[#3b82f6] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)' }}></div>
            </div>
            <div className="mx-auto max-w-4xl py-28 sm:py-36">
                <div className="text-center">
                    <div className="flex items-center justify-center gap-4 mb-6">
                        <LogoIcon className="h-16 w-16 text-blue-600"/>
                        <h1 className="text-5xl font-bold tracking-tight text-slate-900 sm:text-6xl">ScholarSynth</h1>
                    </div>
                    <p className="mt-6 text-lg leading-8 text-slate-600 max-w-2xl mx-auto">Turn your private documents into a searchable knowledge base. Get grounded, verifiable answers with citations—just like talking to a world-class research assistant.</p>
                    <div className="mt-10 flex items-center justify-center gap-x-6">
                        <button onClick={() => onAuthAction('signup')} className="rounded-md bg-blue-600 px-6 py-3 text-lg font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transform hover:scale-105 transition-all">Get Started for Free</button>
                    </div>
                </div>
                <AppPreview />
            </div>
        </div>

        <div id="features" className="bg-slate-100 py-24 sm:py-32">
            <div className="mx-auto max-w-5xl px-6 lg:px-8">
                <div className="text-center mb-12"><h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Your Research, Supercharged</h2><p className="mt-4 text-lg text-slate-600">ScholarSynth offers a suite of tools designed for academic rigor and efficiency.</p></div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <FeatureCard icon={<UploadIcon className="h-6 w-6 text-blue-600" />} title="Secure & Private">Upload your documents with confidence. Your files are processed securely and are never used for training.</FeatureCard>
                    <FeatureCard icon={<BrainCircuitIcon className="h-6 w-6 text-blue-600" />} title="Grounded Answers">Get answers generated exclusively from the information in your documents, preventing hallucinations.</FeatureCard>
                    <FeatureCard icon={<CitationIcon className="h-6 w-6 text-blue-600" />} title="Verifiable Citations">Every key piece of information is linked back to the source document for easy and instant verification.</FeatureCard>
                </div>
            </div>
        </div>

        <div id="pricing" className="bg-white py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
              <div className="mx-auto max-w-4xl text-center">
                  <h2 className="text-base font-semibold leading-7 text-blue-600">Pricing</h2>
                  <p className="mt-2 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">Pricing plans for every researcher</p>
              </div>
              <p className="mx-auto mt-6 max-w-2xl text-center text-lg leading-8 text-slate-600">
                  Start for free with a 3-day trial of our Pro features. No credit card required.
              </p>
              <div className="isolate mx-auto mt-16 grid max-w-md grid-cols-1 gap-8 lg:mx-0 lg:max-w-none lg:grid-cols-3">
                  <PricingCard
                      plan="Free"
                      price="Free"
                      description="For individuals getting started with their research."
                      features={['1 Project', 'Up to 5 documents', 'Standard Q&A', '3-day Pro Trial included']}
                      onSignUp={() => onAuthAction('signup')}
                  />
                  <PricingCard
                      plan="Pro"
                      price="$10"
                      description="For students and professional researchers."
                      features={['Unlimited Projects', 'Up to 100 documents/project', 'Multi-document analysis', 'Chat history export', 'Priority support']}
                      isPopular={true}
                      onSignUp={() => onAuthAction('signup')}
                  />
                  <PricingCard
                      plan="Pro Plus"
                      price="$18"
                      description="For power users and research teams."
                      features={['All Pro features', 'Larger document uploads', 'Higher AI usage limits', 'Team collaboration (coming soon)']}
                      onSignUp={() => onAuthAction('signup')}
                  />
              </div>
          </div>
        </div>

        <div className="py-24">
            <div className="mx-auto max-w-5xl px-6 lg:px-8">
                <div className="text-center mb-12"><h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Trusted by Researchers Worldwide</h2></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <TestimonialCard name="Dr. Eleanor Vance" role="Postdoctoral Researcher" avatar="https://i.pravatar.cc/150?img=1">ScholarSynth has transformed my literature review process. I can get cited summaries in seconds, which used to take hours. It's an indispensable part of my toolkit.</TestimonialCard>
                    <TestimonialCard name="Ben Carter" role="PhD Candidate" avatar="https://i.pravatar.cc/150?img=3">As a PhD candidate, I'm juggling dozens of papers at once. This tool helps me quickly synthesize information and find connections I would have otherwise missed. The citation feature is a lifesaver.</TestimonialCard>
                </div>
            </div>
        </div>
      </main>

      <footer className="bg-slate-100 border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
           <div className="flex justify-center space-x-6"><LogoIcon className="h-8 w-8 text-slate-500"/></div>
           <p className="mt-6 text-center text-xs leading-5 text-slate-500">&copy; 2025 ScholarSynth. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
