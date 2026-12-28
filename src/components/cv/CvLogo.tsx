import { Path, Svg } from "@react-pdf/renderer";
import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import Logo from "../logo/Logo";

/** Light-mode equivalents of the Tailwind classes used by the logo */
const fills: Record<string, string> = {
  "fill-periwinkle-regular": "#B7C3F3",
  "fill-periwinkle-light": "#D1DAFC",
  "fill-periwinkle-dark": "#565491",
};

type LogoPath = { d: string; fill: string };
type LogoProps = { d: string; className: string; children?: ReactNode };

/** Finds every path in the website's logo, so the artwork isn't duplicated */
const collectPaths = (node: ReactNode): LogoPath[] =>
  Children.toArray(node).flatMap((child) => {
    if (!isValidElement(child)) return [];

    const { type, props } = child as ReactElement<LogoProps>;
    if (typeof type === "function") {
      return collectPaths((type as (props: LogoProps) => ReactNode)(props));
    }
    if (type !== "path") return collectPaths(props.children);

    const fillClass = props.className
      .split(/\s+/)
      .find((name) => name in fills);
    if (!fillClass) {
      throw new Error(`No PDF colour for logo path: "${props.className}"`);
    }
    return [{ d: props.d, fill: fills[fillClass] }];
  });

export default function CvLogo({ size }: { size: number }) {
  return (
    <Svg viewBox="0 0 512 512" style={{ width: size, height: size }}>
      {collectPaths(<Logo />).map((path, i) => (
        <Path key={i} {...path} />
      ))}
    </Svg>
  );
}
