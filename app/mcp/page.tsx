'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowLeft01Icon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { copyTextToClipboard } from '@/lib/web-share';

const MCP_SERVER_URL = 'https://mcp.bilauitmcuti.com/mcp';
const GROK_BOT_ADD_PROMPT = `Add this MCP server: ${MCP_SERVER_URL}`;
const DOCS_MCP_SEARCH_URL = 'https://docs.bilauitmcuti.com/mcp';
const MCP_DOCS_URL = 'https://docs.bilauitmcuti.com/mcp-server';
const CLAUDE_DIRECTORY_URL = 'https://claude.ai/directory/bilauitmcuti';

export default function McpPage() {
  const router = useRouter();
  const [headerVisible, setHeaderVisible] = useState(true);
  const [copied, setCopied] = useState(false);
  const [grokPromptCopied, setGrokPromptCopied] = useState(false);
  const lastScrollTop = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const currentScrollTop = window.scrollY;
      if (currentScrollTop <= 10 || currentScrollTop < lastScrollTop.current) {
        setHeaderVisible(true);
      } else if (currentScrollTop > lastScrollTop.current) {
        setHeaderVisible(false);
      }
      lastScrollTop.current = currentScrollTop;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleCopy = useCallback(async () => {
    const ok = await copyTextToClipboard(MCP_SERVER_URL);
    if (ok) {
      setCopied(true);
      toast.success('URL copied');
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error('Could not copy URL');
    }
  }, []);

  const handleCopyGrokPrompt = useCallback(async () => {
    const ok = await copyTextToClipboard(GROK_BOT_ADD_PROMPT);
    if (ok) {
      setGrokPromptCopied(true);
      toast.success('Message copied');
      window.setTimeout(() => setGrokPromptCopied(false), 2000);
    } else {
      toast.error('Could not copy message');
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <div className="chat-top-fade pointer-events-none absolute left-0 right-0 top-0 z-[9]" />

      <div
        className={`chat-header absolute left-0 right-0 top-0 z-10 px-4 md:px-0 ${
          headerVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <header className="mx-auto flex w-full max-w-[600px] items-center gap-3 pb-3 pt-8">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary hover:opacity-80"
            aria-label="Back To Home"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="h-5 w-5" />
          </button>
        </header>
      </div>

      <div className="px-4 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] pt-24 md:px-0">
        <article className="typeset typeset-article mx-auto w-full max-w-[600px]">
          <h1>MCP Server - Kalendar Akademik UiTM</h1>
          <div className="not-typeset mt-[var(--typeset-flow)]">
            <Badge variant="destructive">Not affiliated with UiTM</Badge>
          </div>
          <p>
            Connect Claude, Grok, Cursor, or your code editor to read-only UiTM calendar and Malaysia public holiday
            data. The first time you connect, your app asks you to sign in with Google.
          </p>
          <p>
            The data is unofficial. Check any date that matters before you rely on it.
          </p>

          <h2>Server address</h2>
          <div className="not-typeset mt-[var(--typeset-flow)] relative">
            <Input
              readOnly
              value={MCP_SERVER_URL}
              aria-label="Remote MCP server URL"
              className="pr-11 font-mono text-xs sm:text-sm"
              onFocus={(e) => e.currentTarget.select()}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={copied ? 'Copied' : 'Copy URL'}
              className="absolute top-0 right-0.5 bottom-0 my-auto text-muted-foreground active:not-aria-[haspopup]:translate-none"
              onClick={() => void handleCopy()}
            >
              <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} strokeWidth={2} className="size-4" />
            </Button>
          </div>
          <p>
            The server is hosted, so there is nothing to install. Claude users can skip the address and add Bila
            UiTM Cuti from the Claude Directory instead.
          </p>
          <div className="not-typeset mt-[var(--typeset-flow)]">
            <Button
              render={<a href={CLAUDE_DIRECTORY_URL} target="_blank" rel="noopener noreferrer" />}
              nativeButton={false}
            >
              Add to Claude
            </Button>
          </div>

          <h2>Get started in three steps</h2>
          <ol>
            <li>
              In Claude, add Bila UiTM Cuti from the Claude Directory. In other apps, add the server address above.
            </li>
            <li>Sign in with Google when prompted, then refresh or restart so the calendar tools appear.</li>
            <li>Try a question, for example: &ldquo;List Malaysia public holidays in Selangor for 2026.&rdquo;</li>
          </ol>
          <p>
            Do not use the <code>mcp-remote</code> workaround. Follow the setup steps in our{' '}
            <a href={MCP_DOCS_URL} target="_blank" rel="noopener noreferrer">
              full guide
            </a>{' '}
            instead.
          </p>

          <h2>Use the right link</h2>
          <p>
            For calendar dates, use <code>{MCP_SERVER_URL}</code>. The docs site has a separate search connector at{' '}
            <code>{DOCS_MCP_SEARCH_URL}</code> for finding help articles. That one does not load calendar tools.
          </p>

          <h2>Claude</h2>
          <p>
            Bila UiTM Cuti is in the Claude Directory. Add it once and it works in Claude on the web, desktop, and
            mobile.
          </p>
          <ol>
            <li>
              Open{' '}
              <a href={CLAUDE_DIRECTORY_URL} target="_blank" rel="noopener noreferrer">
                Bila UiTM Cuti in the Claude Directory
              </a>{' '}
              and connect it.
            </li>
            <li>Sign in with Google when asked.</li>
            <li>Turn on Bila UiTM Cuti under Connectors in chat.</li>
          </ol>
          <p>
            If you added the server earlier as a custom connector, delete that one so you only have the directory
            version.
          </p>

          <h2>Grok on the web</h2>
          <ol>
            <li>
              Open{' '}
              <a href="https://grok.com/connectors" target="_blank" rel="noopener noreferrer">
                grok.com/connectors
              </a>
              .
            </li>
            <li>Tap <strong>New Connector</strong>, then <strong>Custom</strong>, and paste the server address.</li>
            <li>Allow access in the popup. Allow pop-ups for grok.com if the window does not open.</li>
          </ol>
          <p>
            Grok on the web and Grok Bot in Cursor keep sign-in separately. Fix each one on its own if one still
            thinks sign-in is turned off.
          </p>

          <h2>Grok Bot</h2>
          <p>In chat, send:</p>
          <div className="not-typeset mt-[var(--typeset-flow)] relative">
            <Input
              readOnly
              value={GROK_BOT_ADD_PROMPT}
              aria-label="Grok Bot add MCP server message"
              className="pr-11 font-mono text-xs sm:text-sm"
              onFocus={(e) => e.currentTarget.select()}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={grokPromptCopied ? 'Copied' : 'Copy message'}
              className="absolute top-0 right-0.5 bottom-0 my-auto text-muted-foreground active:not-aria-[haspopup]:translate-none"
              onClick={() => void handleCopyGrokPrompt()}
            >
              <HugeiconsIcon
                icon={grokPromptCopied ? Tick02Icon : Copy01Icon}
                strokeWidth={2}
                className="size-4"
              />
            </Button>
          </div>
          <p>Confirm the name and address, then allow access when prompted. Use @ in chat to attach the connector again if needed.</p>

          <h2>Cursor, VS Code, and other apps</h2>
          <p>
            Cursor, Claude Code, VS Code, Codex, and OpenCode all use the same server address. Each app has its own
            config file or command. Cursor needs one extra <code>CLIENT_ID</code> line in its settings file, or
            sign-in fails before Google opens. Step-by-step setup for every app is in the{' '}
            <a href={MCP_DOCS_URL} target="_blank" rel="noopener noreferrer">
              MCP server guide
            </a>
            .
          </p>

          <h2>Sign-in and limits</h2>
          <p>
            Any Google account works. Accounts on <code>@student.uitm.edu.my</code> get 120 requests a minute. Other
            accounts get 10 requests every 10 seconds. The server keeps your email, name, and encrypted sign-in
            tokens. To delete them, email{' '}
            <a href="mailto:hello@bilauitmcuti.com">hello@bilauitmcuti.com</a>.
          </p>

          <h2>Questions you can ask</h2>
          <ul>
            <li>What UiTM sessions are available for Group A?</li>
            <li>When does lecture week 1 start for this session?</li>
            <li>Is 2026-03-09 a class day for Group B Diploma?</li>
            <li>List Malaysia public holidays in Selangor for 2026.</li>
          </ul>
          <p>
            Session codes change each semester. Ask for the current session list first if your question needs a
            specific term. The server can read lecture weeks, class days, breaks, exams, and holidays by state. It
            cannot edit the calendar.
          </p>

          <h2>Something not working?</h2>
          <ul>
            <li>
              <strong>Tools do not show up:</strong> Remove the old connector, add the server address again, allow
              access when prompted, then restart the app or refresh the tools list.
            </li>
            <li>
              <strong>Sign-in keeps failing:</strong> Start again from the app, not from a saved consent page.
              Cursor users should follow the Cursor section in the full guide.
            </li>
            <li>
              <strong>Claude says no sign-in needed:</strong> You still have an old custom connector. Delete it and add
              Bila UiTM Cuti from the{' '}
              <a href={CLAUDE_DIRECTORY_URL} target="_blank" rel="noopener noreferrer">
                Claude Directory
              </a>
              .
            </li>
            <li>
              <strong>Cursor says it does not support dynamic client registration:</strong> Add the{' '}
              <code>CLIENT_ID</code> line from the full guide, quit Cursor, and connect again.
            </li>
            <li>
              <strong>Works in one app but not another:</strong> Each app stores its own sign-in. Set up each one
              separately.
            </li>
            <li>
              <strong>Rate limited (429):</strong> Wait the number of seconds in <code>Retry-After</code>, then try
              again.
            </li>
          </ul>
          <p>
            More fixes are in the{' '}
            <a href={MCP_DOCS_URL} target="_blank" rel="noopener noreferrer">
              troubleshooting section
            </a>{' '}
            of the full guide.
          </p>

          <h2>Full guide</h2>
          <p>
            Config files for every app, the tool list, privacy policy, and terms of use:{' '}
            <a href={MCP_DOCS_URL} target="_blank" rel="noopener noreferrer">
              docs.bilauitmcuti.com/mcp-server
            </a>
            .
          </p>
        </article>
      </div>
    </div>
  );
}