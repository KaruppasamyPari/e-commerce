import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "./store";

export const campaignPhotos: Record<string, string> = {
  "Coastal Forms": "/hero.webp",
  "City Uniform": "/campaigns/city-uniform.webp",
  "Daily Ritual": "/campaigns/daily-ritual.webp",
};

export function Campaign() {
  const { products } = useStore();
  const edits = Object.keys(campaignPhotos).filter(name => products.some(p => p.collection.name === name));
  const [index, select] = useState(0);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(preference.matches);
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);
  const paused = reducedMotion || focused;
  const count = edits.length;
  useEffect(() => {
    if (paused || count < 2) return;
    const timer = window.setTimeout(() => select(i => (i + 1) % count), 3000);
    return () => window.clearTimeout(timer);
  }, [index, count, paused]);
  const touch = useRef<[number, number] | null>(null);
  const active = edits[index % edits.length];
  const name = active || "The Collection";
  const [first, last] = name.split(" ");
  const move = (direction: number) => select(i => (i + direction + edits.length) % edits.length);
  return <section className="campaign" aria-label="Collection lookbook" aria-roledescription="carousel"
    onFocus={e => setFocused(e.target.matches(":focus-visible"))}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
    tabIndex={0} onKeyDown={e => {
      if (edits.length > 1 && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault(); move(e.key === "ArrowLeft" ? -1 : 1);
      }
    }}
    onTouchStart={e => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
    onTouchEnd={e => {
      if (!touch.current || edits.length < 2) return;
      const dx = e.changedTouches[0].clientX - touch.current[0];
      const dy = e.changedTouches[0].clientY - touch.current[1];
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
      touch.current = null;
    }}>
    {(count ? edits : [name]).map((edit, i) => (
      <img key={edit} className={"campaign-photo" + (edit === name ? " active" : "")}
        src={campaignPhotos[edit] || "/hero.webp"} alt="" fetchPriority={i === 0 ? "high" : "auto"}/>
    ))}
    <div className="campaign-copy" aria-live={paused ? "polite" : "off"}>
      <h1>{first}<em>{last}</em></h1>
      <Link className="campaign-link" to={active ? "/collection/" + encodeURIComponent(active) : "/shop"}>Shop the collection</Link>
    </div>
    {edits.length > 1 && <div className="campaign-controls">
      <button aria-label="Previous collection" onClick={() => move(-1)}><ChevronLeft/></button>
      <span>{String(edits.indexOf(name) + 1).padStart(2, "0")} / {String(edits.length).padStart(2, "0")}</span>
      <button aria-label="Next collection" onClick={() => move(1)}><ChevronRight/></button>
    </div>}
  </section>;
}
