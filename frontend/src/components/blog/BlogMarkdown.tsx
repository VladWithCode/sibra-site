import ReactMarkdown from "react-markdown";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { Fragment, useMemo, useRef } from "react";
import { BlogCta } from "./BlogCta";

// ── Shortcode token ────────────────────────────────────────────────────────────
// Authors write [[cta-contacto]] anywhere in the Markdown source.
// We split the raw string on this token before passing to ReactMarkdown so the
// CTA renders as a real React component, not as escaped text.
const CTA_TOKEN = "[[cta-contacto]]";

// ── Sanitization schema ────────────────────────────────────────────────────────
// Extend the default rehype-sanitize schema to allow id attributes on headings
// (needed for ToC anchor links) and target/rel on anchors.
const sanitizeSchema = {
    ...defaultSchema,
    attributes: {
        ...defaultSchema.attributes,
        "*": [...(defaultSchema.attributes?.["*"] ?? []), "id", "className"],
        a: [...(defaultSchema.attributes?.a ?? []), "target", "rel", "href"],
        img: [
            ...(defaultSchema.attributes?.img ?? []),
            "src",
            "alt",
            "width",
            "height",
            "loading",
        ],
        code: [...(defaultSchema.attributes?.code ?? []), "className"],
        pre: [...(defaultSchema.attributes?.pre ?? []), "className"],
    },
};

// ── Slug generator — same logic as backend blogSlugify ────────────────────────
export function headingToId(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 80);
}

// ── ToC extraction ─────────────────────────────────────────────────────────────
export interface TocEntry {
    level: 2 | 3;
    text: string;
    id: string;
}

export function extractToc(markdown: string): TocEntry[] {
    const lines = markdown.split("\n");
    const entries: TocEntry[] = [];
    const seenIds = new Map<string, number>();

    for (const line of lines) {
        const m2 = line.match(/^##\s+(.+)$/);
        const m3 = line.match(/^###\s+(.+)$/);
        const match = m2 ?? m3;
        if (!match) continue;

        const level = m2 ? 2 : 3;
        const rawText = match[1].replace(/\*\*|__|~~|`/g, "").trim();
        let id = headingToId(rawText);

        // Deduplicate IDs
        const count = seenIds.get(id) ?? 0;
        seenIds.set(id, count + 1);
        if (count > 0) id = `${id}-${count}`;

        entries.push({ level: level as 2 | 3, text: rawText, id });
    }

    return entries;
}

// ── Pre-compute h2/h3 IDs from full content ────────────────────────────────────
// Scans the complete Markdown string (before splitting on CTA tokens) so the
// deduplication counter matches extractToc exactly, even when duplicate headings
// are separated by [[cta-contacto]] segments.
function buildHeadingIds(markdown: string): string[] {
    const ids: string[] = [];
    const seenIds = new Map<string, number>();
    for (const line of markdown.split("\n")) {
        const m = line.match(/^#{2,3} (.+)$/);
        if (!m) continue;
        const rawText = m[1].replace(/\*\*|__|~~|`/g, "").trim();
        let id = headingToId(rawText);
        const count = seenIds.get(id) ?? 0;
        seenIds.set(id, count + 1);
        if (count > 0) id = `${id}-${count}`;
        ids.push(id);
    }
    return ids;
}

// ── Custom component map ───────────────────────────────────────────────────────
// Attach stable `id` attributes to h2/h3 so ToC anchor links work.
// headingIds is the pre-computed list; cursorRef advances across all segments.
function makeComponents(headingIds: string[], cursorRef: React.MutableRefObject<number>) {
    const getNextId = () => {
        const id = headingIds[cursorRef.current] ?? "heading";
        cursorRef.current += 1;
        return id;
    };

    // Typography comes from `.prose-site` (site.css); only behaviour lives here.
    const makeHeading =
        (Tag: "h2" | "h3") =>
        ({ children, ...props }: React.ComponentPropsWithoutRef<"h2" | "h3">) => (
            <Tag id={getNextId()} {...props}>
                {children}
            </Tag>
        );

    return {
        h2: makeHeading("h2"),
        h3: makeHeading("h3"),
        a: ({ href, children, ...props }: React.ComponentPropsWithoutRef<"a">) => {
            const isExternal = href?.startsWith("http") || href?.startsWith("//");
            return (
                <a
                    href={href}
                    {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    {...props}
                >
                    {children}
                </a>
            );
        },
        img: ({ src, alt, ...props }: React.ComponentPropsWithoutRef<"img">) => (
            <span className="my-8 block">
                <img
                    src={src}
                    alt={alt ?? ""}
                    loading="lazy"
                    className="h-auto max-w-full"
                    {...props}
                />
                {alt && (
                    <span className="mt-2 block text-center text-sm text-ink-3">{alt}</span>
                )}
            </span>
        ),
        table: ({ children, ...props }: React.ComponentPropsWithoutRef<"table">) => (
            <div className="overflow-x-auto rounded-xl ring-1 ring-line">
                <table {...props}>{children}</table>
            </div>
        ),
    };
}

// ── Main component ─────────────────────────────────────────────────────────────

interface BlogMarkdownProps {
    content: string;
}

export function BlogMarkdown({ content }: BlogMarkdownProps) {
    const parts = content.split(CTA_TOKEN);
    const headingIds = useMemo(() => buildHeadingIds(content), [content]);
    const cursorRef = useRef(0);
    // Reset at the start of every render so StrictMode double-renders stay in sync
    cursorRef.current = 0;
    const components = useMemo(() => makeComponents(headingIds, cursorRef), [headingIds]);

    return (
        <div className="prose-site">
            {parts.map((part, i) => (
                <Fragment key={i}>
                    {part && (
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            rehypePlugins={[[rehypeSanitize, sanitizeSchema]]}
                            components={components as any}
                        >
                            {part}
                        </ReactMarkdown>
                    )}
                    {/* Render CTA after every segment except the last */}
                    {i < parts.length - 1 && <BlogCta />}
                </Fragment>
            ))}
        </div>
    );
}
