type BaseButtonProps = {
  title: string;
  path: string;
  target?: string;
  download?: boolean;
  classes?: string;
  /** Whether it links to the page it's on */
  isCurrent?: boolean;
};

export default function BaseButton({
  title,
  path,
  target = "_self",
  download,
  classes = "",
  isCurrent,
}: BaseButtonProps) {
  return (
    <a
      href={path}
      className={`btn ${classes}`}
      target={target}
      download={download}
      aria-current={isCurrent ? "page" : undefined}
    >
      {title}
    </a>
  );
}
