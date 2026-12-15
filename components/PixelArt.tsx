'use client';

import React from 'react';

export function PixelMascotMini({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      aria-hidden="true"
    >
      {/* Antenna */}
      <rect x="7" y="1" width="2" height="1" fill="#FF389C" />
      <rect x="7" y="2" width="2" height="1" fill="#2E091D" />
      {/* Head outline */}
      <rect x="3" y="3" width="10" height="1" fill="#2E091D" />
      <rect x="2" y="4" width="1" height="7" fill="#2E091D" />
      <rect x="13" y="4" width="1" height="7" fill="#2E091D" />
      <rect x="3" y="11" width="10" height="1" fill="#2E091D" />
      {/* Head fill */}
      <rect x="3" y="4" width="10" height="7" fill="#FFF0F7" />
      <rect x="3" y="4" width="10" height="1" fill="#FF94C8" />
      {/* Screen visor */}
      <rect x="4" y="5" width="8" height="4" fill="#2E091D" />
      {/* Eyes */}
      <rect x="5" y="6" width="2" height="2" fill="#FF389C" />
      <rect x="9" y="6" width="2" height="2" fill="#FF389C" />
      <rect x="5" y="6" width="1" height="1" fill="#FFFFFF" />
      <rect x="9" y="6" width="1" height="1" fill="#FFFFFF" />
      {/* Cheek blush */}
      <rect x="4" y="9" width="1" height="1" fill="#FF94C8" />
      <rect x="11" y="9" width="1" height="1" fill="#FF94C8" />
      {/* Body */}
      <rect x="4" y="12" width="8" height="3" fill="#FF389C" />
      <rect x="3" y="12" width="1" height="3" fill="#2E091D" />
      <rect x="12" y="12" width="1" height="3" fill="#2E091D" />
      <rect x="4" y="15" width="8" height="1" fill="#2E091D" />
      {/* Tiny parcel badge */}
      <rect x="6" y="13" width="4" height="2" fill="#FFF0F7" />
    </svg>
  );
}

