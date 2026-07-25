"use client";

import { useState } from "react";
import { BiMenu } from "react-icons/bi";
import "./header.css";

export function BurgerMenu() {
  const [isOpen, setOpen] = useState(false);

  return (
    <>
      <button onClick={() => setOpen(!isOpen)} className="min-lg:hidden">
        <BiMenu size={32} />
      </button>

      <div
        className={`menu drop-down hidden max-lg:block ${isOpen ? "open" : ""}`}
      >
        <ul>
          <li>
            <a href="">Home</a>
          </li>
          <li>
            <a href="">About</a>
          </li>
          <li>
            <a href="">Courses</a>
          </li>
          <li>
            <a href="">Teachers</a>
          </li>
          <li className="shrink-0">
            <a href="">Success Stories</a>
          </li>
          <li>Contact</li>
        </ul>
      </div>
    </>
  );
}
