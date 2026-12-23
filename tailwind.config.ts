import type { Config } from "tailwindcss";
export default { content:["./app/**/*.{ts,tsx}","./components/**/*.{ts,tsx}"],
theme:{extend:{colors:{ivory:"#FFFFFF",sand:"#D6E4F7",gold:"#1570EF",goldd:"#0B57B7",ink:"#111111",mist:"#F3F4F6",chart:"#0B57B7"},
fontFamily:{serif:["var(--font-sans)","sans-serif"],sans:["var(--font-sans)","sans-serif"]}}},plugins:[]} satisfies Config;
