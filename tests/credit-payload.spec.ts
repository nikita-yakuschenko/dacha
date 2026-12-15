import { expect, test } from "@playwright/test";
import { parseLead } from "../src/lib/dacha-lead";

test("server accepts credit interest without losing configuration", () => {
  const result = parseLead({ name: "Demo", contact: "+79991234567", channel: "phone", project: "dacha-24", format: "assembly", terrace: true, extras: ["paint"], attribution: {}, interest: "Покупка в кредит" }, "12345678-1234-4234-8234-123456789012");
  expect(result.ok).toBe(true);
  if (result.ok) expect(result.lead).toMatchObject({ interest: "Покупка в кредит", project: "dacha-24", format: "assembly", terrace: true, extras: ["paint"] });
});