export function PixelHeroMascot({ className = 'w-28 h-28' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      role="img"
      aria-label="Maskot Piksel Awsproucement AI Agent"
    >
      {/* Ground pixel shadow */}
      <rect x="6" y="26" width="16" height="1" fill="#2E091D" opacity="0.15" />
      <rect x="8" y="25" width="12" height="1" fill="#2E091D" opacity="0.12" />

      {/* Top Antenna & Signal */}
      <rect x="13" y="1" width="2" height="2" fill="#FF389C" />
      <rect x="12" y="1" width="1" height="1" fill="#FF94C8" />
      <rect x="15" y="1" width="1" height="1" fill="#FF94C8" />
      <rect x="13" y="3" width="2" height="2" fill="#2E091D" />

      {/* Ear pieces */}
      <rect x="4" y="8" width="2" height="5" fill="#2E091D" />
      <rect x="5" y="9" width="1" height="3" fill="#FF389C" />
      <rect x="22" y="8" width="2" height="5" fill="#2E091D" />
      <rect x="22" y="9" width="1" height="3" fill="#FF389C" />

      {/* Head Outline */}
      <rect x="7" y="4" width="14" height="1" fill="#2E091D" />
      <rect x="6" y="5" width="1" height="10" fill="#2E091D" />
      <rect x="21" y="5" width="1" height="10" fill="#2E091D" />
      <rect x="7" y="15" width="14" height="1" fill="#2E091D" />

      {/* Head Surface */}
      <rect x="7" y="5" width="14" height="10" fill="#FFF0F7" />
      <rect x="7" y="5" width="14" height="2" fill="#FF94C8" />
      <rect x="8" y="5" width="3" height="1" fill="#FFFFFF" />

      {/* Visor Screen */}
      <rect x="8" y="7" width="12" height="6" fill="#2E091D" />
      {/* Expressive Pixel Eyes */}
      <rect x="10" y="9" width="2" height="3" fill="#FF389C" />
      <rect x="16" y="9" width="2" height="3" fill="#FF389C" />
      <rect x="10" y="9" width="1" height="1" fill="#FFFFFF" />
      <rect x="16" y="9" width="1" height="1" fill="#FFFFFF" />
      {/* Cute Pixel Smile */}
      <rect x="13" y="11" width="2" height="1" fill="#FF94C8" />

      {/* Cheeks */}
      <rect x="8" y="13" width="2" height="1" fill="#FF94C8" />
      <rect x="18" y="13" width="2" height="1" fill="#FF94C8" />

      {/* Body & Torso */}
      <rect x="8" y="16" width="12" height="6" fill="#FF389C" />
      <rect x="7" y="16" width="1" height="6" fill="#2E091D" />
      <rect x="20" y="16" width="1" height="6" fill="#2E091D" />
      <rect x="8" y="22" width="12" height="1" fill="#2E091D" />
      <rect x="8" y="16" width="12" height="1" fill="#FF94C8" />

      {/* Left Arm */}
      <rect x="4" y="17" width="3" height="3" fill="#FFF0F7" />
      <rect x="3" y="17" width="1" height="3" fill="#2E091D" />
      <rect x="4" y="16" width="3" height="1" fill="#2E091D" />
      <rect x="4" y="20" width="3" height="1" fill="#2E091D" />

      {/* Right Arm holding Pixel PR Clipboard */}
      <rect x="21" y="17" width="3" height="2" fill="#FFF0F7" />
      <rect x="21" y="16" width="3" height="1" fill="#2E091D" />
      <rect x="21" y="19" width="3" height="1" fill="#2E091D" />
      {/* Clipboard */}
      <rect x="23" y="14" width="4" height="6" fill="#FFFFFF" />
      <rect x="22" y="14" width="1" height="6" fill="#2E091D" />
      <rect x="27" y="14" width="1" height="6" fill="#2E091D" />
      <rect x="23" y="13" width="4" height="1" fill="#2E091D" />
      <rect x="23" y="20" width="4" height="1" fill="#2E091D" />
      <rect x="24" y="15" width="2" height="1" fill="#FF389C" />
      <rect x="24" y="17" width="2" height="1" fill="#2E091D" />

      {/* Chest Badge */}
      <rect x="11" y="18" width="6" height="3" fill="#FFF0F7" />
      <rect x="12" y="19" width="4" height="1" fill="#2E091D" />

      {/* Feet */}
      <rect x="9" y="23" width="3" height="2" fill="#2E091D" />
      <rect x="16" y="23" width="3" height="2" fill="#2E091D" />
      <rect x="10" y="23" width="1" height="1" fill="#FF94C8" />
      <rect x="17" y="23" width="1" height="1" fill="#FF94C8" />
    </svg>
  );
}

export function PixelIslandLeft({ className = 'w-28 h-20' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 20"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      aria-hidden="true"
    >
      {/* Pixel Crate / Package on Island */}
      <rect x="7" y="5" width="7" height="6" fill="#FF94C8" />
      <rect x="6" y="5" width="1" height="6" fill="#2E091D" />
      <rect x="14" y="5" width="1" height="6" fill="#2E091D" />
      <rect x="7" y="4" width="7" height="1" fill="#2E091D" />
      <rect x="10" y="5" width="1" height="6" fill="#2E091D" />
      <rect x="7" y="7" width="7" height="1" fill="#FF389C" />
      <rect x="8" y="6" width="2" height="1" fill="#FFF0F7" />

      {/* Tiny Pixel Sprout */}
      <rect x="18" y="8" width="1" height="3" fill="#2E091D" />
      <rect x="16" y="7" width="2" height="1" fill="#FF389C" />
      <rect x="19" y="6" width="2" height="2" fill="#FF389C" />

      {/* Island Top Turf */}
      <rect x="3" y="11" width="22" height="2" fill="#FF389C" />
      <rect x="2" y="11" width="1" height="2" fill="#2E091D" />
      <rect x="25" y="11" width="1" height="2" fill="#2E091D" />
      <rect x="3" y="10" width="22" height="1" fill="#2E091D" />
      <rect x="4" y="11" width="4" height="1" fill="#FF94C8" />

      {/* Stepped Island Base */}
      <rect x="4" y="13" width="20" height="2" fill="#2E091D" />
      <rect x="5" y="13" width="18" height="1" fill="#FFF0F7" />
      <rect x="7" y="15" width="14" height="2" fill="#2E091D" />
      <rect x="8" y="15" width="12" height="1" fill="#FF94C8" />
      <rect x="10" y="17" width="8" height="1" fill="#2E091D" />
    </svg>
  );
}

