import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Prophecy from "@/components/Prophecy";
import Pillars from "@/components/Pillars";
import Platform from "@/components/Platform";
import MatrixPreview from "@/components/MatrixPreview";
import Origin from "@/components/Origin";
import OnChainTransparency from "@/components/OnChainTransparency";
import CallToAction from "@/components/CallToAction";
import Directories from "@/components/Directories";
import Footer from "@/components/Footer";
import SceneWrapper from "@/components/SceneWrapper";
import { ReadingProgressRail, ChapterRail } from "@/components/motion/MotionPrimitives";

const HOME_CHAPTERS = [
  { id: "hero", num: "00", label: "Overview" },
  { id: "prophecy", num: "01", label: "Prophecy" },
  { id: "pillars", num: "02", label: "Pillars" },
  { id: "platform", num: "03", label: "Platform" },
  { id: "matrix", num: "04", label: "3D Matrix" },
  { id: "transparency", num: "05", label: "On-Chain" },
  { id: "origin", num: "06", label: "Origin" },
  { id: "directories", num: "07", label: "Ecosystem" },
  { id: "join", num: "08", label: "Join" },
];

export default function Home() {
  return (
    <SceneWrapper theme="main">
      <ReadingProgressRail color="teal" />
      <Navbar />
      <ChapterRail chapters={HOME_CHAPTERS} />
      <main>
        <Hero />
        <div className="scene-break" />
        <Prophecy />
        <div className="scene-break" />
        <Pillars />
        <div className="scene-break" />
        <Platform />
        <div className="scene-break" />
        <MatrixPreview />
        <div className="scene-break" />
        <OnChainTransparency />
        <div className="scene-break" />
        <Origin />
        <div className="scene-break" />
        <Directories />
        <div className="scene-break" />
        <CallToAction />
      </main>
      <Footer />
    </SceneWrapper>
  );
}
