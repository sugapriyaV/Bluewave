/* Shared validation helpers (used by the public site and the admin) */
export const cleanName=(v:string)=>v.replace(/[^A-Za-z ]/g,"").replace(/^ +/,"").replace(/ {2,}/g," ").slice(0,80);
export const cleanPhone=(v:string)=>v.replace(/\D/g,"").slice(0,10);
export const nameErr=(v:string)=>!v.trim()?"Please enter your name.":v.trim().length<2?"Name must have at least 2 letters.":"";
export const phoneErr=(v:string)=>!v?"Please enter your mobile number.":v.length<10?"Enter all 10 digits of your mobile number.":!/^[6-9]\d{9}$/.test(v)?"Enter a valid Indian mobile number (starts with 6, 7, 8 or 9).":"";
export const emailErr=(v:string,required=true)=>!v.trim()?(required?"Please enter your email.":""):!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())||v.length>120?"Enter a valid email address.":"";
export const urlErr=(v:string,required=false)=>!v.trim()?(required?"This link is required.":""):!/^https?:\/\/[^\s]+\.[^\s]{2,}$/i.test(v.trim())?"Enter a valid link starting with https://":"";
export const intErr=(v:number,min:number,max:number,label:string)=>!Number.isFinite(v)||!Number.isInteger(v)?`${label} must be a whole number.`:v<min||v>max?`${label} must be between ${min} and ${max}.`:"";
export const textErr=(v:string,label:string,min=2,max=100)=>!v.trim()?`${label} is required.`:v.trim().length<min?`${label} must be at least ${min} characters.`:v.length>max?`${label} must be ${max} characters or fewer.`:"";
export const today=()=>new Date().toLocaleDateString("en-CA");
