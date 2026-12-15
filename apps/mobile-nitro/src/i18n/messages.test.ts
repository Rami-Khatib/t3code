import { msg, part, plural, select } from "gt-i18n";
import { afterEach, describe, expect, it } from "@effect/vitest";

import "../platform/intlPolyfills.ts";
import { applyLanguage, m } from "./messages.ts";

describe("mobile-nitro i18n (GT v12)", () => {
  afterEach(async () => {
    await applyLanguage("en", []);
  });

  it("renders plain strings, variables, plurals, and selects in English by default", () => {
    expect(m(msg("Cancel"))).toBe("Cancel");
    expect(m(msg`Stop ${{ position: 2 }}`)).toBe("Stop 2");
    expect(
      m(
        msg`${plural({ count: 1 }, { one: part`${{ count: 1 }} item`, other: part`${{ count: 1 }} items` })}`,
      ),
    ).toBe("1 item");
    expect(
      m(
        msg`${plural({ count: 3 }, { one: part`${{ count: 3 }} item`, other: part`${{ count: 3 }} items` })}`,
      ),
    ).toBe("3 items");
    expect(
      m(
        msg`Open ${select({ term: "mr" as "mr" | "cr" | "pr" }, { mr: "merge request", cr: "change request", other: "pull request" })}`,
      ),
    ).toBe("Open merge request");
  });

  it("switches to a non-English catalog and resolves both plain and templated messages", async () => {
    await applyLanguage("de", []);
    expect(m(msg("Cancel"))).toBe("Abbrechen");
    // Second call exercises the plain-string cache path.
    expect(m(msg("Cancel"))).toBe("Abbrechen");
    expect(m(msg`#${{ number: 42 }} changes`)).not.toBe("#42 changes");
    await applyLanguage("en", []);
    expect(m(msg("Cancel"))).toBe("Cancel");
  });

  it("keeps cached plural answers apart for rules that differ", () => {
    const ask = (rules: Intl.PluralRules) => [1, 2].map((count) => rules.select(count));
    expect(ask(new Intl.PluralRules("en"))).toEqual(["one", "other"]);
    expect(ask(new Intl.PluralRules("en", { type: "ordinal" }))).toEqual(["one", "two"]);
    expect(ask(new Intl.PluralRules("ru"))).toEqual(["one", "few"]);
    const arabic = new Intl.PluralRules("ar");
    expect([0, 1, 2, 3, 11, 100].map((count) => arabic.select(count))).toEqual([
      "zero",
      "one",
      "two",
      "few",
      "many",
      "other",
    ]);
    expect(new Intl.PluralRules("en", { minimumFractionDigits: 1 }).select(1)).toBe("other");
  });

  it("loads the Arabic catalog for an Arabic device language", async () => {
    await applyLanguage("system", ["ar-PS", "en-US"]);
    expect(m(msg("Cancel"))).toBe("إلغاء");
    expect(m(msg({ context: "pairing code field" })`Code`)).toBe("رمز الربط");
    expect(m(msg`Thread on ${{ machine: "S23 USB" }}`)).toBe("محادثة في S23 USB");
    expect(m(msg`#${{ number: 42 }} changes`)).toBe("تغييرات الطلب رقم \u2068#42\u2069");

    const files = (count: number) =>
      m(
        msg`${plural({ count }, { one: part`${{ count }} file`, other: part`${{ count }} files` })}`,
      );
    expect([0, 1, 2, 3, 11, 100].map(files)).toEqual([
      "لا ملفات",
      "ملف واحد",
      "ملفان",
      "3 ملفات",
      "11 ملفًا",
      "100 ملف",
    ]);

    const sent = (messages: number, threads: number) =>
      m(
        msg`${plural(
          { messages },
          {
            one: part`Sent ${{ messages }} message to ${plural(
              { threads },
              {
                one: part`${{ threads }} thread`,
                other: part`${{ threads }} threads`,
              },
            )}`,
            other: part`Sent ${{ messages }} messages to ${plural(
              { threads },
              {
                one: part`${{ threads }} thread`,
                other: part`${{ threads }} threads`,
              },
            )}`,
          },
        )}`,
      );
    expect(sent(1, 2)).toBe("تم إرسال رسالة واحدة إلى محادثتين");
    expect(sent(3, 11)).toBe("تم إرسال 3 رسائل إلى 11 محادثة");
  });
});
