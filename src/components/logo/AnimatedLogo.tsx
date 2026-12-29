import type { RefObject } from "react";
import Logo from "./Logo";
import { useDogPose } from "./useDogPose";

type Props = {
  /** The dog pants when this is hovered over */
  target: RefObject<HTMLElement | null>;
};

export default function AnimatedLogo({ target }: Props) {
  return <Logo {...useDogPose(target)} />;
}
