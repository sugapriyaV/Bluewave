import "./globals.css";import type {Metadata} from "next";import {Cormorant_Garamond,Manrope} from "next/font/google";
import Navbar from "@/components/Navbar";import Floating from "@/components/Floating";
const serif=Cormorant_Garamond({subsets:["latin"],weight:["500","600"],variable:"--f-serif"});const sans=Manrope({subsets:["latin"],variable:"--f-sans"});
export const metadata:Metadata={title:"Bluewave Villa – Private Beach Villas on ECR",description:"Private beachside villas near Mahabalipuram. Enquire and book on WhatsApp."};
export default function R({children}:{children:React.ReactNode}){return <html lang="en" className={`${serif.variable} ${sans.variable}`}><body><Navbar/>{children}<Floating/></body></html>}
