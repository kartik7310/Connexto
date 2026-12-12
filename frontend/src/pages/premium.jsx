import { useEffect, useState } from "react";
import { Check, Crown } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import subscriptionService from "../services/subscription";
import profileService from "../services/profileService";
import { addUser } from "../store/store-slices/userSlice";
import { isUserPremium } from "../utils/constants";

const plans = [
  { name: "Free", price: 0, features: ["5 connection requests per day", "10 chat messages per day", "3 blog posts per day"] },
  { name: "Premium", price: 199, features: ["Unlimited connections", "Unlimited chat messages", "Unlimited blog posts", "AI chat"] },
];

export default function PricingPage() {
  const dispatch = useDispatch();
  const user = useSelector(state => state.user.user);
  const active = isUserPremium(user);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function refresh() {
      try {
        const { data } = await profileService.getProfile();
        if (mounted) dispatch(addUser(data));
      } catch {
        setError("Couldn’t refresh your plan. Reload to check your membership.");
      }
    }
    function onShow(event) { if (event.persisted) { setBusy(false); refresh(); } }
    window.addEventListener("pageshow", onShow);
    window.addEventListener("focus", refresh);
    return () => {
      mounted = false;
      window.removeEventListener("pageshow", onShow);
      window.removeEventListener("focus", refresh);
    };
  }, [dispatch]);

  async function upgrade() {
    if (active || busy) return;
    setBusy(true);
    setError("");
    try {
      const { url } = await subscriptionService.createOrder("PREMIUM");
      if (!url) throw new Error();
      window.location.assign(url);
    } catch (err) {
      if (err.response?.status === 409) {
        try {
          const { data } = await profileService.getProfile();
          dispatch(addUser(data));
          if (isUserPremium(data)) return;
        } catch { /* Show the checkout message below. */ }
        finally { setBusy(false); }
      }
      setError(err.response?.data?.message || "Couldn’t start checkout. Please try again.");
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-4xl px-5 py-10 sm:py-16">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">{active ? "Your Premium membership" : "Choose your plan"}</h1>
        <p className="mt-3 text-sm text-gray-600">
          {active ? "Premium is active through " + new Date(user.subscriptionEndDate).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "Upgrade for unlimited connections, chats and posts."}
        </p>
        {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {plans.map(plan => {
          const premium = plan.name === "Premium";
          const current = premium === active;
          return (
            <article key={plan.name} className={`flex flex-col rounded-2xl border p-7 shadow-sm ${premium ? "border-gray-900 bg-gray-900 text-white" : "border-gray-200 bg-white text-gray-900"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-xl font-bold">{premium && <Crown className="text-primary-400" />}{plan.name}</h2>
                {current && <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-800">Current plan</span>}
              </div>
              <p className="my-6"><strong className="text-4xl tracking-tight">₹{plan.price}</strong> / month</p>
              <ul className="mb-8 flex-1 space-y-4 text-sm">
                {plan.features.map(feature => <li key={feature} className="flex gap-3"><Check className="text-primary-500" size={18} />{feature}</li>)}
              </ul>
              {premium && <button disabled={active || busy} onClick={upgrade} className="cursor-pointer rounded-lg bg-primary-700 py-3 text-sm font-semibold hover:bg-primary-800 disabled:cursor-default disabled:bg-gray-700">
                {active ? "Premium active" : busy ? "Opening checkout…" : "Upgrade to Premium"}
              </button>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
