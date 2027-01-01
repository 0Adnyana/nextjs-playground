"use client";

import { ArrowLeft, Play } from "lucide-react";
import { Lora, Poppins, Roboto_Mono } from "next/font/google";
import NextImage from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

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
const DESIGN_HERO = 514;
const DESIGN_GAP = 174;
const DESIGN_OVERLAP = 64;
const BAR = 52;
const SMALL = 24;
const TITLE_WIDTH_RATIO = 5.122;
const TITLE_LAG = 0.1;
const TITLE_REST_SHIFT = 0.15;
const TITLE_EASE = 0.05;
const TITLE_SETTLE_EASE = 0.08;

function clamp(value: number) {
	return Math.min(1, Math.max(0, value));
}

function ease(value: number) {
	return value * value * (3 - 2 * value);
}

function drawHalftone(canvas: HTMLCanvasElement, sample: (u: number, v: number) => number) {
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
	const fill = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width * 0.55);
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
			const luminance = Math.min(1, Math.max(0, (sample(x / width, (y + offsetY) / imageHeight) - 16) / 150));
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
	const pinRef = useRef<HTMLDivElement>(null);
	const headerRef = useRef<HTMLElement>(null);
	const heroRef = useRef<HTMLDivElement>(null);
	const cardRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const scroller = scrollerRef.current;
		const pin = pinRef.current;
		const hero = heroRef.current;
		const card = cardRef.current;
		const title = pin?.querySelector("h1");
		if (!scroller || !pin || !hero || !card || !(title instanceof HTMLElement)) {
			return;
		}

		const still = document.documentElement.hasAttribute("data-reduce-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		let current: { ty: number; k: number; bar: number; read: number } | null = null;
		let frame = 0;

		const header = headerRef.current;

		const barHeight = () => {
			if (header instanceof HTMLElement && header.offsetHeight) return header.offsetHeight;
			return Math.max(44, BAR * (scroller.clientWidth / DESIGN_WIDTH));
		};

		const targets = () => {
			const y = scroller.scrollTop;
			const unit = scroller.clientWidth / DESIGN_WIDTH;
			const bar = barHeight();
			const small = Math.max(18, SMALL * unit);
			const titleH = title.offsetHeight;
			const restTop = hero.offsetTop - scroller.offsetTop - titleH * 0.5 - titleH * TITLE_REST_SHIFT;
			const driftedTop = restTop - y * TITLE_LAG;
			const cardTop = card.offsetTop - scroller.offsetTop;
			const meet = (cardTop - restTop - titleH - 20) / Math.max(0.2, 1 - TITLE_LAG);
			const travelEnd = Math.max(72, Math.min(hero.offsetHeight * 0.1, meet - 36));
			const fillFrom = travelEnd;
			const fillTo = fillFrom + Math.max(180, scroller.clientHeight * 0.26);
			const shrinkFrom = fillFrom + (fillTo - fillFrom) * 0.16;
			const shrinkTo = Math.max(shrinkFrom + 72, Math.min(fillTo + Math.max(80, scroller.clientHeight * 0.1), cardTop - bar - 8));
			const barFrom = shrinkFrom + (shrinkTo - shrinkFrom) * 0.58;
			let shrink = ease(clamp((y - shrinkFrom) / (shrinkTo - shrinkFrom)));
			let barOn = ease(clamp((y - barFrom) / (shrinkTo - barFrom)));
			if (still) {
				const done = y >= (shrinkFrom + shrinkTo) / 2;
				shrink = done ? 1 : 0;
				barOn = done ? 1 : 0;
			}
			if (!still) {
				const cardViewTop = cardTop - y;
				const scaledH = titleH * (1 + (small / Math.max(titleH, 1) - 1) * shrink);
				const clear = clamp((driftedTop + scaledH - (cardViewTop - 12)) / Math.max(titleH * 0.45, 1));
				shrink = Math.max(shrink, clear);
				if (shrink > 0.72) barOn = Math.max(barOn, (shrink - 0.72) / 0.28);
			}
			const headerTop = (bar - small) / 2;
			const maxY = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
			const readFrom = still ? (shrinkFrom + shrinkTo) / 2 : shrinkTo;
			const read = barOn >= 0.98 ? clamp((y - readFrom) / Math.max(1, maxY - readFrom)) : 0;
			return {
				ty: driftedTop + (headerTop - driftedTop) * shrink,
				k: 1 + (small / Math.max(titleH, 1) - 1) * shrink,
				bar: barOn,
				read,
			};
		};

		const apply = (values: { ty: number; k: number; bar: number; read: number }) => {
			const barH = barHeight();
			const dock = clamp((values.bar - 0.72) / 0.28);
			const scaledH = title.offsetHeight * values.k;
			const dockTy = (barH - scaledH) / 2;
			const ty = values.ty + (dockTy - values.ty) * dock;
			pin.style.setProperty("--ty", `${ty.toFixed(2)}px`);
			pin.style.setProperty("--k", String(values.k));
			pin.style.setProperty("--bar", String(values.bar));
			pin.style.setProperty("--dock", String(dock));
			pin.style.setProperty("--read", String(values.bar >= 0.98 ? values.read : 0));
			scroller.style.setProperty("--bar-h", `${barH}px`);
		};

		const tick = () => {
			const next = targets();
			if (!current) current = { ...next };
			else {
				current.ty += (next.ty - current.ty) * TITLE_EASE;
				current.k += (next.k - current.k) * TITLE_EASE;
				current.bar += (next.bar - current.bar) * TITLE_SETTLE_EASE;
				current.read = next.read;
			}
			const settled =
				Math.abs(next.ty - current.ty) < 0.05 &&
				Math.abs(next.k - current.k) < 0.001 &&
				Math.abs(next.bar - current.bar) < 0.002 &&
				Math.abs(next.read - current.read) < 0.002;
			if (settled) current = { ...next };
			apply(current);
			frame = settled ? 0 : requestAnimationFrame(tick);
		};

		const settle = () => {
			current = targets();
			apply(current);
		};

		const kick = () => {
			if (still) {
				settle();
				return;
			}
			if (!frame) frame = requestAnimationFrame(tick);
		};

		const onScroll = () => {
			kick();
		};

		const syncScale = () => {
			scroller.style.setProperty("--s", `${scroller.clientWidth / DESIGN_WIDTH}px`);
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
			const headerH = header.offsetHeight;
			const cardH = card.offsetHeight;
			const bottomPad = Math.max(12, Math.round(height * 0.02));
			// Half the panel sits on the banner, so the banner edge bisects the card.
			const overlap = cardH * 0.5;
			const designVisible = Math.max(160, designHero - DESIGN_OVERLAP * scale);
			const designHeroHalf = designVisible + overlap;
			const designFits =
				headerH + designGap + designHeroHalf - overlap + cardH + bottomPad <= height && designTitle <= titleByWidth;

			let titleH = designTitle;
			let heroH = designHeroHalf;
			let gap = designGap;

			if (!designFits) {
				const budget = height - headerH - bottomPad;
				const clearance = Math.max(8, 12 * Math.min(1, scale));
				titleH = Math.min(designTitle, titleByWidth, Math.max(40, budget * 0.28));
				gap = titleH * 0.68 + clearance;
				heroH = budget - gap - cardH + overlap;

				const minVisible = Math.min(designVisible, Math.max(120, height * 0.18));
				if (heroH - overlap < minVisible) {
					titleH = Math.max(36, titleH - (minVisible + overlap - heroH) * 0.55);
					gap = titleH * 0.68 + clearance;
					heroH = Math.max(minVisible + overlap, budget - gap - cardH + overlap);
				}
			}

			setVar("--title-size", `${titleH}px`);
			setVar("--hero-h", `${heroH}px`);
			setVar("--hero-gap", `${gap}px`);
			setVar("--card-overlap", `${overlap}px`);
		};

		const relayout = () => {
			syncScale();
			fitFirstScreen();
			settle();
			kick();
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
			const at = (x: number, y: number) => pixels[(Math.min(44, Math.max(0, y)) * 72 + Math.min(71, Math.max(0, x))) * 4];
			const sample = (u: number, v: number) => {
				const x = u * 72 - 0.5;
				const y = v * 45 - 0.5;
				const i = Math.floor(x);
				const j = Math.floor(y);
				const a = x - i;
				const b = y - j;
				return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
			};

			observer = new ResizeObserver((entries) => {
				for (const entry of entries) {
					if (entry.target instanceof HTMLCanvasElement) {
						drawHalftone(entry.target, sample);
					}
				}
				kick();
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

	return (
		<div className={`relative min-h-dvh bg-[#090d15] text-[#e5e5e5] @container ${lora.variable} ${poppins.variable} ${robotoMono.variable}`}>
			<h2 className="sr-only">
				SonoCat project page: a filled SONOCAT title floats over an orange halftone banner. As the page scrolls, the title travels down the banner and
				shrinks into a slim bar pinned to the top. Once it attaches to the header it becomes an outline, then fills from left to right as you read.
			</h2>
			<div
				ref={scrollerRef}
				className="@container h-dvh overflow-x-hidden overflow-y-auto bg-[#090d15] text-[#e5e5e5] [--s:calc(100cqw/1512)] [scroll-padding-top:var(--bar-h,max(72px,calc(87*var(--s))))] [font:400_max(14px,calc(15*var(--s)))/1.6_var(--font-lora),serif]"
				tabIndex={0}
				role="region"
				aria-label="SonoCat project page, scrollable"
			>
				<div
					ref={pinRef}
					className="pointer-events-none sticky top-0 z-[4] h-0 before:absolute before:inset-x-0 before:top-0 before:h-[var(--bar-h,max(72px,calc(87*var(--s))))] before:border-b-[0.5px] before:border-[#f4f3f280] before:bg-[#090d15] before:opacity-[var(--bar,0)] before:content-['']"
				>
					<h1
						className="relative mx-auto w-fit origin-top text-center whitespace-nowrap text-[#f5f3f3] [font:900_var(--title-size,calc(212*var(--s)))/1_var(--font-poppins),sans-serif] [transform:translateY(var(--ty,max(72px,calc(105*var(--s)))))_scale(var(--k,1))]"
						aria-label="SONOCAT"
					>
						<span className="block opacity-[calc(1-var(--dock,0))]" aria-hidden="true">
							SONOCAT
						</span>
						<span
							className="absolute inset-0 text-transparent opacity-[var(--dock,0)] [-webkit-text-stroke:calc(max(1px,calc(1.35*var(--s)))/max(var(--k,1),0.05))_#f5f3f3]"
							aria-hidden="true"
						>
							SONOCAT
							<span className="absolute inset-y-0 left-0 w-[calc(var(--read,0)*100%)] overflow-hidden text-[#f5f3f3] [-webkit-text-stroke:0]">
								<span className="block w-max">SONOCAT</span>
							</span>
						</span>
					</h1>
				</div>
				<header
					ref={headerRef}
					className="mb-[var(--hero-gap,max(70px,calc(174*var(--s))))] flex items-center justify-between gap-[max(12px,calc(16*var(--s)))] border-b-[0.5px] border-solid border-[#f4f3f280] px-[max(16px,calc(24*var(--s)))] py-[max(12px,calc(18*var(--s)))] text-[#f4f3f2] [font:500_max(11px,calc(12*var(--s)))/1.4_var(--font-poppins),sans-serif] @max-[769px]:items-start"
				>
					<div className="flex min-w-0 items-center gap-[max(10px,calc(16*var(--s)))]">
						<Link
							href="/"
							className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#f4f3f280] px-[max(10px,calc(12*var(--s)))] whitespace-nowrap text-[#f4f3f2] no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4f3f2]"
						>
							<ArrowLeft aria-hidden="true" size={16} />
							Back
						</Link>
						<NextImage
							className="block h-auto w-[max(84px,calc(112*var(--s)))]"
							alt="Bayu Adnyana"
							width={112}
							height={35}
							sizes="(max-width: 1512px) 8vw, 112px"
							src="/project-page/logo.webp"
						/>
					</div>
					<div className="flex items-center gap-[max(10px,calc(16*var(--s)))] @max-[769px]:flex-col @max-[769px]:items-end @max-[769px]:gap-2">
						<div className="text-right">
							01 about.
							<br />
							02 projects.
							<br />
							03 blog.
						</div>
					</div>
				</header>
				<div ref={heroRef} className="relative z-[2] h-[var(--hero-h,max(210px,calc(514*var(--s))))]">
					<canvas className="block h-full w-full" role="img" aria-label="Orange and black halftone banner" />
				</div>
				<div
					ref={cardRef}
					className="relative z-[3] mx-auto mb-[max(32px,calc(56*var(--s)))] mt-[calc(-1*var(--card-overlap,calc(64*var(--s))))] grid w-[min(1100px,max(min(100%,728px),calc(100%-84px)))] grid-cols-[minmax(0,3fr)_minmax(0,1fr)] gap-[max(12px,calc(28*var(--s)))] rounded-[max(8px,calc(12*var(--s)))] bg-[#090d15] px-[max(16px,calc(26*var(--s)))] py-[max(16px,calc(22*var(--s)))] text-white [font:300_max(13px,calc(13*var(--s)))/1.5_var(--font-poppins),sans-serif] @max-[521px]:grid-cols-[minmax(0,1fr)] @max-[521px]:gap-3"
				>
					<div>
						<p className="mb-[max(8px,calc(12*var(--s)))]">
							<b className="font-medium">An offline desktop app that suggests UCS tags for sound effects and writes them into the file.</b>
						</p>
						SonoCat is my thesis project, a desktop app that suggests UCS tags for sound-effect files so sound designers don’t have to sort their
						libraries by hand. They still choose the tag for every file. The model behind it is one I reproduced from published research.
					</div>
					<dl className="m-0">
						<dt className="font-medium">Year</dt>
						<dd className="mb-[max(6px,calc(8*var(--s)))] mt-0">2026</dd>
						<dt className="font-medium">Role</dt>
						<dd className="mb-[max(6px,calc(8*var(--s)))] mt-0">Frontend Developer</dd>
						<dt className="font-medium">Client</dt>
						<dd className="mb-[max(6px,calc(8*var(--s)))] mt-0">-</dd>
					</dl>
				</div>
				<article className="sonocat-article">
					<p>
						Sound libraries grow faster than anyone can name them. The <strong>Universal Category System</strong>, or UCS, solves the naming half of
						that problem with one shared list of categories and one filename pattern. You can browse the list at{" "}
						<a href="https://universalcategorysystem.com">universalcategorysystem.com</a>.
					</p>
					<p>
						SonoCat works on the other half. It suggests a tag for each sound-effect file, and <em>the sound designer still makes the call</em>.
					</p>
					<h2>What a tag looks like</h2>
					<p>
						A UCS filename opens with a category ID, such as <code className="sonocat-code">DOORWood</code>. The ID stands for one category and one
						subcategory.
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
						<canvas className="sonocat-canvas" role="img" aria-label="Orange and black halftone image" />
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
					<p className="sonocat-footer-note">SonoCat runs offline, so the sound files never have to leave the computer they are on.</p>
				</article>
			</div>
		</div>
	);
}
