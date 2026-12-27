"use client";

import { ArrowLeft, Play } from "lucide-react";
import { Lora, Poppins, Roboto_Mono } from "next/font/google";
import NextImage from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import "./sonocat-page.css";

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-lora",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "500", "600", "900"],
  variable: "--font-poppins",
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-roboto-mono",
});

const HALFTONE_SRC = "/project-page/halftone.webp";
const DESIGN_WIDTH = 1512;
const DESIGN_TITLE = 212;
const DESIGN_GHOST = 298;
const DESIGN_HERO = 514;
const DESIGN_GAP = 174;
const DESIGN_OVERLAP = 64;
const BAR = 52;
const SMALL = 24;
const TITLE_WIDTH_RATIO = 5.122;

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

function ease(value: number) {
  return value * value * (3 - 2 * value);
}

function drawHalftone(
  canvas: HTMLCanvasElement,
  sample: (u: number, v: number) => number,
) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  if (!width) return;

  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.scale(ratio, ratio);
  ctx.fillStyle = "#0c0814";
  ctx.fillRect(0, 0, width, height);

  const imageHeight = (width * 452) / 728;
  const offsetY = (imageHeight - height) / 2;
  const spacing = Math.max(4.2, width / 130);
  const angle = 0.47;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const count = Math.ceil(Math.hypot(width, height) / spacing / 2) + 1;
  const fill = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    width * 0.55,
  );
  fill.addColorStop(0, "#f3c488");
  fill.addColorStop(1, "#ed9748");
  ctx.fillStyle = fill;
  ctx.beginPath();

  for (let i = -count; i <= count; i++) {
    for (let j = -count; j <= count; j++) {
      const x = width / 2 + (i * cos - j * sin) * spacing;
      const y = height / 2 + (i * sin + j * cos) * spacing;
      if (x < -spacing || y < -spacing || x > width + spacing || y > height + spacing) {
        continue;
      }
      const luminance = Math.min(
        1,
        Math.max(0, (sample(x / width, (y + offsetY) / imageHeight) - 16) / 150),
      );
      const radius = spacing * 0.66 * Math.sqrt(luminance);
      if (radius > 0.35) {
        ctx.moveTo(x + radius, y);
        ctx.arc(x, y, radius, 0, Math.PI * 2);
      }
    }
  }

  ctx.fill();
}

