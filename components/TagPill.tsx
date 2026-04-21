import Link from "next/link";

const CLASS: Record<string, string> = {
  default: "tag",
  violet: "tag tag-violet",
  magenta: "tag tag-magenta",
  amber: "tag tag-amber",
};

function hashTone(tag: string): keyof typeof CLASS {
  let h = 0;
  for (let i = 0; i < tag.length; i++) h = (h * 31 + tag.charCodeAt(i)) | 0;
  const tones: Array<keyof typeof CLASS> = ["default", "violet", "magenta", "amber"];
  return tones[Math.abs(h) % tones.length];
}

type Props = {
  tag: string;
  onClick?: () => void;
  href?: string;
  active?: boolean;
};

export function TagPill({ tag, onClick, href, active }: Props) {
  const tone = hashTone(tag);
  const className = `${CLASS[tone]} transition-transform hover:-translate-y-px ${
    active ? "ring-1 ring-cyan/60 shadow-[0_0_16px_rgba(255,106,26,0.3)]" : ""
  }`;

  if (href) {
    return (
      <Link href={href} className={className}>
        {tag}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {tag}
      </button>
    );
  }
  return <span className={className}>{tag}</span>;
}
