"use client";
import {createContext,useContext} from "react";
export type SiteInfo={wa:string;phone:string;email:string;instagram:string;address:string;embed:string;mapLink:string};
const C=createContext<SiteInfo>({wa:"917200039766",phone:"+91 72000 39766",email:"",instagram:"",address:"",embed:"",mapLink:""});
export const SiteProvider=({value,children}:{value:SiteInfo;children:React.ReactNode})=><C.Provider value={value}>{children}</C.Provider>;
export const useSite=()=>{const s=useContext(C);return {...s,waLink:(m:string)=>`https://wa.me/${s.wa}?text=${encodeURIComponent(m)}`}};
