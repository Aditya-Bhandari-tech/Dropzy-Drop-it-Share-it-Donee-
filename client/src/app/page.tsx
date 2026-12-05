"use client";

import React, { useState } from "react";
import Navbar, { FeatureTab } from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FileSharingCard from "@/components/FileSharingCard";
import UrlShortenerCard from "@/components/UrlShortenerCard";
import QrToolCard from "@/components/QrToolCard";
import StringGeneratorCard from "@/components/StringGeneratorCard";
import ColorConverterCard from "@/components/ColorConverterCard";
import NumberConverterCard from "@/components/NumberConverterCard";
import IntroAnimation from "@/components/IntroAnimation";
import UserGuideModal from "@/components/UserGuideModal";
import Footer from "@/components/Footer";

export default function Home() {
  const [activeTab, setActiveTab] = useState<FeatureTab>("filesharing");
  const [scannedCode, setScannedCode] = useState("");
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const handleQrCodeDetected = (code: string) => {
    setScannedCode(code);
    setActiveTab("filesharing");
  };

  return (
    <>
      {/* Intro animation (first-time session only) */}
      <IntroAnimation onComplete={() => {}} />

      {/* Safety & How It Works User Guide Modal */}
      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      <div className="min-h-screen bg-gradient-to-b from-[#cfdced] via-[#e2ebf8] to-[#edf3fc] text-slate-800 flex flex-col justify-between selection:bg-blue-600 selection:text-white">
        {/* Ambient background glows */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-300/30 rounded-full blur-[100px]" />
          <div className="absolute top-1/4 -right-32 w-96 h-96 bg-indigo-200/40 rounded-full blur-[120px]" />
          <div className="absolute bottom-10 left-1/3 w-[500px] h-[500px] bg-sky-200/30 rounded-full blur-[140px]" />
        </div>

        <div className="relative z-10 flex flex-col items-center w-full px-3 sm:px-6 lg:px-8 py-4 sm:py-7">
          {/* Main Canvas Card */}
          <div className="w-full max-w-6xl bg-gradient-to-br from-white/95 via-white/85 to-[#e9f1fc]/90 backdrop-blur-2xl rounded-[32px] sm:rounded-[40px] border border-white/90 shadow-[0_25px_60px_-15px_rgba(37,99,235,0.12)] p-4 sm:p-7 lg:p-10 transition-all">
            {/* Top Navigation with Mobile Hamburger Menu & Guide Link */}
            <Navbar
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onOpenGuide={() => setIsGuideOpen(true)}
            />

            {/*
              Core 2-Column Section:
              - Mobile view: WORKING TOOL SECTION IS FIRST (order-1), INFO CARD IS SECOND AFTER SCROLLING (order-2).
              - Desktop view: INFO CARD IS ON LEFT (lg:order-1 lg:col-span-7), WORKING TOOL IS ON RIGHT (lg:order-2 lg:col-span-5).
            */}
            <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mt-4 lg:mt-7">
              {/*
                1. Working Section (Right Column on Desktop, TOP FIRST on Mobile):
                order-1 lg:order-2 lg:col-span-5
              */}
              <div className="order-1 lg:order-2 lg:col-span-5 w-full flex justify-center">
                {activeTab === "filesharing" && (
                  <FileSharingCard
                    initialCode={scannedCode}
                    onSwitchToQrStudio={() => setActiveTab("qrcode")}
                  />
                )}

                {activeTab === "shortener" && <UrlShortenerCard />}

                {activeTab === "qrcode" && (
                  <QrToolCard onOpenTransfer={handleQrCodeDetected} />
                )}

                {activeTab === "generator" && (
                  <StringGeneratorCard
                    onUseCodeInReceiver={(code) => {
                      setScannedCode(code);
                      setActiveTab("filesharing");
                    }}
                  />
                )}

                {activeTab === "color" && <ColorConverterCard />}

                {activeTab === "number" && <NumberConverterCard />}
              </div>

              {/*
                2. Dynamic Info Card (Left Column on Desktop, SECOND AFTER SCROLLING on Mobile):
                order-2 lg:order-1 lg:col-span-7
              */}
              <div className="order-2 lg:order-1 lg:col-span-7 flex flex-col justify-center">
                <HeroSection
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  onOpenGuide={() => setIsGuideOpen(true)}
                />
              </div>
            </main>
          </div>
        </div>

        {/* Footer with Developer Portfolio Link */}
        <Footer />
      </div>
    </>
  );
}
