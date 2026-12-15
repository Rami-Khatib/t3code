import { expect, it } from "vite-plus/test";

import "~/index.css";

import { render } from "../../../test/render";
import { Combobox, ComboboxSearchInput } from "./combobox";
import { MenuSearchInput } from "./menu";
import { SelectButton } from "./select";
import { Table, TableHead, TableHeader, TableRow } from "./table";

it("keeps search icons on the padded side of fields in both directions", async () => {
  for (const direction of ["rtl", "ltr"] as const) {
    await using screen = await render(
      <div dir={direction} className="w-64">
        <MenuSearchInput aria-label="بحث في القائمة" />
        <Combobox>
          <ComboboxSearchInput placeholder="بحث في الخيارات" />
        </Combobox>
      </div>,
    );

    const labels = screen.container.querySelectorAll("label");
    expect(labels).toHaveLength(2);
    for (const label of labels) {
      const input = label.querySelector("input")!;
      const icon = label.querySelector("svg")!;
      const inputBounds = input.getBoundingClientRect();
      const iconBounds = icon.getBoundingClientRect();
      expect(inputBounds.width).toBeGreaterThan(100);
      const inputStyle = getComputedStyle(input);
      expect(inputStyle.direction).toBe(direction);
      const distanceFromStart =
        direction === "rtl"
          ? inputBounds.right - iconBounds.right
          : iconBounds.left - inputBounds.left;
      expect(Math.abs(distanceFromStart)).toBeLessThan(1);
      expect(Number.parseFloat(inputStyle.paddingInlineStart)).toBeGreaterThan(iconBounds.width);
    }
  }
});

it("aligns selection labels and table headings to the start of the text direction", async () => {
  await using screen = await render(
    <div dir="rtl" className="w-64">
      <SelectButton>العربية</SelectButton>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>اللغة</TableHead>
          </TableRow>
        </TableHeader>
      </Table>
    </div>,
  );

  const label = screen.container.querySelector<HTMLElement>('[data-slot="select-trigger"] > span')!;
  const heading = screen.container.querySelector<HTMLElement>('[data-slot="table-head"]')!;
  expect(getComputedStyle(label).textAlign).toBe("start");
  expect(getComputedStyle(heading).textAlign).toBe("start");
  expect(getComputedStyle(label).direction).toBe("rtl");
  expect(getComputedStyle(heading).direction).toBe("rtl");
});
