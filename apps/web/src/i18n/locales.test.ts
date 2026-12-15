import { describe, expect, it } from "vite-plus/test";

import { getWebLocaleDirection, resolveWebLocaleSelection } from "./locales";

describe("resolveWebLocaleSelection", () => {
  it.each([
    ["system", ["zh-TW", "en-GB"], "en", undefined],
    ["de", ["en-US"], "de", "de"],
    ["ar", ["en-US"], "ar", "ar"],
    ["system", ["ar-PS", "en-GB"], "ar", undefined],
  ] as const)("%s with browser languages %j", (language, browserLocales, catalog, formatting) => {
    expect(resolveWebLocaleSelection(language, browserLocales)).toEqual({
      catalogLocale: catalog,
      formattingLocale: formatting,
    });
  });

  it("system follows the desktop OS languages over the pinned browser list", () => {
    const pinned = ["en-US", "fr-FR", "fr"];
    expect(resolveWebLocaleSelection("system", pinned, ["fr-FR", "fr"])).toEqual({
      catalogLocale: "fr",
      formattingLocale: undefined,
    });
    expect(resolveWebLocaleSelection("system", pinned, [])).toEqual({
      catalogLocale: "en",
      formattingLocale: undefined,
    });
    expect(resolveWebLocaleSelection("de", pinned, ["fr-FR"])).toEqual({
      catalogLocale: "de",
      formattingLocale: "de",
    });
  });
});

describe("getWebLocaleDirection", () => {
  it("uses right to left for Arabic and restores left to right for English", () => {
    expect(getWebLocaleDirection("ar")).toBe("rtl");
    expect(getWebLocaleDirection("en")).toBe("ltr");
  });
});
