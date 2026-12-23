"use client";
import {useEffect,useRef} from "react";
type B={x:number;y:number;r:number;vy:number;sw:number;ph:number;sp:number;a:number};
export default function Bubbles({count=26}:{count?:number}){const ref=useRef<HTMLCanvasElement>(null);
useEffect(()=>{const c=ref.current!;const g=c.getContext("2d")!;let w=0,h=0,raf=0,t=0;const dpr=Math.min(window.devicePixelRatio||1,2);
const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mk=(init:boolean):B=>({x:Math.random()*w,y:init?Math.random()*h:h+10,r:1.2+Math.random()*3,vy:.12+Math.random()*.35,sw:6+Math.random()*18,ph:Math.random()*6.28,sp:.4+Math.random()*.9,a:.35+Math.random()*.4});
let bs:B[]=[];
const size=()=>{w=window.innerWidth;h=window.innerHeight;c.width=w*dpr;c.height=h*dpr;c.style.width=w+"px";c.style.height=h+"px";g.setTransform(dpr,0,0,dpr,0,0);const n=w<640?Math.round(count*.5):count;bs=Array.from({length:n},()=>mk(true))};
let lw=window.innerWidth,lh=window.innerHeight;const onResize=()=>{if(window.innerWidth===lw&&Math.abs(window.innerHeight-lh)<180)return;lw=window.innerWidth;lh=window.innerHeight;size()};size();window.addEventListener("resize",onResize);
const draw=()=>{t+=.016;g.clearRect(0,0,w,h);for(const b of bs){b.y-=b.vy;const x=b.x+Math.sin(t*b.sp+b.ph)*b.sw;if(b.y<-10){Object.assign(b,mk(false));b.x=Math.random()*w}
const tw=.75+.25*Math.sin(t*1.6+b.ph);g.beginPath();g.arc(x,b.y,b.r,0,6.283);g.fillStyle=`rgba(255,255,255,${b.a*tw})`;g.fill();g.lineWidth=.6;g.strokeStyle=`rgba(8,122,125,${.4*tw})`;g.stroke()}
raf=requestAnimationFrame(draw)};
if(reduce)draw();else raf=requestAnimationFrame(draw);if(reduce)cancelAnimationFrame(raf);
const vis=()=>{if(document.hidden)cancelAnimationFrame(raf);else if(!reduce)raf=requestAnimationFrame(draw)};document.addEventListener("visibilitychange",vis);
return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",onResize);document.removeEventListener("visibilitychange",vis)}},[count]);
return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-30"/>}
