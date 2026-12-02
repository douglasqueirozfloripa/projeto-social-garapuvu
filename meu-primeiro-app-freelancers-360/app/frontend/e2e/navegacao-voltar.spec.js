// E2E (Playwright) — BOTÃO VOLTAR/AVANÇAR DO NAVEGADOR.
//
// O app troca de tela sem recarregar a página; cada troca vira uma entrada no
// histórico, então o Voltar do navegador precisa refazer o caminho:
//   1. Landing → Login: Voltar volta para a Landing; Avançar reabre o Login
//   2. Logado: Projetos → Vagas: Voltar volta para Projetos, depois para o Início
// Pré: backend em :3001 e frontend no ar (o webServer do playwright.config sobe ambos).
import { test, expect } from "@playwright/test";

test("Voltar do navegador na tela de login retorna para a página inicial", { tag: ["@interface", "@e2e"] }, async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("landing-entrar").click();
  await expect(page.getByTestId("input-email")).toBeVisible();

  await page.goBack();
  await expect(page.getByTestId("landing-entrar")).toBeVisible();
  await expect(page.getByTestId("input-email")).toHaveCount(0);

  await page.goForward();
  await expect(page.getByTestId("input-email")).toBeVisible();
});

test("logado, Voltar do navegador refaz o caminho entre os módulos", { tag: ["@interface", "@e2e"] }, async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("landing-entrar").click();
  await page.getByTestId("input-email").fill("ana.freela@garapuvu.org");
  await page.getByTestId("input-senha").fill("1234");
  await page.getByTestId("enviar-auth").click();
  await expect(page.getByTestId("painel")).toBeVisible();

  await page.getByTestId("nav-projetos").click();
  await page.getByTestId("nav-vagas").click();
  await expect(page.getByTestId("mapa-vagas")).toBeVisible();

  await page.goBack();
  await expect(page.getByTestId("nav-projetos")).toHaveAttribute("aria-current", "page");
  await page.goBack();
  await expect(page.getByTestId("painel")).toBeVisible();
  await expect(page.getByTestId("nav-inicio")).toHaveAttribute("aria-current", "page");

  // a tela de login não volta (já está logado): continua no painel
  await page.goBack();
  await expect(page.getByTestId("input-email")).toHaveCount(0);
});
