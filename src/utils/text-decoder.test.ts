import { describe, expect, it } from "vitest";
import { decodeText } from "./text-decoder";

const toBuffer = (bytes: number[] | Uint8Array) => new Uint8Array(bytes).buffer;

describe("decodeText", () => {
  it.each([
    "[00:40.52]It’s not a moment you can capture on film",
    "[00:43.53]But even so I’ll never let it disappear",
    "But hey it’s not like we’re still as young as we were then",
    "“quoted” — dash… café",
    "[00:01.00]君と’僕",
  ])("UTF-8 を文字化けさせない: %s", (text) => {
    expect(decodeText(toBuffer(new TextEncoder().encode(text)))).toBe(text);
  });

  it("Shift_JIS を読み込める", () => {
    // "[00:01.00]こんにちは"
    const bytes = [..."[00:01.00]"].map((c) => c.charCodeAt(0));
    bytes.push(0x82, 0xb1, 0x82, 0xf1, 0x82, 0xc9, 0x82, 0xbf, 0x82, 0xcd);

    expect(decodeText(toBuffer(bytes))).toBe("[00:01.00]こんにちは");
  });

  it("BOM なし UTF-16LE を読み込める", () => {
    const text = "[00:01.00]\n[00:02.00]\n";
    const bytes = [...text].flatMap((c) => [c.charCodeAt(0), 0]);

    expect(decodeText(toBuffer(bytes))).toBe(text);
  });
});
