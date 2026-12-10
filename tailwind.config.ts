import type { Config } from "tailwindcss";
export default { content:["./app/**/*.{ts,tsx}","./components/**/*.{ts,tsx}"],
theme:{extend:{colors:{ivory:"#F7F3EA",sand:"#E5D7BB",gold:"#B99B60",goldd:"#8A6F3A",ink:"#2E2620"},
fontFamily:{serif:["var(--font-serif)","serif"],sans:["var(--font-sans)","sans-serif"]}}},plugins:[]} satisfies Config;
