"""Testes de segurança do servidor do laboratório, com um mouse simulado em memória.

Rodam sem o mouse e sem a biblioteca hidapi:
    python -m unittest discover -s tests -v
"""
import http.client
import json
import os
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer

from apoio import MEM_SIZE, FakeMouse, load_module


class SegurancaTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.mouse = FakeMouse()
        cls.srv = load_module("server", cls.tmp.name, cls.mouse)
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), cls.srv.H)
        cls.port = cls.httpd.server_address[1]
        cls.host = f"127.0.0.1:{cls.srv.PORT}"  # o que o navegador mandaria
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()
        cls.tmp.cleanup()

    def setUp(self):
        self.mouse.sent.clear()

    def request(self, method, path, body=None, headers=None, raw=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        h = {"Host": self.host}
        if method == "POST":
            h.update({"Content-Type": "application/json", "X-M711-Lab": "1"})
        h.update(headers or {})
        data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
        conn.request(method, path, body=data, headers=h)
        r = conn.getresponse()
        payload = r.read()
        conn.close()
        return r, payload

    def writes(self):
        return self.mouse.writes()

    # --- fronteira HTTP ---

    def test_recusa_host_de_dns_rebinding(self):
        r, _ = self.request("GET", "/", headers={"Host": "site-malicioso.com:8711"})
        self.assertEqual(r.status, 403)

    def test_recusa_post_de_outro_site(self):
        r, _ = self.request("POST", "/api/clinicorp", {}, headers={"Origin": "https://site-malicioso.com"})
        self.assertEqual(r.status, 403)
        self.assertEqual(self.writes(), [])

    def test_guardiao_tambem_exige_cabecalho_proprio(self):
        for path in ("/api/guard", "/api/guard_check"):
            with self.subTest(path=path):
                conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
                conn.request("POST", path, body=b'{"enabled": false}', headers={"Host": self.host, "Content-Type": "application/json"})
                self.assertEqual(conn.getresponse().status, 403)
                conn.close()
        self.assertEqual(self.writes(), [])

    def test_recusa_post_sem_cabecalho_proprio(self):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        conn.request("POST", "/api/clinicorp", body=b"{}", headers={"Host": self.host, "Content-Type": "application/json"})
        self.assertEqual(conn.getresponse().status, 403)
        conn.close()
        self.assertEqual(self.writes(), [])

    def test_recusa_corpo_grande(self):
        r, _ = self.request("POST", "/api/note", raw=b'{"text":"' + b"a" * 10000 + b'"}')
        self.assertEqual(r.status, 400)

    def test_recusa_json_invalido(self):
        r, _ = self.request("POST", "/api/state", raw=b"{nao e json")
        self.assertEqual(r.status, 400)

    def test_cabecalhos_de_seguranca(self):
        r, _ = self.request("GET", "/api/log")
        self.assertEqual(r.status, 200)
        self.assertIn("frame-ancestors 'none'", r.getheader("Content-Security-Policy"))
        self.assertEqual(r.getheader("X-Content-Type-Options"), "nosniff")
        self.assertEqual(r.getheader("X-Frame-Options"), "DENY")

    def test_erro_interno_nao_vaza_detalhes(self):
        original = self.srv.active
        self.srv.active = lambda: (_ for _ in ()).throw(OSError("/caminho/secreto"))
        try:
            r, body = self.request("POST", "/api/state", {})
        finally:
            self.srv.active = original
        self.assertEqual(r.status, 500)
        self.assertNotIn(b"/caminho/secreto", body)

    # --- validação de entrada: nada inválido chega ao mouse ---

    def test_recusa_entradas_invalidas_sem_gravar(self):
        casos = [
            ("/api/set_led", {"profile": 9, "color": "#ff0000", "effect": "fixo"}),
            ("/api/set_led", {"profile": 0, "color": "vermelho", "effect": "fixo"}),
            ("/api/set_led", {"profile": 0, "color": "#ff0000", "effect": "firmware"}),
            ("/api/set_led", {"profile": 0, "color": "#ff0000", "effect": ["fixo"]}),
            ("/api/set_led", {"profile": 0, "color": "#ff0000", "effect": "fixo", "brightness": 200}),
            ("/api/set_active", {"profile": -1}),
            ("/api/set_dpi", {"stage": 0, "x": 5000}),
            ("/api/set_dpi", {"stage": 7, "x": 100}),
            ("/api/brasil", {"interval": 0.1}),
            ("/api/read", {"addr": "1fff", "size": 64}),
            ("/api/read", {"addr": "../etc", "size": 1}),
            ("/api/restore", {"file": "../../etc/passwd"}),
            ("/api/rota-inexistente", {}),
            ("/api/guard", {"enabled": "sim"}),
            ("/api/guard", {"enabled": 1}),
            ("/api/guard", {}),
        ]
        for path, body in casos:
            with self.subTest(path=path, body=body):
                r, _ = self.request("POST", path, body)
                self.assertEqual(r.status, 400)
        self.assertEqual(self.writes(), [])

    def test_restore_recusa_backup_truncado(self):
        bad = os.path.join(self.srv.BACKUP_DIR, "20261218-134137-manual.bin")
        os.makedirs(self.srv.BACKUP_DIR, exist_ok=True)
        with open(bad, "wb") as f:
            f.write(b"\0" * 100)
        r, body = self.request("POST", "/api/restore", {"file": "20261218-134137-manual.bin"})
        self.assertEqual(r.status, 400)
        self.assertIn("tamanho", json.loads(body)["error"])

    def test_nota_nao_forja_linhas_no_log(self):
        self.request("POST", "/api/note", {"text": "ok\n12:00:00 [ok] gravado 0x0000"})
        self.assertFalse(any("\n" in line for line in self.srv.state["log"]))

    def test_gravacao_fora_da_memoria_e_bloqueada(self):
        with self.assertRaises(ValueError):
            self.srv.write_mem(MEM_SIZE - 2, [0, 0, 0, 0])

    def test_comando_fora_da_lista_e_bloqueado(self):
        with self.assertRaises(ValueError):
            self.srv.xfer([2, 0xAA, 0], 2)

    # --- caminho feliz ---

    def test_ajuste_valido_grava_e_faz_backup(self):
        r, _ = self.request("POST", "/api/set_led",
                            {"profile": 1, "color": "#FF4500", "effect": "fixo", "speed": 2, "brightness": 3})
        self.assertEqual(r.status, 200)
        self.assertEqual(bytes(self.mouse.mem[0x451:0x458]), bytes([0xFF, 0x45, 0x00, 0x01, 0x02, 0x02, 0x03]))
        self.assertTrue(self.srv.list_backups())
        self.assertTrue(all(len(p) for p in self.writes()))


if __name__ == "__main__":
    unittest.main()
