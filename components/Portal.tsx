"use client";
import {useEffect, useState} from "react";
import {createPortal} from "react-dom";
/* Renders pop-ups on <body> so animated/transformed parents can never clip or mis-position them. */
export default function Portal({children}: {children: React.ReactNode}) {
  const [m, setM] = useState(false);
  useEffect(() => { setM(true); }, []);
  return m ? createPortal(children, document.body) : null;
}
