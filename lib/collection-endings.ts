// These are trusted, server-rendered fragments. Copy complete component blocks
// verbatim, including their whitespace. Only group the final text run of prose.
const protectedBlock = /<div class="quote-actions">[\s\S]*?<\/div>|<details\b[^>]*class="kind"[^>]*>[\s\S]*?<\/details>|<section\b[^>]*(?:data-shared="all-kinds"|class="[^"]*(?:page-hero|home-hero|home-reviews|furniture-reviews|blog-teaser)[^"]*")[^>]*>[\s\S]*?<\/section>|<p\b[^>]*class="[^"]*\b(?:cta|blog-more|service-details)\b[^"]*"[^>]*>[\s\S]*?<\/p>|<blockquote\b[^>]*>[\s\S]*?<\/blockquote>|<script\b[^>]*>[\s\S]*?<\/script>/i;
const ending = />([^<>]+)(?=(?:<\/(?:span|strong|em|a)>)*[。.]?<\/(?:p|li)>)/;
const fragments = new RegExp(protectedBlock.source + "|" + ending.source, "gi");

export function groupCollectionEndings(html: string) {
  return html.replace(fragments, (source, run?: string) => {
    if (!run) return source;
    const text = run.trimEnd();
    const match = text.match(/(?:HK\$[0-9]+ 起|[\p{Script=Han}]{2,3})[。！？]?$/u)
      ?? text.match(/(?<![\w&’'-])[A-Za-z]+(?:[’'-][a-z]+)* [A-Za-z]+[.!?]?$/u);
    if (!match || match[0].length > 26) return source;
    return ">" + run.slice(0, match.index) + '<span class="collection-ending">' + match[0] + '</span>' + run.slice(text.length);
  });
}
