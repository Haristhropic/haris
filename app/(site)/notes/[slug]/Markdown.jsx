// Markdown-lite renderer for note bodies edited in the admin. Supported:
// blank-line paragraphs, "## heading", "- list", "> quote",
// "![caption](image)" figures, and **bold** / *italic* / [links](url) inline.
// Deliberately small: note bodies are prose, not a document editor.
import SmartImg from "@/components/site/SmartImg";
import {safeHttpUrl} from "@/lib/vocabulary";

function inline(text, keyBase) {
  const parts = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const token = m[0];
    if (token.startsWith("**")) parts.push(<strong key={`${keyBase}-${i++}`}>{token.slice(2, -2)}</strong>);
    else if (token.startsWith("[")) {
      const [, label, url] = token.match(/\[([^\]]+)\]\(([^)]+)\)/);
      const href = safeHttpUrl(url) || (/^(mailto:|tel:|\/|#)/i.test(url.trim()) ? url.trim() : null);
      parts.push(href
        ? <a key={`${keyBase}-${i++}`} href={href} {...(/^https?:/i.test(href) ? {target: "_blank", rel: "noreferrer"} : {})}>{label}</a>
        : label);
    } else parts.push(<em key={`${keyBase}-${i++}`}>{token.slice(1, -1)}</em>);
    last = m.index + token.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export default function Markdown({text}) {
  const blocks = String(text || "").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="post-body">
      {blocks.map((block, bi) => {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        if (lines[0].startsWith("## ")) {
          return <h2 key={bi}>{lines[0].slice(3)}</h2>;
        }
        if (lines[0].startsWith("![")) {
          const m = lines[0].match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
          if (m) {
            const [, caption, src] = m;
            return (
              <figure key={bi} className="post-figure">
                <span className="ph post-figure-img" role="img" aria-label={caption || "Article figure"}>
                  <SmartImg src={src} seed={src.split("/").pop().replace(/[^\w-]+/g, "-")} w={651} h={407} loading="lazy" />
                </span>
                {caption && <figcaption>{caption}</figcaption>}
              </figure>
            );
          }
        }
        if (lines.every((l) => l.startsWith("- "))) {
          return <ul key={bi}>{lines.map((l, li) => <li key={li}>{inline(l.slice(2), `${bi}-${li}`)}</li>)}</ul>;
        }
        if (lines.every((l) => l.startsWith("> "))) {
          return <blockquote key={bi} className="post-quote">{lines.map((l) => l.slice(2)).join(" ")}</blockquote>;
        }
        return <p key={bi}>{inline(lines.join(" "), bi)}</p>;
      })}
    </div>
  );
}
