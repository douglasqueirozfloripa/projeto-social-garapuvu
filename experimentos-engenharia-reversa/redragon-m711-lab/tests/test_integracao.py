"""Testes de integração: servidor HTTP real + mouse simulado, rota por rota.

Exercitam o caminho completo navegador → HTTP → validação → protocolo HID → memória do mouse.
"""
import http.client
import json
import os
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer

from apoio import MEM_SIZE, FakeMouse, load_module


class ServidorBase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.mouse = FakeMouse()
        cls.srv = load_module("server", cls.tmp.name, cls.mouse)
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), cls.srv.H)
        cls.port = cls.httpd.server_address[1]
        cls.host = f"127.0.0.1:{cls.srv.PORT}"
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.srv.anim_cancel()
        cls.httpd.shutdown()
        cls.httpd.server_close()
        cls.tmp.cleanup()

    def setUp(self):
        self.mouse.reset()
        self.srv.anim_cancel()
        self.srv.state.update(dev=None, backup_done=True)
        if os.path.exists(self.srv.STATE_FILE):
            os.remove(self.srv.STATE_FILE)

    def call(self, method, path, body=None, headers=None, raw=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        h = {"Host": self.host}
        if method == "POST":
            h.update({"Content-Type": "application/json", "X-M711-Lab": "1"})
        h.update(headers or {})
        data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
        conn.request(method, path, body=data, headers=h)
        r = conn.getresponse()
        payload = r.read()
        conn.close()
        try:
            return r.status, json.loads(payload)
        except ValueError:
            return r.status, payload

    def post(self, path, body=None, status=200):
        code, j = self.call("POST", path, {} if body is None else body)
        self.assertEqual(code, status, j)
        return j

    def led(self, perfil):
        base = 0x448 + 8 * perfil
        return bytes(self.mouse.mem[base:base + 8])


class GetTest(ServidorBase):
    def test_pagina_inicial(self):
        code, body = self.call("GET", "/")
        self.assertEqual(code, 200)
        self.assertIn(b"X-M711-Lab", body)

    def test_log_backups_e_404(self):
        self.assertEqual(self.call("GET", "/api/log")[0], 200)
        self.assertIn("files", self.call("GET", "/api/backups")[1])
        self.assertEqual(self.call("GET", "/nada")[0], 404)

    def test_get_e_post_com_host_estranho(self):
        self.assertEqual(self.call("GET", "/api/log", headers={"Host": "evil.test"})[0], 403)
        self.assertEqual(self.call("POST", "/api/state", {}, headers={"Host": "evil.test:8711"})[0], 403)


class PerfisTest(ServidorBase):
    def test_estado(self):
        j = self.post("/api/state")
        self.assertEqual((len(j["leds"]), j["active"], j["lights_off"]), (5, 0, False))

    def test_presets_fixos(self):
        casos = {
            "/api/clinicorp": (0, bytes([0x80, 0xFF, 0x45, 0x00, 0x01, 0x02, 0x02, 0x03])),
            "/api/pink": (3, bytes([0x80, 0xFF, 0x00, 0x80, 0x01, 0x02, 0x02, 0x03])),
            "/api/luznegra": (4, bytes([0x80, 0x18, 0x00, 0xFF, 0x01, 0x02, 0x02, 0x01])),
        }
        for rota, (perfil, esperado) in casos.items():
            with self.subTest(rota=rota):
                j = self.post(rota)
                self.assertEqual(j["active"], perfil)
                self.assertEqual(self.led(perfil), esperado)

    def test_presets_animados(self):
        for rota, perfil, nome in (("/api/brasil", 1, "brasil"), ("/api/avai", 2, "avai")):
            with self.subTest(rota=rota):
                j = self.post(rota, {"interval": 60})
                self.assertEqual(j["active"], perfil)
                self.assertTrue(j["anim"]["running"])
                self.assertEqual(j["anim"]["name"], nome)
        j = self.post("/api/anim_stop")
        self.assertFalse(j["anim"]["running"])

    def test_animacao_com_intervalo_invalido_nao_grava(self):
        self.post("/api/brasil", {"interval": 0.5}, status=400)
        self.assertEqual(self.mouse.writes(), [])

    def test_desligar_e_religar(self):
        self.post("/api/set_led", {"profile": 1, "color": "#00ff10", "effect": "respirar"})
        j = self.post("/api/lights_off")
        self.assertTrue(j["lights_off"])
        self.assertTrue(all(led["effect"] == "desligado" for led in j["leds"]))
        j = self.post("/api/lights_off")  # segunda vez não sobrescreve os efeitos guardados
        j = self.post("/api/lights_on")
        self.assertFalse(j["lights_off"])
        self.assertEqual(j["leds"][1]["effect"], "respirar")

    def test_escolher_preset_religa_as_luzes(self):
        self.post("/api/lights_off")
        j = self.post("/api/pink")
        self.assertFalse(j["lights_off"])
        self.assertEqual(j["leds"][0]["effect"], "fixo")

    def test_ajuste_fino_e_perfil_ativo(self):
        j = self.post("/api/set_led", {"profile": 2, "color": "#123456", "effect": "onda", "speed": 8, "brightness": 2})
        self.assertEqual(j["leds"][2]["effect"], "onda")
        self.assertEqual(self.led(2)[1:4], bytes([0x12, 0x34, 0x56]))
        self.assertEqual(self.post("/api/set_active", {"profile": 2})["active"], 2)


class DpiTest(ServidorBase):
    def test_ler_dpi(self):
        self.assertEqual(self.post("/api/dpi")["profile"], 0)
        self.assertEqual(self.post("/api/dpi", {"profile": 3})["profile"], 3)

    def test_gravar_nivel_em_todos_os_perfis(self):
        j = self.post("/api/set_dpi", {"stage": 4, "x": 291})
        self.assertEqual(j["stages"][4]["x"], 291)
        for base in (0x40, 0x100, 0x1B0, 0x260, 0x310):
            e = base + 4 + 6 * 4
            self.assertEqual(self.mouse.mem[e + 1] | self.mouse.mem[e + 2] << 8, 291)

    def test_nivel_atual(self):
        self.assertEqual(self.post("/api/set_dpi_stage", {"stage": 1})["current"], 1)

    def test_sincronizar(self):
        self.post("/api/set_dpi", {"stage": 0, "x": 33})
        self.mouse.mem[0x40 + 4 + 1] = 99  # perfil 0 diferente dos outros
        j = self.post("/api/sync_dpi", {"from": 0})
        self.assertEqual(j["stages"][0]["x"], 99)
        self.assertEqual(self.mouse.mem[0x310 + 4 + 1], 99)
        self.assertEqual(self.post("/api/sync_dpi")["profile"], 0)


class MemoriaTest(ServidorBase):
    def test_ler_memoria(self):
        j = self.post("/api/read", {"addr": "0x0448", "size": 8})
        self.assertEqual(j, {"addr": 0x448, "hex": "80 ff 00 00 01 02 02 03"})

    def test_backup_e_restauracao(self):
        nome = self.post("/api/backup")["file"]
        self.assertEqual(self.post("/api/restore", {"file": nome})["changed"], 0)
        self.post("/api/clinicorp")
        j = self.post("/api/restore", {"file": nome})
        self.assertEqual(j["changed"], 1)  # o Clinicorp só mudou o verde (0x00 → 0x45)
        self.assertEqual(self.led(0)[1:4], bytes([0xFF, 0x00, 0x00]))
        with open(os.path.join(self.srv.BACKUP_DIR, nome), "rb") as f:
            self.assertEqual(len(f.read()), MEM_SIZE)

    def test_nota(self):
        self.assertEqual(self.post("/api/note", {"text": "fixo ✅"}), {"ok": True})
        self.post("/api/note", {"text": "   "}, status=400)


class GuardiaoTest(ServidorBase):
    def test_conferencia_manual_corrige_o_efeito_trocado_pelo_firmware(self):
        self.post("/api/clinicorp")
        self.mouse.mem[0x44C:0x44F] = bytes([0x02, 0x08, 0x00])  # botão de LED do mouse
        j = self.post("/api/guard_check")
        self.assertEqual(j["fixed"], 1)
        self.assertEqual(j["leds"][0]["effect"], "fixo")
        self.assertEqual(j["guard"]["fixes"] >= 1, True)

    def test_desligar_e_religar_o_guardiao(self):
        self.post("/api/clinicorp")
        self.assertFalse(self.post("/api/guard", {"enabled": False})["guard"]["enabled"])
        self.mouse.mem[0x44C:0x44F] = bytes([0x02, 0x08, 0x00])
        self.assertEqual(self.post("/api/guard_check")["fixed"], 0)
        self.assertTrue(self.post("/api/guard", {"enabled": True})["guard"]["enabled"])
        self.assertEqual(self.post("/api/guard_check")["fixed"], 1)

    def test_estado_e_log_mostram_o_guardiao(self):
        self.assertIn("guard", self.post("/api/state"))
        code, j = self.call("GET", "/api/log")
        self.assertEqual(code, 200)
        self.assertEqual(set(j["guard"]), {"enabled", "interval", "checks", "fixes", "last", "error"})

    def test_restaurar_backup_vira_a_configuracao_protegida(self):
        self.post("/api/pink")
        nome = self.post("/api/backup")["file"]
        self.post("/api/clinicorp")
        self.post("/api/restore", {"file": nome})
        self.assertEqual(self.srv.load_state()["desired"]["3"][:3], [0xFF, 0x00, 0x80])


class ErrosTest(ServidorBase):
    def test_corpo_invalido(self):
        casos = [
            ({"Content-Length": "abc"}, b""),
            ({"Content-Type": "text/plain"}, b"{}"),
            ({}, b"[1, 2]"),
            ({}, b"\xff\xfe"),
        ]
        for headers, raw in casos:
            with self.subTest(headers=headers, raw=raw):
                self.assertEqual(self.call("POST", "/api/state", headers=headers, raw=raw)[0], 400)

    def test_corpo_vazio_vale_objeto_vazio(self):
        self.assertEqual(self.call("POST", "/api/state", raw=b"")[0], 200)

    def test_mouse_desconectado_vira_500(self):
        self.mouse.fail_with = OSError("USB")
        code, j = self.call("POST", "/api/state", {})
        self.assertEqual(code, 500)
        self.assertEqual(j["error"], "falha ao falar com o mouse; veja o log")


if __name__ == "__main__":
    unittest.main()
