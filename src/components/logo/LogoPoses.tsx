/**
 * The extra lines for each of the dog's poses. They're drawn at the scale of
 * the dog in sofi-pixi, which was traced from this logo.
 */
import { useId, type ReactNode } from "react";

type Frame = { frame: 0 | 1 };

const INK = "stroke-periwinkle-dark dark:stroke-periwinkle-darker";

const PoseGroup = ({ children }: { children: ReactNode }) => (
  <g
    transform="translate(37.8 .5) scale(.692)"
    className={INK}
    strokeWidth={13.5}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </g>
);

export const ShutEyes = () => (
  <PoseGroup>
    <path strokeWidth={15} d="M250 252C284 262 324 234 350 192" />
    <path strokeWidth={15} d="M350 288C378 312 418 288 434 238" />
  </PoseGroup>
);

/** One eye squeezed tighter than the other */
export const ScrunchedEyes = () => (
  <PoseGroup>
    <path strokeWidth={15} d="M250 252C284 262 324 234 350 192" />
    <path strokeWidth={15} d="M352 262L398 270L356 300" />
  </PoseGroup>
);

export const Tongue = ({ transform }: { transform: string }) => (
  <PoseGroup>
    <g transform={transform}>
      <path
        className="fill-[#f3b6cf]"
        d="M-20 0C-28 40 -30 84 -4 96C24 100 32 60 22 0"
      />
      <path strokeWidth={9} d="M0 14C-2 34 -2 48 0 62" />
    </g>
  </PoseGroup>
);

export const DroopyEar = () => (
  <PoseGroup>
    <path d="M338 152C330 112 290 104 252 122C206 142 176 186 128 206C150 238 196 240 232 224" />
  </PoseGroup>
);

export const ScratchingPaw = ({ frame }: Frame) => {
  const circle = useId();
  return (
    <>
      <clipPath id={circle}>
        <circle cx={255.5} cy={238} r={216} />
      </clipPath>
      <g clipPath={`url(#${circle})`}>
        <PoseGroup>
          <g
            transform={
              frame === 0
                ? "translate(516 258) rotate(-8)"
                : "translate(524 312) rotate(-12)"
            }
          >
            <path
              className="fill-periwinkle-light dark:fill-periwinkle-regular"
              d="M64 400C66 250 58 190 34 140C24 116 22 90 24 66C42 44 34 8 8 0C-22 -6 -46 14 -42 42C-40 56 -32 66 -24 72C-28 110 -24 140 -8 172C10 220 4 300 -4 400"
            />
            <path
              strokeWidth={9}
              d="M-16 4C-20 16 -18 24 -14 30M12 2C10 14 12 22 16 28"
            />
          </g>
          <path
            strokeWidth={10}
            d={
              frame === 0
                ? "M574 224C584 236 590 250 592 264M470 214C478 206 488 202 498 202"
                : "M584 276C592 290 596 304 596 318M478 262C484 252 492 248 502 246"
            }
          />
        </PoseGroup>
      </g>
    </>
  );
};

export const Snores = ({ frame }: Frame) => (
  <PoseGroup>
    {frame === 0 ? (
      <>
        <path strokeWidth={14} d="M362 122h36l-36 39.6h36" />
        <path strokeWidth={12} d="M418 76h26l-26 28.6h26" />
      </>
    ) : (
      <>
        <path strokeWidth={14} d="M366 110h36l-36 39.6h36" />
        <path strokeWidth={12} d="M422 64h26l-26 28.6h26" />
        <path strokeWidth={9} d="M460 34h15l-15 16.5h15" />
      </>
    )}
  </PoseGroup>
);
