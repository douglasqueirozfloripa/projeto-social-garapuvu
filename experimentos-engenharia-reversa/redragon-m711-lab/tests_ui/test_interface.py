"""Testes de interface: a página real num navegador (Playwright), servidor HTTP real e mouse simulado.

Rodam à parte dos testes de tests/ porque precisam do Playwright e de um navegador:
    uv run --no-project --python 3.12 --with playwright python -m unittest discover -s tests_ui -v

O navegador é o Google Chrome instalado (channel="chrome"), que já existe no Mac e nos runners
ubuntu do GitHub. Sem ele, tenta o Chromium do Playwright (playwright install chromium).
"""
import os
import sys
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests"))
from apoio import FakeMouse, load_module  # noqa: E402

try:
    from playwright.sync_api import expect, sync_playwright
except ImportError:  # pragma: no cover - depende do ambiente
    sync_playwright = None

ONDA = bytes([0x02, 0x08, 0x00])
APLICAR_MS = 9000  # a interface segura o loading por 6 s enquanto o mouse aplica


def abrir_navegador(pw):
    erros = []
    for opcoes in ({"channel": "chrome"}, {}):
        try:
            return pw.chromium.launch(**opcoes)
        except Exception as e:  # noqa: BLE001
            erros.append(f"{opcoes or 'chromium'}: {e}")
    raise RuntimeError("nenhum navegador disponível: " + " | ".join(erros))


