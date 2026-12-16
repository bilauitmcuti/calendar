import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';

export function SiteFooter() {
  return (
    <footer
      data-site-footer=""
      className="mt-8 border-t border-border pt-4 pb-12 standalone:hidden"
      aria-label="Footer"
    >
      <ul className="flex flex-col text-sm">
        {FOOTER_LINKS.map((link) => (
          <li key={link.href} className="py-2.5">
            <a
              href={link.href}
              {...(link.isExternal && { target: '_blank', rel: 'noopener noreferrer' })}
              className="inline-flex items-center gap-1 font-medium text-primary underline-offset-2 hover:underline"
            >
              {link.label}
              <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" aria-hidden />
              {link.isExternal && <span className="sr-only"> (opens in new tab)</span>}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}

const FOOTER_LINKS = [
  { label: 'Plan by Month', href: '/calendar', isExternal: false },
  { label: 'MCP Server', href: '/mcp', isExternal: false },
  { label: 'Find My Internship', href: '/internship', isExternal: true },
] as const;
