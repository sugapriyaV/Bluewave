"use client";
import {useState} from "react";
import {Eye, EyeOff} from "lucide-react";

/* Password box with an eye button. Open eye = password shown as text. Crossed eye = password hidden as dots. */
export default function PasswordInput({value, onChange, className, autoComplete = "new-password"}: {value: string; onChange: (v: string) => void; className: string; autoComplete?: string}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input type={show ? "text" : "password"} autoComplete={autoComplete} className={className + " !pr-14"} value={value} onChange={(e) => onChange(e.target.value)} />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} className="absolute right-4 top-1/2 -translate-y-1/2 text-ink/60 transition hover:text-ink">
        {show ? <Eye size={20} /> : <EyeOff size={20} />}
      </button>
    </div>
  );
}
