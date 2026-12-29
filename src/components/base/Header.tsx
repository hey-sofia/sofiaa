import { useEffect, useState, type CSSProperties } from "react";
import Logo from "../logo/Logo";
import { useDogPose } from "../logo/useDogPose";
import BaseButton from "./BaseButton";

const pages = [
  { title: "Experience", path: "/experience" },
  { title: "Education", path: "/education" },
  { title: "Projects", path: "/projects" },
  { title: "CV", path: "/cv" },
];

/**
 * How far down the page the bar drops in, and how far back up it leaves.
 * They're apart so that it doesn't flicker when scrolling around one point.
 */
const DROPS_IN_AT = 130;
const LEAVES_AT = 90;

type Props = {
  /** Title of the current page */
  title: string;
  /** Path of the current page */
  path: string;
};

type MenuButtonProps = { isOpen: boolean; onClick: () => void };

const MenuButton = ({ isOpen, onClick }: MenuButtonProps) => (
  <button
    type="button"
    className="btn smol menu-btn"
    aria-label="Menu"
    aria-expanded={isOpen}
    aria-controls="menu"
    onClick={onClick}
  >
    <i />
    <i />
    <i />
  </button>
);

/**
 * The logo and links at the top of the page, which scroll away with it, and
 * a small bar that drops in once they have.
 */
export default function Header({ title, path }: Props) {
  const [isMenuOpen, setMenuOpen] = useState(false);
  const [isDropped, setDropped] = useState(false);
  const { hoverHandlers, ...dog } = useDogPose();

  useEffect(() => {
    const update = () =>
      setDropped((isDropped) =>
        isDropped ? window.scrollY > LEAVES_AT : window.scrollY > DROPS_IN_AT,
      );
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const close = () => setMenuOpen(false);
    const closeOnEscape = ({ key }: KeyboardEvent) => {
      if (key === "Escape") close();
    };
    // the menu is only for narrow screens, such as before turning a phone
    const wide = matchMedia("(min-width: 640px)");
    window.addEventListener("keydown", closeOnEscape);
    wide.addEventListener("change", close);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      wide.removeEventListener("change", close);
    };
  }, [isMenuOpen]);

  const toggleMenu = () => setMenuOpen(!isMenuOpen);
  const links = (classes: string) =>
    pages.map((page, i) => (
      <li key={page.path} style={{ "--i": i } as CSSProperties}>
        <BaseButton
          {...page}
          classes={classes}
          isCurrent={path.replace(/\/$/, "") === page.path}
        />
      </li>
    ));
  const homeLink = (size: string) => (
    <a
      href="/"
      aria-label="Home"
      className={`${size} shrink-0 transition-transform hover:scale-[0.98] active:scale-[0.96] motion-reduce:transition-none`}
      {...hoverHandlers}
    >
      <Logo {...dog} />
    </a>
  );

  return (
    <div className={isMenuOpen ? "menu-open" : ""}>
      <header className="top-header">
        {homeLink("w-36 h-36")}
        <nav aria-label="Main" className="hidden sm:block">
          <ul className="flex gap-2.5">{links("nav-btn")}</ul>
        </nav>
        <div className="absolute right-4 sm:hidden">
          <MenuButton isOpen={isMenuOpen} onClick={toggleMenu} />
        </div>
      </header>

      <div className="menu-veil" onClick={() => setMenuOpen(false)}></div>
      <div className={`drop-bar ${isDropped || isMenuOpen ? "dropped" : ""}`}>
        <div className="drop-bar-box">
          <div className="flex items-center gap-2.5 py-1.5 px-2.5">
            {homeLink("w-[50px] h-[50px]")}
            <span className="flex-1 min-w-0 truncate font-excalifont text-[22px]">
              {title}
            </span>
            <nav aria-label="Main" className="hidden sm:block">
              <ul className="flex gap-2.5">{links("nav-btn")}</ul>
            </nav>
            <div className="sm:hidden">
              <MenuButton isOpen={isMenuOpen} onClick={toggleMenu} />
            </div>
          </div>
          <nav id="menu" aria-label="Menu" className="menu">
            <ul>{links("")}</ul>
          </nav>
        </div>
      </div>
    </div>
  );
}