export function PixelIslandRight({ className = 'w-28 h-20' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 20"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      aria-hidden="true"
    >
      {/* Pixel Document / PR Sheet */}
      <rect x="8" y="3" width="7" height="8" fill="#FFFFFF" />
      <rect x="7" y="3" width="1" height="8" fill="#2E091D" />
      <rect x="15" y="3" width="1" height="8" fill="#2E091D" />
      <rect x="8" y="2" width="7" height="1" fill="#2E091D" />
      <rect x="9" y="4" width="5" height="1" fill="#FF389C" />
      <rect x="9" y="6" width="4" height="1" fill="#2E091D" />
      <rect x="9" y="8" width="5" height="1" fill="#FF94C8" />

      {/* Pixel Coin Stack */}
      <rect x="18" y="7" width="4" height="4" fill="#FF94C8" />
      <rect x="17" y="7" width="1" height="4" fill="#2E091D" />
      <rect x="22" y="7" width="1" height="4" fill="#2E091D" />
      <rect x="18" y="6" width="4" height="1" fill="#2E091D" />
      <rect x="18" y="8" width="4" height="1" fill="#FF389C" />

      {/* Island Top Turf */}
      <rect x="3" y="11" width="22" height="2" fill="#FF389C" />
      <rect x="2" y="11" width="1" height="2" fill="#2E091D" />
      <rect x="25" y="11" width="1" height="2" fill="#2E091D" />
      <rect x="3" y="10" width="22" height="1" fill="#2E091D" />
      <rect x="19" y="11" width="5" height="1" fill="#FF94C8" />

      {/* Stepped Island Base */}
      <rect x="4" y="13" width="20" height="2" fill="#2E091D" />
      <rect x="5" y="13" width="18" height="1" fill="#FFF0F7" />
      <rect x="7" y="15" width="14" height="2" fill="#2E091D" />
      <rect x="8" y="15" width="12" height="1" fill="#FF94C8" />
      <rect x="10" y="17" width="8" height="1" fill="#2E091D" />
    </svg>
  );
}

export function PixelIconAI() {
  return (
    <svg
      width={40}
      height={40}
      viewBox="0 0 20 20"
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="16" height="16" fill="#FFFFFF" />
      <rect x="1" y="2" width="1" height="16" fill="#2E091D" />
      <rect x="18" y="2" width="1" height="16" fill="#2E091D" />
      <rect x="2" y="1" width="16" height="1" fill="#2E091D" />
      <rect x="2" y="18" width="16" height="1" fill="#2E091D" />
      {/* Pixel Spark / Wand */}
      <rect x="9" y="4" width="2" height="2" fill="#FF389C" />
      <rect x="7" y="6" width="2" height="2" fill="#FF94C8" />
      <rect x="11" y="6" width="2" height="2" fill="#FF94C8" />
      <rect x="9" y="8" width="2" height="2" fill="#FF389C" />
      {/* Document Lines */}
      <rect x="5" y="12" width="10" height="1" fill="#2E091D" />
      <rect x="5" y="14" width="7" height="1" fill="#FF389C" />
      <rect x="13" y="14" width="2" height="2" fill="#2E091D" />
    </svg>
  );
}

