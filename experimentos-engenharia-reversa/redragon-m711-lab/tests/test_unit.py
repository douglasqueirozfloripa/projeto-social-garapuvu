"""Testes unitários: cada função do servidor e do probe, isolada, com o mouse simulado."""
import io
import os
import tempfile
import threading
import unittest
from contextlib import redirect_stdout

from apoio import LED_DEFAULT, MEM_SIZE, FakeMouse, fake_hid, load_module


class BaseUnit(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.mouse = FakeMouse()
        cls.srv = load_module("server", cls.tmp.name, cls.mouse)

    @classmethod
    def tearDownClass(cls):
        cls.srv.anim_cancel()
        cls.tmp.cleanup()

    def setUp(self):
        s = self.srv
        self.mouse.reset()
        s.state.update(dev=None, backup_done=True, log=[])
        s.anim.update(thread=None, stop=threading.Event(), interval=2.0, writes=0, color=None, name=None)
        if os.path.exists(s.STATE_FILE):
            os.remove(s.STATE_FILE)


class ValidacaoTest(BaseUnit):
    def test_as_int_aceita_numero_texto_e_float(self):
        self.assertEqual(self.srv.as_int(3, 0, 4, "x"), 3)
        self.assertEqual(self.srv.as_int("2", 0, 4, "x"), 2)
        self.assertEqual(self.srv.as_int(1.9, 0, 4, "x"), 1)

    def test_as_int_recusa(self):
        for valor in (True, None, [1], {"a": 1}, "abc", 5, -1):
            with self.subTest(valor=valor), self.assertRaises(self.srv.BadRequest):
                self.srv.as_int(valor, 0, 4, "x")

    def test_as_color(self):
        self.assertEqual(self.srv.as_color("#FF4500"), (0xFF, 0x45, 0x00))
        self.assertEqual(self.srv.as_color("00ff10"), (0x00, 0xFF, 0x10))
        for valor in ("#FFF", "laranja", None, 123, "#GG0000"):
            with self.subTest(valor=valor), self.assertRaises(self.srv.BadRequest):
                self.srv.as_color(valor)


class LogEEstadoTest(BaseUnit):
    def test_log_remove_controles_e_grava_arquivo(self):
        self.srv.log("NOTA", "linha1\nlinha2\x1b[31m")
        ultima = self.srv.state["log"][-1]
        self.assertIn("[NOTA] linha1 linha2 [31m", ultima)
        with open(self.srv.LOG_FILE) as f:
            self.assertTrue(f.read().endswith(ultima + "\n"))

    def test_log_guarda_so_as_ultimas_400(self):
        for i in range(410):
            self.srv.log("info", i)
        self.assertEqual(len(self.srv.state["log"]), 400)
        self.assertTrue(self.srv.state["log"][-1].endswith("409"))

    def test_estado_vazio_salvar_e_carregar(self):
        self.assertEqual(self.srv.load_state(), {})
        self.srv.save_state({"a": 1})
        self.assertEqual(self.srv.load_state(), {"a": 1})

    def test_lights_on_sem_nada_guardado_nao_grava(self):
        self.srv.lights_on()
        self.assertEqual(self.mouse.writes(), [])

    def test_lights_on_restaura_efeitos_e_troca_invalidos_por_fixo(self):
        self.srv.save_state({"saved_effects": {"0": "respirar", "1": "desligado", "2": "inventado"}, "outro": 1})
        self.srv.lights_on()
        efeitos = [led["effect"] for led in self.srv.leds()[:3]]
        self.assertEqual(efeitos, ["respirar", "fixo", "fixo"])
        st = self.srv.load_state()
        self.assertNotIn("saved_effects", st)
        self.assertEqual(st["outro"], 1)
        self.assertEqual(st["desired"]["0"][3:6], [0x01, 0x02, 0x04])  # o guardião passa a manter "respirar"


class HidTest(BaseUnit):
    def test_dev_abre_a_interface_de_fabricante_e_reaproveita(self):
        d = self.srv.dev()
        self.assertIs(d, self.mouse)
        self.assertEqual(self.mouse.opened, b"fake")
        self.assertIs(self.srv.dev(), d)

    def test_dev_sem_mouse(self):
        original = self.srv.hid
        self.srv.hid = fake_hid(self.mouse, found=False)
        try:
            with self.assertRaises(RuntimeError):
                self.srv.dev()
        finally:
            self.srv.hid = original

    def test_xfer_bloqueia_comando_fora_da_lista(self):
        with self.assertRaises(ValueError):
            self.srv.xfer([2, 0xAA, 0], 2)
        self.assertEqual(self.mouse.sent, [])

    def test_xfer_completa_o_pacote_e_registra(self):
        r = self.srv.xfer([3, 0xF2, 0x48, 0x04, 8], 3)
        self.assertEqual(len(self.mouse.sent[-1]), 64)
        self.assertEqual(r[8:16], LED_DEFAULT)
        tipos = [linha.split("[")[1][:2] for linha in self.srv.state["log"][-2:]]
        self.assertEqual(tipos, ["tx", "rx"])

    def test_xfer_pacote_curto_sem_resposta_e_quieto(self):
        self.assertIsNone(self.srv.xfer([2, 0xF5, 0], 2, want_reply=False, quiet=True))
        self.assertEqual(len(self.mouse.sent[-1]), 16)
        self.assertNotIn("[tx]", "".join(self.srv.state["log"]))

    def test_xfer_pacote_curto_registra_sem_reticencias(self):
        self.srv.xfer([2, 0xF2, 0, 0, 4], 2)
        self.assertFalse(self.srv.state["log"][-1].endswith("…"))

    def test_xfer_reconecta_apos_erro_de_usb(self):
        self.srv.dev()
        self.mouse.fail_with = OSError("desconectado")
        with self.assertRaises(OSError):
            self.srv.xfer([3, 0xF2, 0, 0, 1], 3)
        self.assertIsNone(self.srv.state["dev"])

    def test_read_mem_em_pedacos_de_48(self):
        self.mouse.mem[0:100] = bytes(range(100))
        self.assertEqual(self.srv.read_mem(0, 100), bytes(range(100)))
        leituras = [p for p in self.mouse.sent if p[1] == 0xF2]
        self.assertEqual([p[4] for p in leituras], [48, 48, 4])


class MemoriaTest(BaseUnit):
    def test_backup_salva_8kb(self):
        nome = self.srv.backup("manual")
        with open(os.path.join(self.srv.BACKUP_DIR, nome), "rb") as f:
            self.assertEqual(len(f.read()), MEM_SIZE)
        self.assertIn(nome, self.srv.list_backups())

    def test_primeira_gravacao_faz_backup(self):
        self.srv.state["backup_done"] = False
        antes = len(self.srv.list_backups())
        self.assertTrue(self.srv.write_mem(0x2C, [1]))
        self.assertTrue(self.srv.state["backup_done"])
        self.assertGreaterEqual(len(self.srv.list_backups()), antes)

    def test_write_mem_sequencia_de_comandos(self):
        self.srv.write_mem(0x100, list(range(60)), refresh=((2, 4), (2, 8)), quiet=True)
        cmds = [p[1] for p in self.mouse.sent if p[1] != 0xF2]
        self.assertEqual(cmds, [0xF5, 0xF3, 0xF3, 0xF1, 0xF1, 0xF5])
        self.assertEqual(bytes(self.mouse.mem[0x100:0x13C]), bytes(range(60)))

    def test_write_mem_sem_refresh_e_sem_verificar(self):
        self.assertTrue(self.srv.write_mem(0x10, [9], refresh=None, verify=False))
        self.assertFalse(any(p[1] in (0xF1, 0xF2) for p in self.mouse.sent))

    def test_write_mem_detecta_releitura_diferente(self):
        self.mouse.ignore_writes = True
        self.assertFalse(self.srv.write_mem(0x10, [9], quiet=True))
        self.assertIn("DIFERENTE", self.srv.state["log"][-1])

    def test_write_mem_fora_dos_limites(self):
        for addr, dados in ((-1, [0]), (MEM_SIZE - 1, [0, 0])):
            with self.subTest(addr=addr), self.assertRaises(ValueError):
                self.srv.write_mem(addr, dados)
        self.assertEqual(self.mouse.sent, [])

    def test_list_backups_ignora_nomes_estranhos(self):
        os.makedirs(self.srv.BACKUP_DIR, exist_ok=True)
        for nome in ("20261218-134348-auto.bin", "notas.txt", "../x.bin", "20261218-1343-x.bin"):
            if "/" not in nome:
                open(os.path.join(self.srv.BACKUP_DIR, nome), "wb").close()
        lista = self.srv.list_backups()
        self.assertIn("20261218-134348-auto.bin", lista)
        self.assertNotIn("notas.txt", lista)
        self.assertNotIn("20261218-1343-x.bin", lista)

    def test_load_backup(self):
        nome = self.srv.backup("manual")
        self.assertEqual(len(self.srv.load_backup(nome)), MEM_SIZE)
        for ruim in (None, 1, "../../etc/passwd", "nao-existe.bin"):
            with self.subTest(ruim=ruim), self.assertRaises(self.srv.BadRequest):
                self.srv.load_backup(ruim)

    def test_load_backup_tamanho_errado(self):
        nome = "20261218-000000-curto.bin"
        with open(os.path.join(self.srv.BACKUP_DIR, nome), "wb") as f:
            f.write(b"\0" * 10)
        with self.assertRaises(self.srv.BadRequest):
            self.srv.load_backup(nome)


class LedTest(BaseUnit):
    def test_effect_name(self):
        self.assertEqual(self.srv.effect_name(0x01, 0x02), "fixo")
        self.assertEqual(self.srv.effect_name(0x09, 0x09), "? (09,09)")

    def test_leds_decodifica_os_5_perfis(self):
        leds = self.srv.leds()
        self.assertEqual(len(leds), 5)
        self.assertEqual(leds[0], {"profile": 0, "bytes": LED_DEFAULT.hex(" "), "r": 0xFF, "g": 0, "b": 0,
                                   "effect": "fixo", "speed": 2, "brightness": 3})

    def test_set_led_grava_so_o_que_mudou(self):
        self.assertTrue(self.srv.set_led(2, color=(1, 2, 3), effect="respirar", speed=5, brightness=1))
        self.assertEqual(bytes(self.mouse.mem[0x458:0x460]), bytes([0x80, 1, 2, 3, 0x01, 5, 0x04, 1]))

    def test_set_led_sem_mudancas_e_quieto(self):
        self.srv.dev()
        self.srv.state["log"].clear()
        self.srv.set_led(1, quiet=True, verify=False)
        self.assertEqual(bytes(self.mouse.mem[0x450:0x458]), LED_DEFAULT)
        self.assertEqual(self.srv.state["log"], [])

    def test_set_led_recusa(self):
        casos = [dict(profile=5), dict(profile=-1), dict(profile=0, effect="x"), dict(profile=0, effect=1),
                 dict(profile=0, speed=9), dict(profile=0, brightness=4)]
        for kw in casos:
            with self.subTest(kw=kw), self.assertRaises(self.srv.BadRequest):
                self.srv.set_led(kw.pop("profile"), **kw)
        self.assertEqual(self.mouse.writes(), [])

    def test_perfil_ativo(self):
        self.assertEqual(self.srv.active(), 0)
        self.assertTrue(self.srv.set_active(3))
        self.assertEqual(self.srv.active(), 3)
        refresh = [p[3] for p in self.mouse.sent if p[1] == 0xF1]
        self.assertEqual(refresh, [0x01, 0x08, 0x04, 0x02, 0x08])
        with self.assertRaises(self.srv.BadRequest):
            self.srv.set_active(5)


class SinalizaParada:
    """Evento cujo is_set() responde uma sequência pré-definida."""

    def __init__(self, respostas):
        self.respostas = list(respostas)

    def is_set(self):
        return self.respostas.pop(0) if self.respostas else True

    def wait(self, t):
        return None


class AnimacaoTest(BaseUnit):
    CORES = [("azul", (0, 0, 255)), ("branco", (255, 255, 255))]

    def test_loop_alterna_as_cores(self):
        stop = SinalizaParada([False, False, False, False, True])
        self.srv.anim_loop(stop, "avai", 2, self.CORES)
        self.assertEqual(self.srv.anim["writes"], 2)
        self.assertEqual(self.srv.anim["color"], "branco")
        self.assertEqual(bytes(self.mouse.mem[0x459:0x460]), bytes([255, 255, 255, 1, 2, 2, 3]))
        self.assertIn("animação avai parada", self.srv.state["log"][-1])

    def test_loop_nao_grava_se_parado_enquanto_esperava_o_lock(self):
        self.srv.anim_loop(SinalizaParada([False, True]), "brasil", 1, self.CORES)
        self.assertEqual(self.mouse.writes(), [])

    def test_loop_para_em_erro(self):
        self.mouse.fail_with = OSError("desconectado")
        self.srv.anim_loop(SinalizaParada([False, False]), "brasil", 1, self.CORES)
        self.assertTrue(any("[ERRO] animação" in linha for linha in self.srv.state["log"]))

    def test_start_status_e_cancel(self):
        self.srv.anim_start(60, "avai")
        st = self.srv.anim_status()
        self.assertTrue(st["running"])
        self.assertEqual((st["name"], st["interval"]), ("avai", 60.0))
        self.srv.anim_cancel()
        self.assertFalse(self.srv.anim_status()["running"])

    def test_start_recusa_intervalo(self):
        with self.assertRaises(self.srv.BadRequest):
            self.srv.anim_start(0.2)


class DpiTest(BaseUnit):
    def test_dpi_le_os_5_niveis(self):
        d = self.srv.dpi(1)
        self.assertEqual(d["current"], 4)
        self.assertEqual([s["x"] for s in d["stages"]], [20, 40, 80, 160, 320])

    def test_dpi_perfil_invalido(self):
        with self.assertRaises(self.srv.BadRequest):
            self.srv.dpi(5)


class MainTest(BaseUnit):
    def tearDown(self):
        self.srv.guard_stop()
        self.srv.anim_cancel()

    def test_main_sobe_o_servidor_em_localhost(self):
        chamado = {}

        class ServidorFalso:
            def __init__(self, endereco, handler):
                chamado.update(endereco=endereco, handler=handler)

            def serve_forever(self):
                chamado["serve"] = True

        self.srv.main(ServidorFalso)
        self.assertEqual(chamado, {"endereco": ("127.0.0.1", 8711), "handler": self.srv.H, "serve": True})
        self.assertIsNotNone(self.srv.guard["thread"])  # o guardião sobe junto com o servidor


class ProbeTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.mouse = FakeMouse()
        self.probe = load_module("probe", self.tmp.name, self.mouse)

    def tearDown(self):
        self.tmp.cleanup()

    def test_probe_so_le(self):
        saida = io.StringIO()
        with redirect_stdout(saida):
            self.probe.main(fake_hid(self.mouse))
        linhas = saida.getvalue().splitlines()
        self.assertEqual(len(linhas), 4)
        self.assertTrue(linhas[2].startswith("0x449 02 f2 49 04 07"))
        self.assertIn("ff 00 00 01 02 02 03", linhas[2])
        self.assertTrue(all(p[1] == 0xF2 for p in self.mouse.sent))

    def test_probe_sem_mouse(self):
        with self.assertRaises(SystemExit):
            self.probe.open_mouse(fake_hid(self.mouse, found=False))

    def test_read_monta_o_pacote(self):
        self.probe.read(self.mouse, 0x0449, 7)
        self.assertEqual(self.mouse.sent[-1][:5], bytes([2, 0xF2, 0x49, 0x04, 7]))


if __name__ == "__main__":
    unittest.main()

