"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  X,
  QrCode,
  Camera,
  Upload,
  Copy,
  UserPlus,
  Image,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useTheme } from "../providers/ThemeProvider";
import { useChatStore } from "../../store/useChatStore";
import { useSessionStore } from "../../store/useSessionStore";
import { decodeBytes, encodeBytes } from "../../lib/protocol";
import { parseShareKey } from "../../lib/contracts/shareKey";

interface AddContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddContactModal({ isOpen, onClose }: AddContactModalProps) {
  const { theme } = useTheme();
  const { addContact, showToast, chats } = useChatStore();
  const sessionAlias = useSessionStore.getState().currentUserAlias;
  const identity = sessionAlias
    ? {
        encryptionPublicKey: new TextEncoder().encode(sessionAlias),
        signingPublicKey: new TextEncoder().encode(sessionAlias),
      }
    : null;

  const myCodeID = identity
    ? `uqz1.${[...identity.encryptionPublicKey, ...identity.signingPublicKey]
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("")}`
    : "";

  const [activeTab, setActiveTab] = useState<"mycode" | "scan" | "add">("mycode");
  const [scannedShareId, setScannedShareId] = useState("");
  const [scannedNickname, setScannedNickname] = useState("");
  const [manualShareId, setManualShareId] = useState("");
  const [manualNickname, setManualNickname] = useState("");
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [decoding, setDecoding] = useState(false);
  const [showTestQR, setShowTestQR] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  const modalBg = theme === "light" ? "bg-white" : "bg-[var(--modal)]";
  const modalBorder = theme === "light" ? "border-[var(--border)]" : "border-[var(--border)]";
  const inputBg = theme === "light" ? "bg-[var(--light-input)]" : "bg-[var(--input)]";
  const inputBorder = theme === "light" ? "border-[var(--light-border)]" : "border-[var(--border)]";
  const textPrimary = theme === "light" ? "text-[var(--light-text-primary)]" : "text-[var(--text-primary)]";
  const textSecondary = theme === "light" ? "text-[var(--light-text-secondary)]" : "text-[var(--text-secondary)]";
  const textMuted = theme === "light" ? "text-[var(--light-text-muted)]" : "text-[var(--text-muted)]";
  const accent = theme === "light" ? "text-[var(--light-accent)]" : "text-[var(--accent)]";
  const accentBg = theme === "light" ? "bg-[var(--light-accent-soft)]" : "bg-[var(--accent-tint)]";
  const hoverBg = theme === "light" ? "hover:bg-slate-50" : "hover:bg-white/5";
  const activeTabBg = theme === "light" ? "bg-[var(--light-accent-soft)]" : "bg-[var(--accent-tint)]";
  const dropzoneBg = theme === "light" ? "bg-[var(--light-subtle-surface)]" : "bg-[var(--input)]";
  const dropzoneBorder = theme === "light" ? "border-[var(--light-border)]" : "border-[var(--border)]";

  // Cleanup camera on unmount or tab change
  useEffect(() => {
    if (activeTab !== "scan" || !isOpen) {
      stopCamera();
    }
    return () => stopCamera();
  }, [activeTab, isOpen]);

