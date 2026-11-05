// Saving a mark as a file, in the browser. The SVG on screen is copied with
// its fonts written into it, so the file looks the same anywhere; the PNG is
// that SVG drawn onto a canvas. Nothing leaves the visitor's machine.

const fontCache = new Map<string, Promise<string>>();

function unquote(s: string) {
  return s.trim().replace(/^["']|["']$/g, "");
}

function dataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

// Every @font-face rule on the page, with the address its URLs are relative
// to: the stylesheet's own, or the page's for a <style> tag.
function fontFaceRules(): { rule: CSSFontFaceRule; base: string }[] {
  const rules: { rule: CSSFontFaceRule; base: string }[] = [];
  const walk = (list: CSSRuleList, base: string) => {
    for (const rule of Array.from(list)) {
      if (rule instanceof CSSFontFaceRule) rules.push({ rule, base });
      else if ("cssRules" in rule) walk((rule as CSSGroupingRule).cssRules, base);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      walk(sheet.cssRules, sheet.href ?? document.baseURI);
    } catch {
      // A stylesheet from another origin can't be read. The site's own can.
    }
  }
  return rules;
}

// @font-face rules for the given families, with each file inlined.
async function embeddedFonts(families: Set<string>, styles: Set<string>) {
  const out: string[] = [];
  for (const { rule, base } of fontFaceRules()) {
    const family = unquote(rule.style.getPropertyValue("font-family"));
    if (!families.has(family)) continue;
    const style = rule.style.getPropertyValue("font-style") || "normal";
    if (!styles.has(style)) continue;
    const src = rule.style.getPropertyValue("src");
    const found = src.match(/url\(\s*["']?([^"')]+)["']?\s*\)/)?.[1];
    if (!found) continue;
    const url = new URL(found, base).href;
    let inlined = fontCache.get(url);
    if (!inlined) {
      inlined = fetch(url)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
        .then(dataUrl);
      fontCache.set(url, inlined);
    }
    try {
      const data = await inlined;
      const parts = [`font-family:"${family}"`, `src:url(${data})`];
      for (const prop of ["font-weight", "font-style", "font-stretch", "unicode-range"]) {
        const v = rule.style.getPropertyValue(prop);
        if (v) parts.push(`${prop}:${v}`);
      }
      out.push(`@font-face{${parts.join(";")}}`);
    } catch {
      fontCache.delete(url);
    }
  }
  return out.join("");
}

export async function markSvg(svg: SVGSVGElement, size = 1024) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const from = svg.querySelectorAll("text");
  const to = copy.querySelectorAll("text");
  const families = new Set<string>();
  const styles = new Set<string>();
  from.forEach((t, i) => {
    const css = getComputedStyle(t);
    to[i].setAttribute("font-family", css.fontFamily);
    for (const f of css.fontFamily.split(",")) families.add(unquote(f));
    styles.add(css.fontStyle === "italic" ? "italic" : "normal");
  });
  copy.removeAttribute("class");
  copy.removeAttribute("style");
  copy.removeAttribute("aria-hidden");
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", String(size));
  copy.setAttribute("height", String(size));
  const css = await embeddedFonts(families, styles);
  if (css) {
    const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
    style.textContent = css;
    copy.insertBefore(style, copy.firstChild);
  }
  return new XMLSerializer().serializeToString(copy);
}

export async function markPng(svg: SVGSVGElement, size = 1024): Promise<Blob> {
  const text = await markSvg(svg, size);
  const url = URL.createObjectURL(new Blob([text], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    // Give embedded fonts a frame to settle before drawing.
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No canvas");
    ctx.drawImage(img, 0, 0, size, size);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No PNG"))), "image/png"),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
