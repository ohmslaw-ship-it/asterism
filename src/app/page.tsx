import { Hero } from "@/components/Hero";

export default function Home() {
  return (
    <div className="sky-page">
      <Hero />
      <section id="how" className="page-anchor" aria-hidden="true" />
      <section id="report" className="page-anchor" aria-hidden="true" />
    </div>
  );
}