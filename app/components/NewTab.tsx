type Props = { href: string; className?: string; children: React.ReactNode };

/** A link that opens in a new tab. */
export default function NewTab({ href, className, children }: Props) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
