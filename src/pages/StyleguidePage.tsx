import { useState } from 'react';
import { Download, Search, Star } from 'lucide-react';
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Spinner, StatusBadge } from '@/components/ui';
import { useTheme } from '@/contexts/ThemeContext';

/**
 * Design-system reference. Registered only when `import.meta.env.DEV` (see routes.tsx),
 * so it is never part of the production bundle. Remove together with the legacy styles.
 */

const SURFACES = [
  { name: 'background', cls: 'bg-background' },
  { name: 'card', cls: 'bg-card' },
  { name: 'muted', cls: 'bg-muted' },
  { name: 'border', cls: 'bg-border' },
  { name: 'primary', cls: 'bg-primary' },
  { name: 'success', cls: 'bg-success' },
  { name: 'warning', cls: 'bg-warning' },
  { name: 'danger', cls: 'bg-danger' },
];

const TEXTS = [
  { name: 'foreground', cls: 'text-foreground' },
  { name: 'muted-foreground', cls: 'text-muted-foreground' },
  { name: 'link', cls: 'text-link' },
  { name: 'success-fg', cls: 'text-success-fg' },
  { name: 'warning-fg', cls: 'text-warning-fg' },
  { name: 'danger-fg', cls: 'text-danger-fg' },
];

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 border-t border-border pt-8">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
        {note && <p className="mt-1 max-w-prose text-sm text-muted-foreground">{note}</p>}
      </div>
      {children}
    </section>
  );
}

export function StyleguidePage() {
  const { resolvedMode, toggleMode } = useTheme();
  const [query, setQuery] = useState('');

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-6 py-12">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Design system</h1>
        <p className="max-w-prose text-muted-foreground">
          Tokens and base components for the registry site. Catppuccin neutrals, brand blue for the
          primary action, Inter for all text. Currently showing the {resolvedMode} theme.
        </p>
        <Button variant="secondary" size="sm" onClick={toggleMode}>
          Switch to {resolvedMode === 'dark' ? 'light' : 'dark'} theme
        </Button>
      </header>

      <Section title="Colour" note="Surfaces first, then text colours on the background. Status text uses darker tones in the light theme so it stays readable.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SURFACES.map((s) => (
            <div key={s.name} className="space-y-1.5">
              <div className={`h-12 rounded-lg border border-border ${s.cls}`} />
              <p className="text-xs text-muted-foreground">{s.name}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
          {TEXTS.map((t) => (
            <p key={t.name} className={`text-sm font-medium ${t.cls}`}>
              {t.name}
            </p>
          ))}
        </div>
      </Section>

      <Section title="Type" note="One family, weight and size carry the hierarchy. Body copy stays under about 70 characters per line.">
        <div className="space-y-3">
          <p className="text-3xl font-semibold tracking-tight">Page title, 30 / semibold</p>
          <p className="text-xl font-semibold tracking-tight">Section title, 20 / semibold</p>
          <p className="text-base font-medium">Plugin name, 16 / medium</p>
          <p className="max-w-prose text-sm text-muted-foreground">
            Description and secondary text, 14 / regular. Add fully customizable scoreboards to your server.
          </p>
          <p className="text-xs text-muted-foreground">
            Meta text, 12 — downloads <span className="tabular-nums">1,284</span> · version{' '}
            <code className="font-mono">8.0.1</code>
          </p>
        </div>
      </Section>

      <Section title="Buttons" note="Primary is reserved for the one action that matters on a screen — Download.">
        <div className="flex flex-wrap items-center gap-3">
          <Button leftIcon={<Download size={16} aria-hidden="true" />}>Download 8.0.1</Button>
          <Button variant="secondary">View source</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="danger">Remove</Button>
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status="verified" />
          <StatusBadge status="unverified" />
          <Badge>Economy</Badge>
          <Badge variant="info">Featured</Badge>
          <Badge variant="danger">Unavailable</Badge>
        </div>
      </Section>

      <Section title="Input" note="The field needs a label; the placeholder is only a hint.">
        <div className="max-w-sm">
          <Input
            aria-label="Search plugins"
            placeholder="Search by name, author or keyword"
            icon={<Search size={16} aria-hidden="true" />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </Section>

      <Section title="Card" note="Flat surface and a border. No shadow, no blur.">
        <Card hover className="max-w-md">
          <CardHeader>
            <CardTitle>ScoreHud</CardTitle>
            <CardDescription>by Ifera</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">Add fully customizable scoreboards to your server.</p>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status="verified" />
              <Badge>Fun</Badge>
              <span className="ml-auto font-mono text-xs text-muted-foreground">8.0.1</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Download size={14} aria-hidden="true" /> 282
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Star size={14} aria-hidden="true" /> 0
              </span>
            </div>
          </CardContent>
        </Card>
      </Section>

      <Section title="Loading">
        <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner size="sm" /> Loading plugins
        </p>
      </Section>
    </div>
  );
}
