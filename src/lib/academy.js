import { useEffect } from "react";

export const LEVEL_LABEL = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

export const EVIDENCE_LABEL = {
  established: "Established science",
  peer_reviewed: "Peer-reviewed finding",
  historical: "Historical source",
  hypothesis: "Hypothesis",
  unverified: "Unverified claim",
};

export const CLAIM_LABEL = {
  disputed_physics: "Disputed physics",
  energy_claim: "Free-energy claim",
  medical_claim: "Medical claim",
  extraordinary_claim: "Extraordinary claim",
};

export function formatPrice(course) {
  if (course.is_free) return "Free";
  if (!course.price_cents) return "Price not set";
  const dollars = course.price_cents / 100;
  return `$${Number.isInteger(dollars) ? dollars : dollars.toFixed(2)}`;
}

export function formatDuration(minutes) {
  if (!minutes) return "Length to be confirmed";
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

function setTag(selector, create, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

const meta = (key, name) => () => {
  const el = document.createElement("meta");
  el.setAttribute(key, name);
  return el;
};

// Sets the page title, description, canonical link and share tags for an academy page.
export function useAcademySeo({ title, description, noindex = false, jsonLd }) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : "";
  useEffect(() => {
    if (!title) return;
    const full = `${title} | ZARP Academy`;
    const url = window.location.origin + window.location.pathname;
    document.title = full;
    setTag('meta[name="robots"]', meta("name", "robots"), "content", noindex ? "noindex" : "index, follow");
    setTag('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }), "href", url);
    setTag('meta[property="og:title"]', meta("property", "og:title"), "content", full);
    setTag('meta[property="og:url"]', meta("property", "og:url"), "content", url);
    setTag('meta[property="og:site_name"]', meta("property", "og:site_name"), "content", "ZARP Academy");
    setTag('meta[name="twitter:title"]', meta("name", "twitter:title"), "content", full);
    if (description) {
      setTag('meta[name="description"]', meta("name", "description"), "content", description);
      setTag('meta[property="og:description"]', meta("property", "og:description"), "content", description);
      setTag('meta[name="twitter:description"]', meta("name", "twitter:description"), "content", description);
    }
    if (!ld) return;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = ld;
    document.head.appendChild(script);
    return () => script.remove();
  }, [title, description, noindex, ld]);
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;