@unittest.skipIf(sync_playwright is None, "Playwright não instalado")
class InterfaceTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.mouse = FakeMouse()
        cls.srv = load_module("server", cls.tmp.name, cls.mouse)
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), cls.srv.H)
        porta = cls.httpd.server_address[1]
        cls.url = f"http://127.0.0.1:{porta}/"
        # o servidor só aceita o próprio endereço; no teste a porta é aleatória
        cls.srv.ALLOWED_HOSTS.add(f"127.0.0.1:{porta}")
        cls.srv.ALLOWED_ORIGINS.add(f"http://127.0.0.1:{porta}")
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()
        cls.pw = sync_playwright().start()
        cls.browser = abrir_navegador(cls.pw)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()
        cls.srv.anim_cancel()
        cls.httpd.shutdown()
        cls.httpd.server_close()
        cls.tmp.cleanup()

    def setUp(self):
        self.mouse.reset()
        self.srv.anim_cancel()
        self.srv.state.update(dev=None, backup_done=True, log=[])
        self.srv.guard.update(checks=0, fixes=0, last=None, error=None)
        if os.path.exists(self.srv.STATE_FILE):
            os.remove(self.srv.STATE_FILE)
        self.page = self.browser.new_page()
        self.erros_js = []
        self.page.on("pageerror", lambda e: self.erros_js.append(str(e)))
        self.page.goto(self.url)
        expect(self.page.locator("#status")).to_have_text("mouse conectado")

    def tearDown(self):
        self.page.close()
        self.assertEqual(self.erros_js, [], "a página não pode ter erros de JavaScript")

    def efeito_na_tabela(self, perfil):
        return self.page.locator("#leds tr").nth(perfil).locator("td").nth(2)

    def test_pagina_carrega_os_5_perfis_e_o_guardiao(self):
        expect(self.page.locator("#leds tr")).to_have_count(5)
        expect(self.page.locator("#guardLbl")).to_have_text("ligado")
        expect(self.page.locator("#guardBtn")).to_have_text("Desligar guardião")
        expect(self.page.locator("#guardInfo")).to_contain_text("conferências")

    def test_escolher_clinicorp_grava_e_destaca_o_perfil(self):
        self.page.click("#pClin")
        expect(self.page.locator("#loading")).to_have_class("on")
        expect(self.page.locator("#pClin")).to_have_class("preset p-clin on", timeout=APLICAR_MS)
        expect(self.page.locator("#toast")).to_have_text("🟠 Clinicorp ativo", timeout=APLICAR_MS)
        expect(self.page.locator("#leds tr").nth(0)).to_contain_text("#ff4500")
        self.assertEqual(bytes(self.mouse.mem[0x449:0x44C]), bytes([0xFF, 0x45, 0x00]))

    def test_bug_do_botao_de_led_corrigido_pelo_guardiao(self):
        """Reproduz o bug de 21/12: o firmware troca o efeito para onda; "Conferir agora" corrige."""
        self.page.click("#pClin")
        expect(self.page.locator("#pClin")).to_have_class("preset p-clin on", timeout=APLICAR_MS)
        self.mouse.mem[0x44C:0x44F] = ONDA  # o botão de LED do mouse
        self.page.reload()
        expect(self.efeito_na_tabela(0)).to_have_text("onda")
        self.page.click("#guardCheckBtn")
        expect(self.page.locator("#toast")).to_have_text("🛡️ 1 perfil(is) corrigido(s)")
        expect(self.efeito_na_tabela(0)).to_have_text("fixo")
        expect(self.page.locator("#log")).to_contain_text("o firmware trocou para ff 45 00 02 08 00 03")
        expect(self.page.locator("#log .l-GUARDA")).to_have_count(1)
        expect(self.page.locator("#guardInfo")).to_contain_text("1 correções")

    def test_conferir_sem_mudanca_avisa_que_esta_tudo_certo(self):
        self.page.click("#guardCheckBtn")
        expect(self.page.locator("#toast")).to_have_text("🛡️ Tudo certo: nada mudou no mouse")

    def test_desligar_o_guardiao_deixa_o_efeito_do_mouse(self):
        self.page.click("#pClin")
        expect(self.page.locator("#pClin")).to_have_class("preset p-clin on", timeout=APLICAR_MS)
        self.page.click("#guardBtn")
        expect(self.page.locator("#guardLbl")).to_have_text("desligado")
        expect(self.page.locator("#guardBtn")).to_have_text("Ligar guardião")
        self.mouse.mem[0x44C:0x44F] = ONDA
        self.page.click("#guardCheckBtn")
        expect(self.page.locator("#toast")).to_have_text("🛡️ Tudo certo: nada mudou no mouse")
        expect(self.efeito_na_tabela(0)).to_have_text("onda")
        self.page.click("#guardBtn")
        expect(self.page.locator("#guardLbl")).to_have_text("ligado")

    def test_desligar_e_religar_as_luzes(self):
        self.page.click("#offBtn")
        expect(self.page.locator("#offBtn")).to_have_text("💡 Religar as luzes", timeout=APLICAR_MS)
        expect(self.efeito_na_tabela(3)).to_have_text("desligado")
        self.page.click("#offBtn")
        expect(self.page.locator("#offBtn")).to_have_text("⚫ Desligar todas as luzes", timeout=APLICAR_MS)

    def test_log_nao_executa_html(self):
        self.page.evaluate("""() => fetch('/api/note', {method: 'POST',
            headers: {'Content-Type': 'application/json', 'X-M711-Lab': '1'},
            body: JSON.stringify({text: '<img src=x onerror="window.pwned=1">'})})""")
        expect(self.page.locator("#log")).to_contain_text("<img src=x", timeout=5000)
        self.assertEqual(self.page.locator("#log img").count(), 0)
        self.assertIsNone(self.page.evaluate("window.pwned"))

    def test_erro_do_mouse_aparece_na_interface(self):
        self.mouse.fail_with = OSError("desconectado")
        self.page.click("#guardCheckBtn")
        expect(self.page.locator("#status")).to_have_text("sem conexão")
        expect(self.page.locator("#toast")).to_contain_text("falha ao falar com o mouse")
        self.mouse.fail_with = None
        # api() mostra o aviso e depois lança o erro para interromper a ação: esse é o único erro esperado
        self.assertEqual(self.erros_js, ["falha ao falar com o mouse; veja o log"])
        self.erros_js.clear()


if __name__ == "__main__":
    unittest.main()