  const stopCamera = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = undefined;
    }
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setScanning(false);
  };

  const startCamera = async () => {
    try {
      setCameraError("");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setScanning(true);
        scanFrame();
      }
    } catch (err) {
      setCameraError("Camera access denied. Please grant permission or use screenshot upload.");
      console.error("Camera error:", err);
    }
  };

  const scanFrame = () => {
    if (!scanning || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      // Try BarcodeDetector API first
      if ("BarcodeDetector" in window) {
        try {
          const BarcodeDetectorClass = (window as any).BarcodeDetector;
          const detector = new BarcodeDetectorClass({ formats: ["qr_code"] });
          detector.detect(imageData).then((codes: any[]) => {
            if (codes.length > 0) {
              handleDecodedResult(codes[0].rawValue);
            } else if (scanning) {
              animationRef.current = requestAnimationFrame(scanFrame);
            }
          }).catch(() => {
            if (scanning) animationRef.current = requestAnimationFrame(scanFrame);
          });
          return;
        } catch {}
      }

      // Fallback: would use jsQR here if loaded
      if (scanning) {
        animationRef.current = requestAnimationFrame(scanFrame);
      }
    } else if (scanning) {
      animationRef.current = requestAnimationFrame(scanFrame);
    }
  };

  const handleFileUpload = async (file: File) => {
    setDecoding(true);
    try {
      const img = document.createElement("img");
      img.src = URL.createObjectURL(file);
      await new Promise((resolve) => (img.onload = resolve));

      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("Canvas context unavailable");
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      let result: string | null = null;

      // Try BarcodeDetector
      if ("BarcodeDetector" in window) {
        try {
          const detector = new (window as any).BarcodeDetector({ formats: ["qr_code"] });
          const codes = await detector.detect(imageData);
          if (codes.length > 0) result = codes[0].rawValue;
        } catch {}
      }

      // Try jsQR if available
      if (!result && (window as any).jsQR) {
        const jsQR = (window as any).jsQR;
        const code = jsQR(imageData.data, canvas.width, canvas.height);
        if (code) result = code.data;
      }

      if (result) {
        handleDecodedResult(result);
      } else {
        alert("Could not decode QR code. Please try a clearer image.");
      }
    } catch (err) {
      console.error("QR decode error:", err);
      alert("Failed to process image.");
    } finally {
      setDecoding(false);
    }
  };

  const handleDecodedResult = (result: string) => {
    // Expect uqz1... format
    const match = result.match(/(uqz1[a-zA-Z0-9.]+)/);
    if (match) {
      setScannedShareId(match[1]);
      setScannedNickname("");
      stopCamera();
      setActiveTab("add"); // Auto-switch to add tab with prefilled data
    } else {
      setScannedShareId(result);
    }
  };

  const handleSaveContact = useCallback(async (shareId: string, nickname: string) => {
    setError(null);
    const alias = nickname.trim();
    if (alias.length < 1 || alias.length > 40) {
      setError("Nickname must be 1–40 characters.");
      return;
    }
    let publicKey: Uint8Array;
    const pastedKey = shareId.trim();
    if (pastedKey.startsWith("uqz1.")) {
      const parsed = parseShareKey(pastedKey, myCodeID || undefined);
      if (!parsed.ok) {
        setError(
          parsed.reason === "self"
            ? "You cannot add your own identity as a contact."
            : "Enter a valid uqz1. ID or public key."
        );
        return;
      }
      publicKey = parsed.bytes.slice(0, 32);
    } else {
      const legacyKey = pastedKey
        .replace(/[\s\u200B-\u200D\uFEFF]/g, "")
        .replace(/^cloak:/i, "");
      try {
        publicKey = /^[0-9a-f]{64}$/i.test(legacyKey)
          ? Uint8Array.from(
              legacyKey.match(/.{2}/g) ?? [],
              (byte) => Number.parseInt(byte, 16),
            )
          : decodeBytes(legacyKey);
      } catch {
        setError("Enter a valid uqz1. ID or public key.");
        return;
      }
      if (publicKey.length !== 32) {
        setError("Enter a valid uqz1. ID or public key.");
        return;
      }
      if (
        identity &&
        publicKey.every((byte, index) => byte === identity.encryptionPublicKey[index])
      ) {
        setError("You cannot add your own identity as a contact.");
        return;
      }
    }
    const normalizedKey = encodeBytes(publicKey);
    if (chats.some((chat) => chat.recipientPubKey === normalizedKey)) {
      setError("This contact is already in your contacts.");
      return;
    }
    setSaving(true);
    try {
      const chat = await addContact(alias, normalizedKey);
      showToast({ id: crypto.randomUUID(), message: `Contact "${chat.alias}" added.`, type: "success" });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add contact.");
    } finally {
      setSaving(false);
    }
  }, [addContact, chats, identity, myCodeID, showToast, onClose]);

  const handleCopyShareId = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(myCodeID);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  }, [myCodeID]);

  // Reset when opening
  useEffect(() => {
    if (isOpen) {
      setActiveTab("mycode");
      setManualShareId("");
      setManualNickname("");
      setScannedShareId("");
      setScannedNickname("");
      setCopied(false);
      setSaving(false);
      setError(null);
      setShowTestQR(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-fade-in">
      <div
        className={`w-full max-w-md rounded-2xl ${modalBorder} ${modalBg} overflow-hidden animate-slide-up`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-contact-title"
      >
        {/* Header */}
        <div className={`flex items-center justify-between border-b ${modalBorder} px-4 py-3`}>
          <h2 id="add-contact-title" className="text-lg font-semibold {textPrimary}">
            Add Contact
          </h2>
          <button
            onClick={onClose}
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${textMuted} ${hoverBg} transition-colors`}
            aria-label="Close"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Tabs */}
        <div className={`flex border-b ${modalBorder} px-1`}>
          {[
            { id: "mycode", label: "My Code", icon: QrCode },
            { id: "scan", label: "Scan QR", icon: Camera },
            { id: "add", label: "Add Contact", icon: UserPlus },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors rounded-t-lg ${
                activeTab === tab.id
                  ? `${activeTabBg} ${accent} border-b-2 border-[var(--accent)]`
                  : `${textMuted} ${hoverBg}`
              }`}
            >
              <tab.icon className="h-4 w-4" strokeWidth={2} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        <div className="p-4 max-h-[60vh] overflow-y-auto">
          {/* My Code Tab */}
          {activeTab === "mycode" && (
            <div className="space-y-4 text-center">
              <p className={textSecondary}>Share this code to receive messages</p>
              <div className="relative mx-auto h-64 w-64">
                <canvas
                  id="qr-canvas"
                  className="h-full w-full"
                  width={256}
                  height={256}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <input
                    type="text"
                    value={myCodeID}
                    readOnly
                    className={`flex-1 text-center font-mono text-xs ${inputBorder} ${inputBg} px-3 py-2 rounded-lg ${textPrimary} outline-none`}
                  />
                  <button
                    onClick={handleCopyShareId}
                    className={`px-3 py-2 rounded-lg ${inputBorder} ${inputBg} ${textSecondary} ${hoverBg} transition-colors`}
                    aria-label="Copy Share ID"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
                {copied && <p className="text-xs {accent}">Copied to clipboard.</p>}
                <p className="text-xs {textMuted}">Your Share ID • Tap to copy</p>
              </div>
            </div>
          )}

          {/* Scan QR Tab */}
          {activeTab === "scan" && (
            <div className="space-y-4">
              {/* Segmented Switcher */}
              <div className={`flex gap-1 rounded-lg bg-[var(--input)] p-1`}>
                <button
                  onClick={() => {
                    setShowTestQR(false);
                    stopCamera();
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    !scanning && !showTestQR
                      ? `${accentBg} ${accent}`
                      : `${textMuted} hover:text-[var(--text-primary)]`
                  }`}
                >
                  <Upload className="h-4 w-4" />
                  Upload Screenshot
                </button>
                <button
                  onClick={() => {
                    setShowTestQR(false);
                    startCamera();
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    scanning && !showTestQR
                      ? `${accentBg} ${accent}`
                      : `${textMuted} hover:text-[var(--text-primary)]`
                  }`}
                >
                  <Camera className="h-4 w-4" />
                  Use Camera
                </button>
              </div>

              {/* Upload Screenshot Panel */}
              {!scanning && !showTestQR && (
                <div className="space-y-4">
                  <div
                    className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${dropzoneBorder} ${dropzoneBg}`}
                    onDragOver={(e) => e.preventDefault()}
                    onDragLeave={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files[0];
                      if (file && file.type.startsWith("image/")) {
                        handleFileUpload(file);
                      }
                    }}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file);
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      aria-label="Upload QR screenshot"
                    />
                    <Image className="mx-auto h-12 w-12 {textMuted}" strokeWidth={1.5} />
                    <p className="mt-2 {textSecondary}">Drag & drop or click to upload</p>
                    <p className="text-xs {textMuted}">PNG, JPG, WebP • Decoded on-device</p>
                    {decoding && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl">
                        <Loader2 className="h-8 w-8 animate-spin {accent}" />
                      </div>
                    )}
                  </div>

                  {scannedShareId && (
                    <div className={`space-y-3 rounded-lg border ${inputBorder} bg-[var(--input)] p-4`}>
                      <h4 className="font-medium {textPrimary}">Extracted Share ID</h4>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={scannedShareId}
                          readOnly
                          className={`flex-1 font-mono text-xs ${inputBorder} ${inputBg} px-3 py-2 rounded ${textPrimary}`}
                        />
                        <button
                          onClick={() => navigator.clipboard.writeText(scannedShareId)}
                          className={`px-3 py-2 rounded ${inputBorder} ${inputBg} ${textSecondary} ${hoverBg}`}
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={scannedNickname}
                        onChange={(e) => setScannedNickname(e.target.value)}
                        placeholder="Nickname (required)"
                        className={`w-full ${inputBorder} ${inputBg} px-3 py-2 rounded ${textPrimary} placeholder:{textMuted} outline-none focus:border-[var(--accent)]`}
                      />
                      <button
                        onClick={() => handleSaveContact(scannedShareId, scannedNickname)}
                        disabled={!scannedNickname.trim() || saving}
                        className={`w-full py-2 rounded-lg font-medium transition-colors ${
                          scannedNickname.trim() && !saving
                            ? `bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]`
                            : `bg-[var(--input)] text-[var(--text-muted)] cursor-not-allowed`
                        }`}
                      >
                        {saving ? "Saving..." : "Save & Connect"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Camera Panel */}
              {scanning && !showTestQR && (
                <div className="relative">
                  <div className="aspect-video rounded-xl overflow-hidden bg-black">
                    <video
                      ref={videoRef}
                      className="h-full w-full object-cover"
                      playsInline
                      muted
                    />
                    <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-0" />
                    {/* Viewfinder Guides */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="relative h-[60%] w-[60%] max-w-[200px] max-h-[200px]">
                        <div className="absolute inset-0 border-2 border-[var(--accent)]/50 rounded-lg" />
                        {/* Corner brackets */}
                        {["tl", "tr", "bl", "br"].map((corner) => (
                          <div
                            key={corner}
                            className={`absolute h-6 w-6 border-2 border-[var(--accent)] ${
                              corner.startsWith("t") ? "top-0" : "bottom-0"
                            } ${corner.endsWith("l") ? "left-0" : "right-0"} ${
                              corner === "tl" ? "rounded-tl-lg" : ""
                            } ${corner === "tr" ? "rounded-tr-lg" : ""} ${
                              corner === "bl" ? "rounded-bl-lg" : ""
                            } ${corner === "br" ? "rounded-br-lg" : ""}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  {cameraError && (
                    <div className="mt-3 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
                      <AlertTriangle className="inline h-4 w-4 mr-1" />
                      {cameraError}
                    </div>
                  )}
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={stopCamera}
                      className={`flex-1 py-2 rounded-lg border ${inputBorder} ${inputBg} font-medium ${textPrimary} ${hoverBg}`}
                    >
                      Stop Scanning
                    </button>
                    <button
                      onClick={() => setShowTestQR(true)}
                      className={`flex-1 py-2 rounded-lg border ${inputBorder} ${inputBg} font-medium ${textPrimary} ${hoverBg}`}
                    >
                      Test Sample QR
                    </button>
                  </div>
                </div>
              )}

              {/* Test QR Panel */}
              {showTestQR && (
                <div className="space-y-4 text-center">
                  <p className={textSecondary}>Scan this test QR to verify the scanner works</p>
                  <canvas
                    id="test-qr-canvas"
                    className="mx-auto h-64 w-64"
                    width={256}
                    height={256}
                  />
                  <p className="text-xs {textMuted}">Contains: uqz1test123456789</p>
                  <button
                    onClick={() => setShowTestQR(false)}
                    className={`px-4 py-2 rounded-lg ${inputBorder} ${inputBg} font-medium ${textPrimary} ${hoverBg}`}
                  >
                    Back to Scanner
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Add Contact Tab */}
          {activeTab === "add" && (
            <div className="space-y-4">
              <p className={textSecondary}>Enter their Share ID or Public Key to connect</p>
              <div className="space-y-3">
                <input
                  type="text"
                  value={manualShareId}
                  onChange={(e) => setManualShareId(e.target.value)}
                  placeholder="uqz1... or Ed25519 Public Key"
                  className={`w-full ${inputBorder} ${inputBg} px-3 py-2 rounded ${textPrimary} placeholder:{textMuted} outline-none focus:border-[var(--accent)]`}
                  autoFocus
                />
                <input
                  type="text"
                  value={manualNickname}
                  onChange={(e) => setManualNickname(e.target.value)}
                  placeholder="Nickname"
                  className={`w-full ${inputBorder} ${inputBg} px-3 py-2 rounded ${textPrimary} placeholder:{textMuted} outline-none focus:border-[var(--accent)]`}
                />
                <button
                  onClick={() => handleSaveContact(manualShareId, manualNickname)}
                  disabled={!manualShareId.trim() || !manualNickname.trim() || saving}
                  className={`w-full py-2 rounded-lg font-medium transition-colors ${
                    manualShareId.trim() && manualNickname.trim() && !saving
                      ? `bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]`
                      : `bg-[var(--input)] text-[var(--text-muted)] cursor-not-allowed`
                  }`}
                >
                  {saving ? "Saving..." : "Save Contact"}
                </button>
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <div className="pt-4 border-t {modalBorder} space-y-2 text-xs {textMuted}">
                <p>• Share IDs start with <code className="font-mono">uqz1</code></p>
                <p>• Public Keys are 44-char base64 (Ed25519)</p>
                <p>• All connections are E2EE • 0 bytes stored on server</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}