import { createElement, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown, ArrowRight, Check, Compass, Crown, Plus, UserRound, MapPin,
  Menu, MessageCircle, PenLine, UserPlus, X,
} from 'lucide-react';
import './landingPage.css';

const profiles = [
  {
    name: 'Maya Chen', role: 'Product designer', city: 'Bengaluru',
    photo: '/profile-1580489944761-15a19d654956.jpg',
    interests: ['Design systems', 'Figma', 'UX research'],
  },
  {
    name: 'Alex Morgan', role: 'Frontend engineer', city: 'London',
    photo: '/profile-1500648767791-00dcc994a43e.jpg',
    interests: ['React', 'Accessibility', 'Open source'],
  },
  {
    name: 'Sara Ali', role: 'Product manager', city: 'Mumbai',
    photo: '/profile-1534528741775-53994a69daeb.jpg',
    interests: ['Fintech', 'Analytics', 'User testing'],
  },
];

const steps = [
  [Compass, 'Find common ground', 'Browse profiles and see who shares your skills or works on problems you care about.'],
  [UserPlus, 'Choose who to meet', 'Send a request when someone catches your eye. You decide which invitations to accept.'],
  [MessageCircle, 'Start a conversation', 'Once you connect, open a private chat. Ask about a project or trade notes on a tool you both use.'],
  [PenLine, 'Share your work', 'Write a post about a recent launch, a tricky bug or a lesson from your last project.'],
];

const plans = [
  {
    name: 'Free', price: 0, path: '/signup', label: 'Create free account',
    description: 'Meet people and share your first posts.',
    features: ['5 connection requests per day', '10 chat messages per day', '3 blog posts per day'],
  },
  {
    name: 'Premium', price: 199, path: '/premium', label: 'View Premium',
    description: 'Connect, chat and publish without daily limits.',
    features: ['Unlimited connections', 'Unlimited chat messages', 'Unlimited blog posts', 'AI chat'],
  },
];

const questions = [
  ['Can I try Connexto without an account?', 'Yes. Try Pass and Connect in the profile preview above. The profiles are examples, so no one receives a request.'],
  ['How do I connect with someone?', 'Choose Connect on a profile to send a request. If they accept, you’ll find them in your connections and can start a private chat.'],
  ['Who can message me?', 'Only people you’ve connected with can send you private messages. You can decline any incoming connection request.'],
  ['Can I publish blog posts on the free plan?', 'Yes. You can publish up to three posts a day for free. Premium removes the daily posting limit.'],
  ['How do I upgrade to Premium?', 'Log in, open the Premium page and select Upgrade to Premium. You can keep using the free plan until you’re ready to upgrade.'],
];

function Brand() {
  return (
    <a href="#top" className="inline-flex items-center gap-2 text-xl font-bold tracking-tight text-primary-600">
      <span className="grid size-8 place-items-center rounded-lg bg-primary-600 text-base text-white">C</span>
      Connexto
    </a>
  );
}

const action = 'items-center justify-center gap-2 rounded-lg bg-gray-900 text-white font-medium shadow-sm transition-colors hover:bg-gray-800';

