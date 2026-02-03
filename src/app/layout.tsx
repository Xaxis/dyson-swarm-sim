import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Dyson Swarm Simulator | 100% Physics Accurate",
    description:
        "Interactive 3D Dyson Swarm simulator with 100% physics accurate orbital mechanics. Explore megastructure dynamics, solar radiation pressure, and gravitational interactions.",
    keywords: ["Dyson Swarm", "Dyson Sphere", "megastructure", "orbital mechanics", "solar power", "space engineering", "orbital simulator", "physics simulation"],
    authors: [{ name: "Wil Neeley" }],
    openGraph: {
        title: "Dyson Swarm Simulator",
        description: "Interactive 3D Dyson Swarm simulator with 100% physics accurate orbital mechanics",
        url: "https://dyson-swarm-sim.com",
        siteName: "dyson-swarm-sim.com",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Dyson Swarm Simulator",
        description: "Interactive 3D Dyson Swarm simulator with 100% physics accurate orbital mechanics",
    },
    metadataBase: new URL("https://dyson-swarm-sim.com"),
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>{children}</body>
        </html>
    );
}