export function SonoCatPage() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLElement>(null);
  const [outlined, setOutlined] = useState(true);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const floating = floatRef.current;
    const ghost = ghostRef.current;
    const hero = heroRef.current;
    const card = cardRef.current;
    const article = articleRef.current;
    const word = ghost?.firstElementChild;
    if (!scroller || !floating || !ghost || !hero || !card || !article || !word) {
      return;
    }

    const still =
      document.documentElement.hasAttribute("data-reduce-motion") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let current: number | null = null;
    let frame = 0;

    const target = () => {
      const height = floating.offsetHeight;
      const top = hero.offsetTop - scroller.offsetTop;
      const view = scroller.clientHeight;
      const from = top + height / 2 - view / 2;
      const to = top + height;
      const progress = Math.min(
        1,
        Math.max(0, (scroller.scrollTop - from) / (to - from)),
      );
      return -35 + 60 * (1 - (1 - progress) * (1 - progress));
    };

    const tick = () => {
      const next = target();
      current = current === null ? next : current + (next - current) * 0.14;
      if (Math.abs(next - current) < 0.05) current = next;
      floating.style.setProperty("--y", `${current.toFixed(2)}%`);
      frame = current === next ? 0 : requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!still && !frame) frame = requestAnimationFrame(tick);
    };

    const settle = () => {
      const letter = word instanceof HTMLElement ? word.offsetHeight : 0;
      const y = scroller.scrollTop;
      const origin = scroller.offsetTop;
      const unit = scroller.clientWidth / DESIGN_WIDTH;
      const bar = Math.max(44, BAR * unit);
      const small = Math.max(18, SMALL * unit);
      const capTop = 8 * unit + 0.15 * letter;
      const capEnd = 8 * unit + 0.86 * letter;
      const edge = card.offsetTop - origin + card.offsetHeight;
      const text = article.offsetTop - origin + 40;
      const from = edge - capTop;
      const to = text - bar - 12 * unit;
      let progress = ease(clamp((y - from) / (to - from)));
      if (still) progress = progress < 0.5 ? 0 : 1;
      const emerge = ease(clamp((capEnd - (edge - y)) / (capEnd - capTop)));
      const values = {
        o: 0.1 + 0.9 * emerge,
        k: 1 + (small / letter - 1) * progress,
        ty: `${8 * unit + ((bar - small) / 2 - 8 * unit) * progress}px`,
        fill: clamp((progress - 0.5) / 0.5),
        bar: clamp((progress - 0.7) / 0.3),
      };
      for (const [name, value] of Object.entries(values)) {
        ghost.style.setProperty(`--${name}`, String(value));
      }
    };

    const onScroll = () => {
      kick();
      settle();
    };

    const header = scroller.querySelector(".sonocat-header");
    const title = floating.querySelector("h1");

    const syncScale = () => {
      scroller.style.setProperty(
        "--s",
        `${scroller.clientWidth / DESIGN_WIDTH}px`,
      );
    };

    const setVar = (name: string, value: string) => {
      if (scroller.style.getPropertyValue(name) !== value) {
        scroller.style.setProperty(name, value);
      }
    };

    const titleRatio = () => {
      if (!(title instanceof HTMLElement)) return TITLE_WIDTH_RATIO;
      const probe = document.createElement("canvas").getContext("2d");
      if (!probe) return TITLE_WIDTH_RATIO;
      probe.font = `900 100px ${getComputedStyle(title).fontFamily}`;
      return probe.measureText("SONOCAT").width / 100;
    };

    // First screen: header + title overhang + banner + description card = viewport.
    // Width sets the design sizes; leftover height decides whether those sizes fit.
    const fitFirstScreen = () => {
      if (!(header instanceof HTMLElement)) return;
      const width = scroller.clientWidth;
      const height = scroller.clientHeight;
      if (!width || !height) return;

      const scale = width / DESIGN_WIDTH;
      const ratio = Math.max(titleRatio(), 1);
      const titleByWidth = (width * 0.9) / ratio;
      const designTitle = Math.min(DESIGN_TITLE * scale, titleByWidth);
      const designHero = Math.max(210, DESIGN_HERO * scale);
      const designGap = Math.max(56, DESIGN_GAP * scale);
      const designOverlap = DESIGN_OVERLAP * scale;
      const headerH = header.offsetHeight;
      const cardH = card.offsetHeight;
      const bottomPad = Math.max(12, Math.round(height * 0.02));
      const designFits =
        headerH + designGap + designHero - designOverlap + cardH + bottomPad <=
          height && designTitle <= titleByWidth;

      let titleH = designTitle;
      let heroH = designHero;
      let gap = designGap;
      let overlap = designOverlap;

      if (!designFits) {
        const budget = height - headerH - bottomPad;
        const clearance = Math.max(8, 12 * Math.min(1, scale));
        titleH = Math.min(designTitle, titleByWidth, Math.max(40, budget * 0.28));
        gap = titleH * 0.68 + clearance;
        overlap = Math.min(
          DESIGN_OVERLAP * Math.max(scale, 0.4),
          titleH * 0.4,
          cardH * 0.22,
        );
        heroH = budget - gap - cardH + overlap;

        const minHero = Math.min(160, Math.max(120, height * 0.2));
        if (heroH < minHero) {
          titleH = Math.max(36, titleH - (minHero - heroH) * 0.55);
          gap = titleH * 0.68 + clearance;
          overlap = Math.min(overlap, cardH * 0.18);
          heroH = Math.max(minHero, budget - gap - cardH + overlap);
        }
      }

      const ghostByWidth = (width * 0.98) / ratio;
      const ghostH = Math.min(titleH * (DESIGN_GHOST / DESIGN_TITLE), ghostByWidth);

      setVar("--title-size", `${titleH}px`);
      setVar("--ghost-size", `${ghostH}px`);
      setVar("--hero-h", `${heroH}px`);
      setVar("--hero-gap", `${gap}px`);
      setVar("--card-overlap", `${overlap}px`);
      setVar("--reveal", `${Math.max(ghostH, DESIGN_GHOST * scale)}px`);
    };

    const relayout = () => {
      syncScale();
      fitFirstScreen();
      kick();
      settle();
    };

    const scaleObserver = new ResizeObserver(() => {
      relayout();
    });
    scaleObserver.observe(scroller);
    if (header instanceof HTMLElement) scaleObserver.observe(header);
    scaleObserver.observe(card);
    relayout();
    void document.fonts?.ready.then(relayout);

    scroller.addEventListener("scroll", onScroll, { passive: true });

    const canvases = scroller.querySelectorAll("canvas");
    let observer: ResizeObserver | null = null;
    const image = new window.Image();
    image.onload = () => {
      const map = document.createElement("canvas");
      map.width = 72;
      map.height = 45;
      const mapCtx = map.getContext("2d");
      if (!mapCtx) return;
      mapCtx.drawImage(image, 0, 0);
      const pixels = mapCtx.getImageData(0, 0, 72, 45).data;
      const at = (x: number, y: number) =>
        pixels[
          (Math.min(44, Math.max(0, y)) * 72 + Math.min(71, Math.max(0, x))) * 4
        ];
      const sample = (u: number, v: number) => {
        const x = u * 72 - 0.5;
        const y = v * 45 - 0.5;
        const i = Math.floor(x);
        const j = Math.floor(y);
        const a = x - i;
        const b = y - j;
        return (
          (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) +
          (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b
        );
      };

      observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.target instanceof HTMLCanvasElement) {
            drawHalftone(entry.target, sample);
          }
        }
        kick();
        settle();
      });
      canvases.forEach((canvas) => observer?.observe(canvas));
    };
    image.src = HALFTONE_SRC;

    return () => {
      scroller.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
      scaleObserver.disconnect();
    };
  }, []);

  const lineClass = outlined ? "sonocat-line" : "";

  return (
    <div
      className={`sonocat-page ${lora.variable} ${poppins.variable} ${robotoMono.variable}`}
    >
      <h2 className="sonocat-sr-only">
        SonoCat project page: a SONOCAT title floats over an orange halftone
        banner. A second, full-width SONOCAT comes out from under the intro
        card, then shrinks into a slim bar pinned to the top while the article
        scrolls beneath it.
      </h2>
      <div
        ref={scrollerRef}
        className="sonocat-sc"
        tabIndex={0}
        role="region"
        aria-label="SonoCat project page, scrollable"
      >
        <header className="sonocat-header">
          <div className="sonocat-brand">
            <Link href="/" className="sonocat-back">
              <ArrowLeft aria-hidden="true" size={16} />
              Back
            </Link>
            <NextImage
              className="sonocat-logo"
              alt="Bayu Adnyana"
              width={112}
              height={35}
              sizes="(max-width: 1512px) 8vw, 112px"
              src="/project-page/logo.webp"
            />
          </div>
          <div className="sonocat-header-end">
            <div className="sonocat-toggles" role="group" aria-label="Title style">
              <button
                type="button"
                className="sonocat-toggle"
                aria-pressed={outlined}
                onClick={() => setOutlined(true)}
              >
                Outlined
              </button>
              <button
                type="button"
                className="sonocat-toggle"
                aria-pressed={!outlined}
                onClick={() => setOutlined(false)}
              >
                Solid
              </button>
            </div>
            <div className="sonocat-nav">
              01 about.
              <br />
              02 projects.
              <br />
              03 blog.
            </div>
          </div>
        </header>
        <div
          ref={ghostRef}
          className={`sonocat-ghost ${lineClass}`}
          aria-hidden="true"
        >
          <div className="sonocat-ghost-word">SONOCAT</div>
        </div>
        <div ref={heroRef} className="sonocat-hero">
          <canvas
            className="sonocat-canvas"
            role="img"
            aria-label="Orange and black halftone banner"
          />
          <div ref={floatRef} className={`sonocat-float ${lineClass}`}>
            <h1 className="sonocat-title">SONOCAT</h1>
          </div>
        </div>
        <div ref={cardRef} className="sonocat-card">
          <div>
            <p className="sonocat-lede">
              <b>
                An offline desktop app that suggests UCS tags for sound effects
                and writes them into the file.
              </b>
            </p>
            SonoCat is my thesis project, a desktop app that suggests UCS tags
            for sound-effect files so sound designers don’t have to sort their
            libraries by hand. They still choose the tag for every file. The
            model behind it is one I reproduced from published research.
          </div>
          <dl>
            <dt>Year</dt>
            <dd>2026</dd>
            <dt>Role</dt>
            <dd>Frontend Developer</dd>
            <dt>Client</dt>
            <dd>-</dd>
          </dl>
        </div>
        <article ref={articleRef} className="sonocat-article">
          <p>
            Sound libraries grow faster than anyone can name them. The{" "}
            <strong>Universal Category System</strong>, or UCS, solves the naming
            half of that problem with one shared list of categories and one
            filename pattern. You can browse the list at{" "}
            <a href="https://universalcategorysystem.com">
              universalcategorysystem.com
            </a>
            .
          </p>
          <p>
            SonoCat works on the other half. It suggests a tag for each
            sound-effect file, and{" "}
            <em>the sound designer still makes the call</em>.
          </p>
          <h2>What a tag looks like</h2>
          <p>
            A UCS filename opens with a category ID, such as{" "}
            <code className="sonocat-code">DOORWood</code>. The ID stands for one
            category and one subcategory.
          </p>
          <table>
            <tbody>
              <tr>
                <th>CatID</th>
                <th>Category</th>
                <th>Subcategory</th>
              </tr>
              <tr>
                <td>AMBForst</td>
                <td>Ambience</td>
                <td>Forest</td>
              </tr>
              <tr>
                <td>DOORWood</td>
                <td>Doors</td>
                <td>Wood</td>
              </tr>
              <tr>
                <td>WEATThun</td>
                <td>Weather</td>
                <td>Thunder</td>
              </tr>
            </tbody>
          </table>
          <h3>After the category ID</h3>
          <ul>
            <li>A short name for the sound</li>
            <li>The creator, usually as initials</li>
            <li>The source, such as a library or project</li>
          </ul>
          <div className="sonocat-figure">
            <canvas
              className="sonocat-canvas"
              role="img"
              aria-label="Orange and black halftone image"
            />
          </div>
          <h2>Tagging a file</h2>
          <p>Nothing is written until the designer has picked a tag.</p>
          <ol>
            <li>Add the sound files that need tags.</li>
            <li>Read the suggested tag for each one.</li>
            <li>Keep the suggestion or choose another tag.</li>
            <li>Write the chosen tag into the file.</li>
          </ol>
          <p className="sonocat-quote">
            <em>The model suggests. The sound designer decides.</em>
          </p>
          <div className="sonocat-player">
            <span className="sonocat-play">
              <Play aria-hidden="true" size={22} />
            </span>
          </div>
          <p className="sonocat-footer-note">
            SonoCat runs offline, so the sound files never have to leave the
            computer they are on.
          </p>
        </article>
      </div>
    </div>
  );
}
