"use client";

import dynamic from "next/dynamic";

const DysonSwarmSimulator = dynamic(() => import("@/components/DysonSwarmSimulator"), {
    ssr: false,
});

export default function Home() {
    return <DysonSwarmSimulator />;
}

