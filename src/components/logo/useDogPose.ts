import { useEffect, useRef, useState } from "react";

export type DogPose = "still" | "blink" | "pant" | "scratch" | "asleep";
type Act = { pose: DogPose; seconds: number };

const BLINK: Act = { pose: "blink", seconds: 0.16 };
const PANT: Act = { pose: "pant", seconds: 2.5 };
const SCRATCH: Act = { pose: "scratch", seconds: 1.7 };

/** Little things to do every now and then, picked at random */
const FIDGETS = [BLINK, BLINK, BLINK, BLINK, PANT, SCRATCH];
const secondsBetween = () => 3 + Math.random() * 4;

/** How long the page is left alone for before the dog falls asleep */
const BEDTIME = 30;
const ACTIVITY = ["pointermove", "pointerdown", "keydown", "scroll"] as const;

/** How long each drawing is shown for, in poses with two of them */
const FRAME_SECONDS: Partial<Record<DogPose, number>> = {
  scratch: 0.13,
  asleep: 1.1,
};

/**
 * What the dog in the logo is up to. They fidget now and then, pant when
 * greeted, and sleep while nobody's using the page.
 */
export function useDogPose() {
  const [pose, setPose] = useState<DogPose>("still");
  const [frame, setFrame] = useState<0 | 1>(0);
  const pant = useRef(() => {});

  useEffect(() => {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let current: DogPose = "still";
    let next: number | undefined;
    let bedtime: number | undefined;

    const show = (pose: DogPose) => {
      current = pose;
      setPose(pose);
    };
    const act = ({ pose, seconds }: Act) => {
      clearTimeout(next);
      show(pose);
      next = window.setTimeout(rest, seconds * 1000);
    };
    const rest = () => {
      clearTimeout(next);
      show("still");
      next = window.setTimeout(() => {
        act(FIDGETS[Math.floor(Math.random() * FIDGETS.length)]);
      }, secondsBetween() * 1000);
    };
    const stayUp = () => {
      clearTimeout(bedtime);
      bedtime = window.setTimeout(() => {
        clearTimeout(next);
        show("asleep");
      }, BEDTIME * 1000);
      if (current === "asleep") rest();
    };

    const stop = () => {
      clearTimeout(next);
      clearTimeout(bedtime);
      ACTIVITY.forEach((type) => window.removeEventListener(type, stayUp));
      pant.current = () => {};
      show("still");
    };
    const start = () => {
      stop();
      if (reducedMotion.matches) return;
      ACTIVITY.forEach((type) => {
        window.addEventListener(type, stayUp, { passive: true });
      });
      pant.current = () => act(PANT);
      stayUp();
      rest();
    };

    start();
    reducedMotion.addEventListener("change", start);
    return () => {
      stop();
      reducedMotion.removeEventListener("change", start);
    };
  }, []);

  useEffect(() => {
    setFrame(0);
    const seconds = FRAME_SECONDS[pose];
    if (!seconds) return;
    const timer = setInterval(() => {
      setFrame((frame) => (frame === 0 ? 1 : 0));
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [pose]);

  return { pose, frame, greet: () => pant.current() };
}
