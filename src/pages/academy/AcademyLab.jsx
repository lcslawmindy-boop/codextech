import WaveSim from "@/components/academy/WaveSim";
import InterferenceSim from "@/components/academy/InterferenceSim";
import { useAcademySeo } from "@/lib/academy";

export default function AcademyLab() {
  useAcademySeo({ title: "Interactive learning lab", description: "Adjust wave frequency, amplitude and phase and see the physics respond in real time." });
  return (
    <div className="max-w-6xl mx-auto px-5 pt-14 space-y-10">
      <div>
        <h1 className="font-academyhead text-5xl">Learning lab</h1>
        <p className="text-academy-dim mt-4 max-w-2xl">These are mathematical models of established physics, built to help you see an idea. They are teaching tools, not lab measurements. More simulations are added as each course is approved.</p>
      </div>
      <WaveSim />
      <InterferenceSim />
      <p className="text-sm text-academy-dim">Background reading: OpenStax University Physics Volume 1, sections 16.1 to 16.5 (free online).</p>
    </div>
  );
}