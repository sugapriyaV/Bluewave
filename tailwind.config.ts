import type { Config } from "tailwindcss";
export default { content:["./app/**/*.tsx","./components/**/*.tsx"],
theme:{extend:{colors:{primary:"#7A2E1D",cream:"#FBF4EC",gold:"#D9A441",ink:"#2B1D18",muted:"#6F5F55",deep:"#3A1A12"},
fontFamily:{serif:["var(--f-serif)","serif"],sans:["var(--f-sans)","sans-serif"]}}},plugins:[]} satisfies Config;
