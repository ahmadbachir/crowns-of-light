import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4328, strictPort: true },
});
const browser = await chromium.launch({
  executablePath:
    process.platform === "win32"
      ? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
      : undefined,
});
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(3300);
  p.on("pageerror", (e) => {
    throw e;
  });
  const click = async (text) =>
    p.getByText(text, { exact: true }).first().click();
  const go = async (route) => {
    await p.locator('.preview a[href="#' + route + '"]').click();
    await p.waitForSelector(
      route === "home" ? ".hero" : route === "family" ? ".portal" : ".staff",
    );
  };
  await p.goto("http://127.0.0.1:4328/");
  await p.waitForSelector(".hero");
  await p.evaluate(() => document.fonts.ready);
  for (let width of [1440, 390, 320, 820]) {
    await p.setViewportSize({ width, height: 960 });
    for (let route of ["home", "family", "teacher", "admin"]) {
      await go(route);
      for (let lang of ["EN", "عربي", "FR"]) {
        await click(lang);
        if (await p.evaluate(() => document.body.scrollWidth > innerWidth))
          console.log("overflow", route, width, lang);
      }
      if ([1440, 390].includes(width) && ["home", "family"].includes(route))
        await p.screenshot({
          path: "../" + route + width + ".jpg",
          fullPage: true,
        });
    }
  }
  await go("home");
  await click("S’inscrire");
  await p.locator(".profile").first().click();
  await click("Confirmer l’inscription");
  await p.locator("dialog a").click();
  await p.getByText("Les leçons d’Aya").waitFor();
  await go("teacher");
  await p.getByLabel("Aya").selectOption("1");
  await click("Leçons");
  await p.locator("textarea").first().fill("Review lesson");
  await click("Garder en brouillon");
  await go("family");
  assert.equal(await p.getByText("Review lesson").count(), 0);
  await go("teacher");
  await p.locator("form button").last().click();
  await go("family");
  await p.getByText("Review lesson").waitFor();
  await click("Présences");
  await p.getByText("Absent", { exact: true }).waitFor();
  await p.reload();
  await p.getByText("Review lesson").waitFor();
  await go("home");
  await click("Liste d’attente");
  await p.locator(".profile").first().click();
  await click("Rejoindre la liste");
  await p.locator("dialog a").click();
  assert.equal(await p.locator(".material").count(), 0);
  await go("admin");
  await p.locator("input[name=cap]").fill("3");
  await click("Enregistrer");
  await click("Admettre");
  await go("family");
  await p.locator(".material").first().waitFor();
  console.log(
    "Enrollment, attendance, draft, publishing, persistence and waitlist passed",
  );
} finally {
  await browser.close();
  await server.close();
}
