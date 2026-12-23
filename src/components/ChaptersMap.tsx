"use client";

import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

const USMap = dynamic(() => import("./USMap"), { ssr: false });

interface ChaptersMapProps {
  selectedState?: string;
  highlightedCodes?: string[] | null;
  className?: string;
}

export default function ChaptersMap({
  selectedState,
  highlightedCodes = null,
}: ChaptersMapProps) {
  const router = useRouter();

  const handleStateClick = (stateCode: string) => {
    router.push(`/chapters/${stateCode}`);
  };

  return (
    <USMap
      selectedState={selectedState}
      highlightedCodes={highlightedCodes}
      onStateClick={handleStateClick}
      interactive={true}
    />
  );
}
