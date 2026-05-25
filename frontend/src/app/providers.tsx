"use client";

import "@rainbow-me/rainbowkit/styles.css";

import { getDefaultConfig, RainbowKitProvider, type AvatarComponent } from "@rainbow-me/rainbowkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { xLayerMainnet, xLayerTestnet } from "@/config/chains";
import { useState, type ReactNode } from "react";

const config = getDefaultConfig({
  appName: "CupFlow Guard",
  projectId: "cupflow-guard-local",
  chains: [xLayerTestnet, xLayerMainnet],
  ssr: true
});

const CupFlowAvatar: AvatarComponent = ({ size }) => {
  return (
    <div
      aria-hidden="true"
      style={{
        alignItems: "center",
        background: "#111111",
        border: "1px solid rgba(124, 255, 69, 0.55)",
        borderRadius: 999,
        boxShadow: "0 0 0 2px rgba(255, 255, 255, 0.08)",
        color: "#7CFF45",
        display: "flex",
        height: size,
        justifyContent: "center",
        overflow: "hidden",
        width: size
      }}
    >
      <svg
        fill="none"
        height={Math.max(16, Math.round(size * 0.68))}
        viewBox="0 0 64 64"
        width={Math.max(16, Math.round(size * 0.68))}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M36.8 6 15.5 36.2h15.1L27.2 58 48.5 27.8H33.4L36.8 6Z" fill="currentColor" />
      </svg>
    </div>
  );
};

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider avatar={CupFlowAvatar}>{children}</RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
