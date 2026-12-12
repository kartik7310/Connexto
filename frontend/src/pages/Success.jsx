import { useEffect, useState } from "react";
import { Check, Crown, Download, LoaderCircle, RefreshCw } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import subscriptionService from "../services/subscription";
import { updateMembership } from "../store/store-slices/userSlice";

const dateLabel = value => new Date(value).toLocaleDateString("en-IN", { dateStyle: "medium" });

export default function Success() {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  return <Confirmation key={sessionId} sessionId={sessionId} />;
}

function Confirmation({ sessionId }) {
  const dispatch = useDispatch();
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(Boolean(sessionId));

  useEffect(() => {
    if (!sessionId) return;
    let stopped = false;
    let timer;
    async function verify(count = 0) {
      try {
        const result = await subscriptionService.confirm(sessionId);
        if (stopped) return;
        dispatch(updateMembership(result.membership));
        setPayment(result);
        if (result.receipt === "sending" && count < 5) {
          timer = setTimeout(() => verify(count + 1), 2500);
          return;
        }
      } catch (err) {
        if (stopped) return;
        if (err.response?.status === 409 && count < 3) {
          timer = setTimeout(() => verify(count + 1), 2000);
          return;
        }
        setError("We couldn’t verify the latest status. Check again before making another payment.");
      }
      setBusy(false);
    }
    verify();
    return () => { stopped = true; clearTimeout(timer); };
  }, [sessionId, attempt, dispatch]);

  const details = payment?.details;
  const retry = () => {
    setError("");
    setBusy(true);
    setAttempt(value => value + 1);
  };

  return (
    <section className="mx-auto max-w-lg px-4 py-8 sm:py-16">
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white text-center shadow-xl shadow-gray-200/50">
        <div className="bg-linear-to-b from-primary-50 to-white px-5 pt-8">
          <div className="mx-auto mb-5 grid size-14 place-items-center rounded-full bg-primary-600 text-white ring-8 ring-primary-100">
            {payment ? <Check size={30} /> : busy ? <LoaderCircle className="motion-safe:animate-spin" /> : <RefreshCw />}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900" aria-live="polite">
            {payment ? "Payment confirmed" : busy ? "Checking your payment…" : "Payment not verified"}
          </h1>
          {payment && <p className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-primary-700"><Crown size={17} /> Connexto Premium is active</p>}
        </div>
        <div className="space-y-5 p-5 sm:p-8">
          {details && (
            <>
              <dl className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm">
                {[
                  ["Amount paid", details.amount],
                  ["Payment date", details.date],
                  ["Invoice", details.transactionId],
                  ["Active until", dateLabel(payment.membership.subscriptionEndDate)],
                ].map(([label, value]) => (
                  <div className="flex justify-between gap-4 py-3" key={label}>
                    <dt className="shrink-0 text-gray-600">{label}</dt>
                    <dd className="text-right font-semibold break-all text-gray-900">{value}</dd>
                  </div>
                ))}
              </dl>
              {details.invoiceUrl && <a className="inline-flex items-center gap-2 text-sm font-semibold text-primary-700 hover:underline" href={details.invoiceUrl} target="_blank" rel="noreferrer"><Download size={16} /> View invoice</a>}
              <p role="status" className="text-sm text-gray-600">
                {payment.receipt === "sent" ? "Your receipt was submitted for delivery to your account email."
                  : payment.receipt === "failed" ? "Your plan is active, but we couldn’t email your receipt."
                  : "Your receipt is being processed."}
              </p>
            </>
          )}
          {!sessionId && <p className="text-sm text-gray-600">Open the confirmation link from your checkout to verify a payment.</p>}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {sessionId && !busy && payment?.receipt !== "sent" && (
            <button onClick={retry} className="w-full cursor-pointer rounded-lg border border-gray-300 py-3 text-sm font-semibold hover:bg-gray-50">
              {payment?.receipt === "failed" ? "Retry receipt email" : "Check again"}
            </button>
          )}
          <Link to="/feed" className="block rounded-lg bg-gray-900 py-3 text-sm font-semibold text-white hover:bg-gray-800">Go to feed</Link>
        </div>
      </div>
    </section>
  );
}
