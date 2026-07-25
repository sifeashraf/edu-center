"use client";
import "../../globals.css";
import { useState, useEffect, useRef } from "react";

const CARDS = [
  { title: "500+ Students", description: "Learning with us every year" },
  { title: "95% Success Rate", description: "Consistent academic excellence" },
  { title: "Expert Teachers", description: "Years of classroom experience" },
  { title: "12 Campuses", description: "Across the country" },
  { title: "Since 1998", description: "Decades of trusted education" },
];

const STEP_DURATION = 3000;

export default function OurAdvantge() {
  const totalSteps = CARDS.length * 2;
  const [step, setStep] = useState(0);
  const stepRef = useRef(0);

  useEffect(() => {
    const id = setInterval(() => {
      stepRef.current = (stepRef.current + 1) % totalSteps;
      setStep(stepRef.current);
    }, STEP_DURATION);
    return () => clearInterval(id);
  }, [totalSteps]);

  const isFlipped = (cardIndex) => {
    if (step < CARDS.length) {
      return cardIndex <= step - 1;
    } else {
      const reverseStep = step - CARDS.length;
      return cardIndex > reverseStep;
    }
  };

  const animating = (cardIndex) => {
    if (step < CARDS.length) {
      return step === cardIndex + 1;
    } else {
      return step - CARDS.length === cardIndex;
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 w-full max-w-7xl mx-auto p-4">
      {CARDS.map((card, i) => (
        <StatCard
          key={i}
          title={card.title}
          description={card.description}
          flipped={isFlipped(i)}
          animating={animating(i)}
        />
      ))}
    </div>
  );
}

function StatCard({ title, description, flipped, animating }) {
  const titleClass = [
    "card-title absolute inset-0 flex items-center justify-center p-4 text-center font-bold text-lg",
    animating ? (flipped ? "slide-out-up" : "slide-in-up") : "",
    !animating && flipped ? "hidden" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const descClass = [
    "card-desc absolute inset-0 flex items-center justify-center p-4 text-center text-gray-700",
    animating ? (flipped ? "slide-in-up" : "slide-out-up") : "",
    !animating && !flipped ? "hidden" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="relative w-full min-h-[140px] bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
      <span className={titleClass}>{title}</span>
      <span className={descClass}>{description}</span>
    </div>
  );
}