export function PixelIconVendor() {
  return (
    <svg
      width={40}
      height={40}
      viewBox="0 0 20 20"
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="16" height="16" fill="#FFFFFF" />
      <rect x="1" y="2" width="1" height="16" fill="#2E091D" />
      <rect x="18" y="2" width="1" height="16" fill="#2E091D" />
      <rect x="2" y="1" width="16" height="1" fill="#2E091D" />
      <rect x="2" y="18" width="16" height="1" fill="#2E091D" />
      {/* Pixel Warehouse / Box */}
      <rect x="5" y="5" width="10" height="3" fill="#FF389C" />
      <rect x="4" y="5" width="1" height="10" fill="#2E091D" />
      <rect x="15" y="5" width="1" height="10" fill="#2E091D" />
      <rect x="5" y="4" width="10" height="1" fill="#2E091D" />
      <rect x="5" y="15" width="10" height="1" fill="#2E091D" />
      <rect x="5" y="8" width="10" height="7" fill="#FF94C8" />
      <rect x="8" y="10" width="4" height="5" fill="#2E091D" />
      <rect x="9" y="11" width="2" height="3" fill="#FFF0F7" />
    </svg>
  );
}

export function PixelIconReport() {
  return (
    <svg
      width={40}
      height={40}
      viewBox="0 0 20 20"
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="16" height="16" fill="#FFFFFF" />
      <rect x="1" y="2" width="1" height="16" fill="#2E091D" />
      <rect x="18" y="2" width="1" height="16" fill="#2E091D" />
      <rect x="2" y="1" width="16" height="1" fill="#2E091D" />
      <rect x="2" y="18" width="16" height="1" fill="#2E091D" />
      {/* Pixel Bar Chart */}
      <rect x="4" y="14" width="12" height="1" fill="#2E091D" />
      <rect x="5" y="10" width="2" height="4" fill="#FF94C8" />
      <rect x="8" y="7" width="2" height="7" fill="#FF389C" />
      <rect x="11" y="9" width="2" height="5" fill="#2E091D" />
      <rect x="14" y="5" width="2" height="9" fill="#FF389C" />
      <rect x="5" y="5" width="4" height="1" fill="#2E091D" />
    </svg>
  );
}

export function SteppedPixelDivider({
  topColor = 'transparent',
  bottomColor = '#FF389C',
  accentColor = '#FF94C8',
  flip = false,
}: {
  topColor?: string;
  bottomColor?: string;
  accentColor?: string;
  flip?: boolean;
}) {
  return (
    <div
      className={`w-full overflow-hidden leading-none select-none ${flip ? 'rotate-180' : ''}`}
      style={{ backgroundColor: topColor }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 120 12"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        className="w-full h-8 sm:h-10 block pixelated"
      >
        {/* Stepped pixel wave pattern */}
        <rect x="0" y="9" width="120" height="3" fill={bottomColor} />
        {/* Step blocks */}
        <rect x="0" y="6" width="12" height="3" fill={bottomColor} />
        <rect x="12" y="4" width="12" height="5" fill={bottomColor} />
        <rect x="24" y="7" width="12" height="2" fill={bottomColor} />
        <rect x="36" y="3" width="12" height="6" fill={bottomColor} />
        <rect x="48" y="6" width="12" height="3" fill={bottomColor} />
        <rect x="60" y="2" width="12" height="7" fill={bottomColor} />
        <rect x="72" y="5" width="12" height="4" fill={bottomColor} />
        <rect x="84" y="7" width="12" height="2" fill={bottomColor} />
        <rect x="96" y="4" width="12" height="5" fill={bottomColor} />
        <rect x="108" y="6" width="12" height="3" fill={bottomColor} />

        {/* Pixel highlights along top ridge */}
        <rect x="12" y="3" width="12" height="1" fill={accentColor} />
        <rect x="36" y="2" width="12" height="1" fill={accentColor} />
        <rect x="60" y="1" width="12" height="1" fill={accentColor} />
        <rect x="96" y="3" width="12" height="1" fill={accentColor} />
      </svg>
    </div>
  );
}