function ProfilePreview() {
  const [index, setIndex] = useState(0);
  const [sent, setSent] = useState(false);
  const person = profiles[index];

  function next() {
    setSent(false);
    setIndex((index + 1) % profiles.length);
  }

  return (
    <section id="preview" aria-label="Interactive profile preview" className="relative isolate mx-auto mt-3 w-[94%] scroll-mt-12 max-w-[370px]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 bottom-20 -z-10">
        <div className="connection-line absolute -inset-x-[12%] sm:-inset-x-[21%] inset-y-[8%] -rotate-[28deg] rounded-[50%] border border-primary-200" />
        <div className="connection-line absolute -inset-x-[12%] sm:-inset-x-[21%] inset-y-[8%] rotate-[28deg] rounded-[50%] border border-dashed border-primary-300" />
        <div className="absolute inset-2 -rotate-[7deg] rounded-3xl border border-primary-100 bg-primary-100" />
        <div className="absolute inset-2 rotate-[6deg] rounded-3xl border border-primary-200 bg-primary-200" />
      </div>
      {[1, 2].map(offset => (
        <img
          aria-hidden="true" key={offset}
          src={profiles[(index + offset) % profiles.length].photo}
          alt=""
          className={`pointer-events-none absolute z-10 size-10 rounded-full border-[3px] border-white object-cover shadow-md sm:size-16 md:size-11 xl:size-16 ${
            offset === 1
              ? '-left-5 top-[14%] sm:-left-20 md:-left-5 lg:-left-12 xl:-left-20'
              : '-right-5 top-[39%] sm:-right-20 md:-right-5 lg:-right-12 xl:-right-20'
          }`}
        />
      ))}
      <div className="rounded-2xl border border-gray-200 bg-white p-3 shadow-xl shadow-gray-200/60">
        <div aria-live="polite" aria-atomic="true">
          <div className="relative aspect-[1.13] overflow-hidden rounded-xl bg-stone-200">
            <img key={person.photo} className="profile-photo size-full object-cover object-top" src={person.photo} alt="" />
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent px-3 pt-16 pb-3 sm:px-5 sm:pb-4 text-white">
              <h2 className="text-xl sm:text-[26px] font-semibold tracking-tight">{person.name}</h2>
              <p className="flex flex-wrap items-center gap-1 text-[11px] min-[360px]:text-[13px]">{person.role}<MapPin className="ml-2" size={14} />{person.city}</p>
            </div>
          </div>
          <div className="flex min-h-16 flex-wrap items-center gap-1.5 py-3">
            {sent ? <p className="flex items-center gap-2 text-sm font-medium text-primary-700"><Check size={18} /> Request sent in preview</p> :
              person.interests.map(tag => <span key={tag} className="rounded-full bg-gray-100 px-2 py-1.5 text-[11px] sm:text-xs">{tag}</span>)}
          </div>
        </div>
        <div className="flex gap-2 pb-1 text-sm">
          <button onClick={next} className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-stone-200 py-3 font-medium hover:bg-stone-50">
            {sent ? 'Next profile' : <><X size={17} /> Pass</>}
          </button>
          {sent ? <Link className={`${action} inline-flex flex-[1.35]`} to="/signup">Join free <ArrowRight size={16} /></Link> :
            <button className={`${action} inline-flex flex-[1.35] cursor-pointer`} onClick={() => setSent(true)}><UserPlus size={17} /> Connect</button>}
        </div>
      </div>
      <div className="mt-9 flex w-full items-center justify-center gap-3 text-xs text-gray-600">
        Try the preview
        <div className="flex gap-1">
          {profiles.map((profile, i) => (
            <button key={profile.name} aria-label={`Preview ${profile.name}`} aria-pressed={index === i}
              onClick={() => { setIndex(i); setSent(false); }}
              className="grid size-10 cursor-pointer place-items-center">
              <span className={`h-2 rounded-full ${i === index ? 'w-6 bg-primary-600' : 'w-2 bg-gray-300'}`} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const wrap = 'mx-auto max-w-[1216px] px-5 sm:px-10';
const title = 'text-[1.7rem] leading-tight font-bold tracking-tight text-balance sm:text-4xl';
const links = [['features', 'How it works'], ['pricing', 'Pricing'], ['faq', 'FAQ']];

export default function Homepage() {
  const [open, setOpen] = useState(false);
  return (
    <div id="top" className="overflow-x-clip bg-white font-sans text-gray-900 selection:bg-primary-100">
      <header onKeyDown={event => { if (event.key === "Escape") setOpen(false); }} className="relative z-10 border-b border-gray-200 bg-white">
        <div className={`${wrap} flex h-16 items-center justify-between gap-4`}>
          <Brand />
          <nav id="landing-nav" aria-label="Main" className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col gap-1 border-t border-gray-100 bg-white px-5 py-3 md:border-0 text-sm font-medium shadow-lg md:static md:flex md:flex-row md:gap-9 md:p-0 md:shadow-none`}>
            {links.map(([id, label]) => <a key={id} onClick={() => setOpen(false)} className="flex min-h-11 items-center hover:text-primary-700" href={`#${id}`}>{label}</a>)}
            <Link className={`${action} my-2 flex py-3 sm:hidden`} to="/signup">Join free</Link>
          </nav>
          <div className="flex items-center gap-4 text-sm font-semibold sm:gap-7">
            <Link className="hover:underline" to="/login">Log in</Link>
            <Link className={`${action} hidden px-5 py-3 sm:inline-flex`} to="/signup">Join free <ArrowRight size={16} /></Link>
            <button className="-mr-2 grid size-11 place-items-center rounded-lg hover:bg-gray-100 md:hidden" aria-label="Toggle navigation" aria-controls="landing-nav" aria-expanded={open} onClick={() => setOpen(!open)}>
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main className="landing-content" onClick={() => setOpen(false)}>
        <section className="overflow-hidden border-b border-gray-200 bg-linear-to-b from-white to-primary-50/70 md:bg-linear-to-r">
          <div className={`${wrap} grid items-center gap-1 md:grid-cols-[1.25fr_1fr] md:gap-6`}>
            <div className="mx-auto max-w-2xl pt-10 sm:pt-14 text-center md:mx-0 md:py-20 md:text-left">
              <h1 className="text-[clamp(1.9rem,10vw,3.5rem)] leading-[1.08] font-bold tracking-[-0.05em] md:text-[clamp(2.25rem,4.9vw,4.25rem)]">
                Meet people who<br /><span className="text-primary-600">share your craft.</span>
              </h1>
              <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-pretty text-gray-600 sm:text-base md:mx-0 md:mt-6 lg:text-lg">
                Discover developers, designers and founders through their work. Start a private chat when you both connect.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:mt-8 sm:gap-3 md:justify-start">
                <Link className={`${action} inline-flex px-4 py-3.5 text-sm sm:px-5`} to="/signup">
                  Join free <ArrowRight size={17} />
                </Link>
                <a href="#preview" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-3.5 sm:px-5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50">
                  Try preview <ArrowDown size={16} />
                </a>
              </div>
            </div>
            <div className="landing-phone relative isolate mx-auto w-[min(65vw,280px)] md:w-full md:max-w-[320px] lg:max-w-[365px]">
              <div aria-hidden="true" className="absolute -inset-x-1/3 inset-y-0 -z-10 bg-[radial-gradient(#93c5fd_1px,transparent_1px)] [background-size:18px_18px] mask-radial-from-25% mask-radial-to-70% opacity-60" />
              <img
                src="/Connexto App Marketing Mockup.png"
                alt="Connexto’s Discover Connections screen with a developer profile and Pass and Connect buttons"
                width="941"
                height="1672"
                fetchPriority="high"
                className="w-full"
              />
            </div>
          </div>
        </section>
        <section id="features" className={`${wrap} grid items-center gap-8 py-12 md:grid-cols-2 md:gap-12 md:py-20`}>
          <div>
            <h2 className={`${title} text-center md:text-left`}>How Connexto works</h2>
            <div className="mx-auto mt-7 max-w-lg space-y-5 md:mx-0 md:mt-9 md:space-y-7">
              {steps.map(([Icon, heading, body]) => (
                <article key={heading} className="flex items-start gap-4">
                  <span className="rounded-lg bg-primary-50 p-2.5 sm:p-3 text-primary-600">
                    {createElement(Icon, { size: 22 })}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold tracking-tight sm:text-lg">{heading}</h3>
                    <p className="mt-1 max-w-md text-sm leading-[1.55] sm:leading-6 text-gray-600">{body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <ProfilePreview />
        </section>
        <section id="pricing" className="border-y border-gray-200 bg-gray-50 px-5 py-12 sm:py-20">
          <div className="mx-auto max-w-4xl">
            <div className="mb-7 text-center sm:mb-10">
              <h2 className={title}>Choose your plan</h2>
              <p className="mt-4 text-gray-600">Start free and upgrade when you reach your daily limits.</p>
            </div>
            <div className="grid gap-5 max-md:mx-auto max-md:max-w-md md:grid-cols-2">
              {plans.map(({ name, price, description, features, path, label }) => {
                const premium = name === 'Premium';
                return (
                  <article key={name} className={`relative isolate flex flex-col overflow-hidden rounded-2xl border p-6 sm:p-9 ${
                    premium ? 'border-gray-900 bg-gray-900 text-white shadow-xl shadow-gray-900/10' : 'border-gray-200 bg-white shadow-sm'
                  }`}>
                    {premium && (
                      <div aria-hidden="true" className="absolute -top-14 -right-10 -z-10 size-40 rounded-full border border-primary-400/30">
                        <div className="absolute -inset-6 rounded-full border border-primary-400/20" />
                        <div className="absolute -inset-12 rounded-full border border-primary-400/10" />
                        <span className="absolute bottom-4 left-6 size-2.5 rounded-full bg-primary-400 ring-4 ring-primary-400/15" />
                      </div>
                    )}
                    <h3 className="flex items-center gap-3 text-xl font-bold tracking-tight">
                      {premium ? <Crown className="text-primary-400" /> : <UserRound className="text-primary-600" />}
                      {name}
                    </h3>
                    <p className="mt-4 flex items-baseline sm:mt-7 gap-2">
                      <strong className="text-4xl font-bold sm:text-5xl tracking-tight">₹{price}</strong>
                      <span className={premium ? 'text-gray-300' : 'text-gray-600'}>/ month</span>
                    </p>
                    <p className={`mt-3 text-sm leading-6 ${premium ? 'text-gray-300' : 'text-gray-600'}`}>{description}</p>
                    <ul className={`my-5 flex-1 space-y-3 border-t pt-5 sm:my-7 sm:space-y-4 sm:pt-7 text-sm ${premium ? 'border-white/15' : 'border-gray-200'}`}>
                      {features.map(feature => (
                        <li key={feature} className="flex items-center gap-3">
                          <Check size={18} strokeWidth={2.5} className={premium ? 'text-primary-400' : 'text-primary-600'} />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <Link to={path} className={`flex items-center justify-center gap-2 rounded-lg py-3.5 text-sm font-semibold transition-colors ${
                      premium ? 'bg-primary-700 text-white hover:bg-primary-800' : 'border border-gray-300 hover:bg-gray-50'
                    }`}>
                      {label} <ArrowRight size={16} />
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
        <section id="faq" className="mx-auto max-w-3xl px-5 py-12 sm:py-20">
          <h2 className={`${title} mb-7 text-center sm:mb-10`}>Frequently asked questions</h2>
          <div className="space-y-3">
            {questions.map(([question, answer]) => (
              <details key={question} className="group rounded-xl border border-gray-200 transition-colors hover:border-gray-300 open:border-primary-200 open:bg-primary-50/50">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-4 text-[15px] font-semibold sm:py-5 sm:text-base tracking-tight focus-visible:outline-primary-600 sm:px-6 [&::-webkit-details-marker]:hidden">
                  {question}
                  <Plus size={20} className="shrink-0 text-gray-500 transition-transform group-open:rotate-45 group-open:text-primary-700 motion-reduce:transition-none" />
                </summary>
                <p className="px-4 pb-6 text-[15px] leading-7 text-gray-600 sm:pr-16 sm:pl-6">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className={`${wrap} flex flex-wrap items-center justify-between gap-6 border-t border-gray-200 py-9`}>
        <Brand />
        <Link to="/signup" className="inline-flex items-center gap-2 font-semibold hover:underline">Join free <ArrowRight size={17} /></Link>
      </footer>
    </div>
  );
}
