// E2E (Playwright) — VAGAS NO BRASIL (mini globo).
//
// Jornada real no navegador, com login de verdade nos usuários semeados pelo
// backend (senha "1234"): menu → globo → filtro → zoom → cidade → interesse.
// Os dados das vagas são fictícios (frontend), então os números são estáveis.
// Pré: backend em :3001 e frontend em :5173 (o webServer do playwright.config sobe ambos).
import { test, expect } from "@playwright/test";
import { VAGAS_FAKE } from "../src/vagas/vagasFake.js";

// números esperados saem dos próprios dados fictícios (gerados com semente fixa)
const emFloripaTec = VAGAS_FAKE.filter((v) => v.cidade === "florianopolis" && v.area === "tecnologia").length;

async function entrar(page, email) {
  await page.goto("/");
  await page.getByTestId("landing-entrar").click();
  await page.getByTestId("input-email").fill(email);
  await page.getByTestId("input-senha").fill("1234");
  await page.getByTestId("enviar-auth").click();
  await expect(page.getByTestId("painel")).toBeVisible();
}

test("freelancer explora o globo: filtra, dá zoom, escolhe cidade e marca interesse", { tag: ["@interface", "@e2e"] }, async ({ page }) => {
  await entrar(page, "ana.freela@garapuvu.org");

  await page.getByTestId("nav-vagas").click();
  await expect(page.getByTestId("nav-vagas")).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { level: 1, name: "Vagas no Brasil" })).toBeVisible();
  await expect(page.getByTestId("globo-brasil")).toBeVisible();

  // filtro por área
  await page.getByTestId("filtro-area-tecnologia").click();
  await expect(page).toHaveURL(/area=tecnologia/);
  await expect(page.getByTestId("contagem-vagas")).toContainText("Tecnologia");

  // zoom in / zoom out pelos botões
  await page.getByTestId("giro-automatico").click(); // pausa o giro, se estiver ligado
  const zoom = page.getByTestId("hud-zoom");
  await page.getByTestId("zoom-mais").click();
  await expect(zoom).not.toHaveText("ZOOM 1.0×");
  await page.getByTestId("centralizar").click();
  await expect(zoom).toHaveText("ZOOM 1.0×");

  // estado → cidade pela lista: o globo voa até lá e a lista filtra
  await page.getByTestId("estado-SC").click();
  await expect(page.getByRole("heading", { level: 2, name: "Santa Catarina" })).toBeVisible();
  await page.getByTestId("cidade-florianopolis").click();
  await expect(page.getByRole("heading", { level: 2, name: "Florianópolis · SC" })).toBeVisible();
  // ≥ porque outros E2E publicam projetos reais no backend compartilhado (somam à lista)
  await expect(page.getByTestId("contagem-vagas")).toContainText(/vagas · Tecnologia/);
  const listadas = parseInt((await page.getByTestId("contagem-vagas").textContent()).replace(/\D.*$/, ""), 10);
  expect(listadas).toBeGreaterThanOrEqual(emFloripaTec);
  // escolher a cidade nunca AFASTA: fica no maior entre o zoom do estado e 14×
  await expect(page.getByTestId("globo")).toHaveAttribute("data-animando", "nao");
  expect(parseFloat((await zoom.textContent()).replace("ZOOM ", ""))).toBeGreaterThanOrEqual(14);
  await expect(page.getByTestId("balao-florianopolis")).toBeVisible();

  // % abertas/fechadas e filtro de status
  await expect(page.getByTestId("resumo-status")).toContainText("% abertas");
  await page.getByTestId("filtro-status-aberta").click();
  await expect(page.getByTestId("contagem-vagas")).toContainText("só abertas");

  // interesse na primeira vaga da lista
  const primeira = page.getByTestId("vaga-card").first().getByRole("button", { name: "Tenho interesse" });
  await primeira.click();
  await expect(page.getByTestId("vaga-card").first().getByRole("button", { name: "✓ Interesse enviado" })).toHaveAttribute("aria-pressed", "true");
});

test("contratante vê o atalho do mapa no painel e usa zoom pela roda do mouse", { tag: ["@interface", "@e2e"] }, async ({ page }) => {
  await entrar(page, "dougaq@gmail.com");

  await page.getByTestId("atalho-vagas").click();
  await expect(page.getByTestId("mapa-vagas")).toBeVisible();

  const globo = page.getByTestId("globo");
  await page.getByTestId("giro-automatico").click();
  await globo.hover();
  await page.mouse.wheel(0, -300);
  await expect(page.getByTestId("hud-zoom")).not.toHaveText("ZOOM 1.0×");

  // pino clicável no globo — espera o "voo" de volta ao centro terminar, senão
  // o clique cai onde o pino ESTAVA (ele se move durante a animação)
  await page.getByTestId("centralizar").click();
  await expect(globo).toHaveAttribute("data-animando", "nao");
  await page.getByTestId("pino-manaus").click({ force: true });
  await expect(page.getByTestId("cidade-manaus")).toHaveAttribute("aria-pressed", "true");
});
