/* ==========================================================================
   markdown.js: a small, safe Markdown renderer for the Writing Studio.
   Everything is escaped first; only known tags are produced, and links are
   limited to http(s), mailto and relative addresses. No dependencies.

   Supported: # headings, paragraphs (a single line break is kept), **bold**,
   *italic*, ~~strike~~, `code`, ``` code blocks ```, [links](https://...),
   ![images](path), bare https:// links, - and 1. lists, > quotes, --- rules.

   MD.html(md)            -> HTML string
   MD.text(md)            -> plain text (for LinkedIn)
   MD.firstParagraph(md)  -> first paragraph as plain text
   MD.headings(md)        -> list of heading texts
   MD.words(md)           -> word count
   MD.firstImage(md)      -> first image address, or ""
   ========================================================================== */

(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function safeUrl(u) {
    u = String(u || "").trim();
    var scheme = /^([a-z][a-z0-9+.-]*):/i.exec(u.replace(/&amp;/g, "&"));
    if (scheme && !/^(https?|mailto)$/i.test(scheme[1])) return "#";
    return u;
  }

  /* Inline formatting on an already-escaped string. */
  function inline(s) {
    var keep = [];
    function hold(html) { keep.push(html); return "\u0000" + (keep.length - 1) + "\u0000"; }

    s = s.replace(/`([^`]+)`/g, function (_, code) { return hold("<code>" + code + "</code>"); });
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;(.*?)&quot;)?\)/g, function (_, alt, src, title) {
      return hold('<img src="' + safeUrl(src) + '" alt="' + alt + '"' + (title ? ' title="' + title + '"' : '') + ' loading="lazy">');
    });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;(.*?)&quot;)?\)/g, function (_, text, href, title) {
      var url = safeUrl(href);
      var ext = /^https?:/i.test(url);
      return hold('<a href="' + url + '"' + (title ? ' title="' + title + '"' : '') + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + text + '</a>');
    });
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, function (_, pre, url) {
      return pre + hold('<a href="' + url + '" target="_blank" rel="noopener">' + url + '</a>');
    });
    s = s.replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/__([^_]+?)__/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<em>$2</em>");
    s = s.replace(/(^|[\s(])_([^_\s][^_]*?)_(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>");
    s = s.replace(/~~([^~]+?)~~/g, "<del>$1</del>");
    return s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return keep[Number(i)]; });
  }

  var RE = {
    fence: /^\s*```(\w*)\s*$/,
    heading: /^(#{1,6})\s+(.*?)\s*#*\s*$/,
    hr: /^\s*([-*_])(\s*\1){2,}\s*$/,
    quote: /^\s*>\s?(.*)$/,
    ul: /^\s*[-*+]\s+(.*)$/,
    ol: /^\s*\d+[.)]\s+(.*)$/
  };

  function isBlockStart(line) {
    return RE.fence.test(line) || RE.heading.test(line) || RE.hr.test(line) || RE.quote.test(line) || RE.ul.test(line) || RE.ol.test(line);
  }

  function html(md) {
    var lines = String(md || "").replace(/\r\n?/g, "\n").split("\n");
    var out = [], i = 0;
    while (i < lines.length) {
      var line = lines[i];
      if (!line.trim()) { i++; continue; }

      var f = RE.fence.exec(line);
      if (f) {
        var code = [];
        i++;
        while (i < lines.length && !RE.fence.test(lines[i])) { code.push(lines[i]); i++; }
        i++;
        out.push('<pre><code' + (f[1] ? ' class="language-' + esc(f[1]) + '"' : '') + '>' + esc(code.join("\n")) + '</code></pre>');
        continue;
      }

      var h = RE.heading.exec(line);
      if (h) {
        var lvl = Math.min(4, Math.max(2, h[1].length));
        out.push('<h' + lvl + '>' + inline(esc(h[2])) + '</h' + lvl + '>');
        i++;
        continue;
      }

      if (RE.hr.test(line)) { out.push("<hr>"); i++; continue; }

      if (RE.quote.test(line)) {
        var q = [];
        while (i < lines.length && RE.quote.test(lines[i])) { q.push(RE.quote.exec(lines[i])[1]); i++; }
        out.push("<blockquote><p>" + q.map(function (x) { return inline(esc(x)); }).join("<br>") + "</p></blockquote>");
        continue;
      }

      if (RE.ul.test(line) || RE.ol.test(line)) {
        var ordered = RE.ol.test(line) && !RE.ul.test(line);
        var re = ordered ? RE.ol : RE.ul, items = [];
        while (i < lines.length && re.test(lines[i])) { items.push(re.exec(lines[i])[1]); i++; }
        var tag = ordered ? "ol" : "ul";
        out.push("<" + tag + ">" + items.map(function (x) { return "<li>" + inline(esc(x)) + "</li>"; }).join("") + "</" + tag + ">");
        continue;
      }

      var para = [];
      while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) { para.push(lines[i].trim()); i++; }
      out.push("<p>" + para.map(function (x) { return inline(esc(x)); }).join("<br>") + "</p>");
    }
    return out.join("\n");
  }

  function stripInline(s) {
    return String(s || "")
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, "")
      .replace(/\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, "$1 ($2)")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\*\*([^*]+?)\*\*/g, "$1")
      .replace(/__([^_]+?)__/g, "$1")
      .replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, "$1$2")
      .replace(/(^|[\s(])_([^_\s][^_]*?)_(?=[\s).,;:!?]|$)/g, "$1$2")
      .replace(/~~([^~]+?)~~/g, "$1");
  }

  function text(md) {
    var lines = String(md || "").replace(/\r\n?/g, "\n").split("\n");
    var out = [], inCode = false;
    lines.forEach(function (line) {
      if (RE.fence.test(line)) { inCode = !inCode; return; }
      if (inCode) { out.push(line); return; }
      var h = RE.heading.exec(line);
      if (h) { out.push(stripInline(h[2])); return; }
      if (RE.hr.test(line)) { out.push("———"); return; }
      var q = RE.quote.exec(line);
      if (q) { out.push("“" + stripInline(q[1]) + "”"); return; }
      var u = RE.ul.exec(line);
      if (u) { out.push("• " + stripInline(u[1])); return; }
      out.push(stripInline(line));
    });
    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  function firstParagraph(md) {
    var blocks = String(md || "").replace(/\r\n?/g, "\n").split(/\n\s*\n/);
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i].trim();
      if (b && !isBlockStart(b.split("\n")[0])) return stripInline(b.replace(/\s*\n\s*/g, " "));
    }
    return "";
  }

  function headings(md) {
    return String(md || "").split(/\r?\n/).map(function (l) { var h = RE.heading.exec(l); return h ? stripInline(h[2]) : null; })
      .filter(function (x) { return x; });
  }

  function words(md) {
    var t = text(md);
    return t ? t.split(/\s+/).filter(Boolean).length : 0;
  }

  function firstImage(md) {
    var m = /!\[[^\]]*\]\(([^)\s]+)/.exec(String(md || ""));
    return m ? m[1] : "";
  }

  window.MD = { html: html, text: text, firstParagraph: firstParagraph, headings: headings, words: words, firstImage: firstImage, inline: function (s) { return inline(esc(s)); } };
})();
