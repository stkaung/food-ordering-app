import { PAYMENT_ACCOUNT_HOLDER, PAYMENT_PHONE } from "../lib/payment";

export default function PaymentMethods({ compact = false }) {
    return (
        <section className={compact ? "overflow-hidden rounded-lg border border-line bg-paper" : "overflow-hidden rounded-lg border border-line bg-paper"} aria-label="Payment methods">
            {!compact && <div className="border-b border-line px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-moss">Payment details</p>
                <p className="mt-1 text-sm leading-5 text-muted">Send via either mobile wallet</p>
            </div>}
            <div className="grid gap-3 px-4 py-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Payment number</p>
                    <p className="mt-1 font-mono text-lg font-bold text-ink">{PAYMENT_PHONE}</p>
                </div>
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Account holder</p>
                    <p className="mt-1 text-sm font-bold text-ink">{PAYMENT_ACCOUNT_HOLDER}</p>
                </div>
            </div>
            <div className="flex items-center justify-center gap-3 border-t border-line px-4 py-2">
                <p className="shrink-0 text-xs font-bold uppercase tracking-[0.12em] text-muted">We accept</p>
                <img src="/kbz-pay.png" alt="KBZ Pay" width="240" height="240" className="h-8 w-8 object-contain" />
                <img src="/aya-pay.png" alt="AYA Pay" width="512" height="512" className="h-8 w-8 object-contain" />
            </div>
        </section>
    );
}
