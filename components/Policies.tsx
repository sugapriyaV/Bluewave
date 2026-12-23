import {RULES, ROOM_RULES, CANCELLATION} from "@/lib/data";

/* Rules & timings plus the cancellation policy. Shared by the villa page, room page and the booking pop-up. */
export default function Policies({room = false, compact = false}: {room?: boolean; compact?: boolean}) {
  const rules = room ? ROOM_RULES : RULES;
  return (
    <div className="space-y-5 text-sm leading-relaxed text-ink/80">
      <ul className="space-y-2">{rules.map((r) => <li key={r} className="flex gap-3"><span>📌</span>{r}</li>)}</ul>
      <div>
        <h3 className="text-base font-semibold text-ink">Cancellation policy</h3>
        <ul className="mt-2 space-y-2">
          {CANCELLATION.map((c) => <li key={c.t} className="flex gap-3"><span>{c.ok ? "✅" : "❌"}</span><span><b className="font-semibold text-ink">{c.t}:</b> {c.d}</span></li>)}
        </ul>
      </div>
    </div>
  );
}
