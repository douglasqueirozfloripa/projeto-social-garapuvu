// E2E (Playwright) — PROJETO PUBLICADO VIRA VAGA NO GLOBO (e some ao excluir).
//
// Jornada: contratante cria um projeto com área + cidade → ele aparece no
// "Vagas no Brasil" (pino, filtro, cartão "Publicada na plataforma") e fica
// guardado no localStorage → o contratante exclui o projeto → a vaga sai do
// globo E do localStorage.
// Pré: backend em :3001 e frontend no ar (o webServer do playwright.config sobe ambos).
import { test, expect } from "@playwright/test";

const CHAVE = "freelavalia_vagas_publicadas";
const lerLocal = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || "[]"), CHAVE);

test("projeto novo aparece no globo e no localStorage; ao excluir, some dos dois", { tag: ["@interface", "@e2e"] }, async ({ page }) => {
  const titulo = `Festival de Inverno ${Date.now()}`;

  // ---- login do contratante semeado ----
  await page.goto("/");
  await page.getByTestId("landing-entrar").click();
  await page.getByTestId("input-email").fill("dougaq@gmail.com");
  await page.getByTestId("input-senha").fill("1234");
  await page.getByTestId("enviar-auth").click();
  await expect(page.getByTestId("painel")).toBeVisible();

  // ---- cria o projeto com área e cidade ----
  await page.getByTestId("nav-projetos").click();
  await page.getByTestId("novo-projeto").click();
  await page.getByTestId("input-titulo").fill(titulo);
  await page.getByTestId("input-descricao").fill("Produção de palco e credenciamento.");
  await page.getByTestId("input-area-projeto").selectOption("eventos");
  await page.getByTestId("input-estado-projeto").selectOption("PE");
  await page.getByTestId("input-cidade-projeto").selectOption("recife");
  await page.getByTestId("salvar-projeto").click();
  const card = page.getByTestId("projeto-card").filter({ hasText: titulo });
  await expect(card).toBeVisible();
  await expect(card.getByTestId("projeto-vaga-local")).toHaveText(/Eventos · Recife/);

  // ---- ficou salvo no localStorage ----
  expect(await lerLocal(page)).toEqual(
    expect.arrayContaining([expect.objectContaining({ titulo, area: "eventos", cidade: "recife" })]),
  );

  // ---- aparece no globo: filtro Eventos + estado PE + cidade Recife ----
  await page.getByTestId("nav-vagas").click();
  await page.getByTestId("filtro-area-eventos").click();
  await expect(page.getByTestId("pino-recife")).toBeAttached();
  await page.getByTestId("estado-PE").click();
  await page.getByTestId("cidade-recife").click();
  const vaga = page.getByTestId("vaga-card").filter({ hasText: titulo });
  await expect(vaga).toBeVisible();
  await expect(vaga.getByTestId("selo-publicada")).toBeVisible();
  await expect(vaga).toContainText("Seu projeto"); // o dono não se candidata à própria vaga

  // ---- exclui o projeto ----
  await page.getByTestId("nav-projetos").click();
  page.once("dialog", (dialog) => dialog.accept());
  await card.getByTestId("excluir-projeto").click();
  await expect(card).toHaveCount(0);

  // ---- sumiu do localStorage e do globo ----
  expect((await lerLocal(page)).some((p) => p.titulo === titulo)).toBe(false);
  await page.getByTestId("nav-vagas").click();
  await expect(page.getByTestId("mapa-vagas")).toBeVisible();
  await expect(page.getByTestId("vaga-card").filter({ hasText: titulo })).toHaveCount(0);
});
