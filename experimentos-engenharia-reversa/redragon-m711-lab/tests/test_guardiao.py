"""Testes do guardião de cores: o firmware troca o efeito do perfil ativo e o app corrige.

Reproduz o bug de 21/12/2026 no mouse simulado: depois de gravar "fixo" pelo app, o botão de LED
do mouse muda o registro do perfil ativo para o efeito onda (02 08 00), mantendo a cor.
"""
import os
import tempfile
import threading
import unittest

from apoio import FakeMouse, load_module

ONDA = bytes([0x02, 0x08, 0x00])


class BaseGuardiao(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.mouse = FakeMouse()
        cls.srv = load_module("server", cls.tmp.name, cls.mouse)

    @classmethod
    def tearDownClass(cls):
        cls.srv.guard_stop()
        cls.srv.anim_cancel()
        cls.tmp.cleanup()

    def setUp(self):
        s = self.srv
        self.mouse.reset()
        s.guard_stop()
        s.state.update(dev=None, backup_done=True, log=[])
        s.anim.update(thread=None, stop=threading.Event(), interval=2.0, writes=0, color=None, name=None)
        s.guard.update(thread=None, stop=threading.Event(), checks=0, fixes=0, last=None, error=None)
        if os.path.exists(s.STATE_FILE):
            os.remove(s.STATE_FILE)

    def firmware_troca_para_onda(self, perfil):
        """O que o botão de LED do mouse faz: só os bytes de efeito do registro mudam."""
        base = 0x448 + 8 * perfil
        self.mouse.mem[base + 4:base + 7] = ONDA

    def registro(self, perfil):
        base = 0x448 + 8 * perfil
        return bytes(self.mouse.mem[base:base + 8])

    def logs(self, tipo):
        return [linha for linha in self.srv.state["log"] if f"[{tipo}]" in linha]


class LembrarTest(BaseGuardiao):
    def test_set_led_guarda_a_configuracao_desejada(self):
        self.srv.set_led(0, color=(0xFF, 0x45, 0x00), effect="fixo", brightness=3)
        self.assertEqual(self.srv.load_state()["desired"]["0"], [0xFF, 0x45, 0x00, 0x01, 0x02, 0x02, 0x03])

    def test_animacao_guarda_e_esquece_o_que_retomar(self):
        self.srv.anim_start(60, "avai")
        self.assertEqual(self.srv.load_state()["anim"], {"name": "avai", "interval": 60.0})
        self.srv.anim_cancel()
        self.assertNotIn("anim", self.srv.load_state())

    def test_cancelar_sem_animacao_nao_mexe_no_estado(self):
        self.srv.anim_cancel()
        self.assertFalse(os.path.exists(self.srv.STATE_FILE))

    def test_valid_record(self):
        ok = [1, 2, 3, 4, 5, 6, 7]
        self.assertTrue(self.srv.valid_record("4", ok))
        for chave, reg in [("5", ok), ("x", ok), (4, ok), ("0", ok[:6]), ("0", "abc"), ("0", [1, 2, 3, 4, 5, 6, 256]),
                           ("0", [1, 2, 3, 4, 5, 6, True]), ("0", [1, 2, 3, 4, 5, 6, -1])]:
            with self.subTest(chave=chave, reg=reg):
                self.assertFalse(self.srv.valid_record(chave, reg))


class ConferenciaTest(BaseGuardiao):
    def test_corrige_o_efeito_trocado_pelo_firmware(self):
        self.srv.set_led(0, color=(0xFF, 0x45, 0x00), effect="fixo", brightness=3)
        self.firmware_troca_para_onda(0)
        self.assertEqual(self.registro(0)[4:7], ONDA)
        self.mouse.sent.clear()
        self.assertEqual(self.srv.guard_check(), 1)
        self.assertEqual(self.registro(0), bytes([0x80, 0xFF, 0x45, 0x00, 0x01, 0x02, 0x02, 0x03]))
        self.assertEqual(len(self.mouse.writes()), 1)
        self.assertIn("o firmware trocou para ff 45 00 02 08 00 03", self.logs("GUARDA")[0])
        self.assertEqual((self.srv.guard["checks"], self.srv.guard["fixes"]), (1, 1))
        self.assertIsNotNone(self.srv.guard["last"])

    def test_sem_mudanca_so_le(self):
        self.srv.set_led(0, color=(0xFF, 0x45, 0x00), effect="fixo")
        self.mouse.sent.clear()
        self.assertEqual(self.srv.guard_check(), 0)
        self.assertEqual(self.mouse.writes(), [])
        self.assertEqual(self.srv.guard["checks"], 1)

    def test_sem_configuracao_desejada_nao_le_nada(self):
        self.assertEqual(self.srv.guard_check(), 0)
        self.assertEqual(self.mouse.sent, [])
        self.assertEqual(self.srv.guard["checks"], 0)

    def test_desligado_nao_corrige(self):
        self.srv.set_led(0, effect="fixo")
        st = self.srv.load_state()
        st["guard"] = False
        self.srv.save_state(st)
        self.firmware_troca_para_onda(0)
        self.assertEqual(self.srv.guard_check(), 0)
        self.assertEqual(self.registro(0)[4:7], ONDA)

    def test_pula_o_perfil_da_animacao(self):
        self.srv.set_led(2, effect="fixo")
        self.srv.set_led(0, effect="fixo")
        self.srv.anim["name"] = "avai"
        self.srv.anim["thread"] = threading.Thread(target=lambda: None)
        self.srv.anim["thread"].is_alive = lambda: True
        self.firmware_troca_para_onda(2)
        self.firmware_troca_para_onda(0)
        self.assertEqual(self.srv.guard_check(), 1)  # só o perfil 0; o 2 é da animação
        self.assertEqual(self.registro(2)[4:7], ONDA)

    def test_registro_invalido_em_estado_json_e_ignorado(self):
        self.srv.save_state({"desired": {"0": [1, 2, 3], "9": [0] * 7, "1": [0, 0, 255, 1, 2, 2, 3]}})
        self.firmware_troca_para_onda(1)
        self.assertEqual(self.srv.guard_check(), 1)
        self.assertEqual(len(self.logs("ERRO")), 2)

    def test_desligar_as_luzes_tambem_e_protegido(self):
        self.srv.set_led(3, effect="desligado")
        self.firmware_troca_para_onda(3)
        self.srv.guard_check()
        self.assertEqual(self.registro(3)[4:7], bytes([0x00, 0x02, 0x00]))  # continua apagado (00, vel, 00)


class ParadaUnica:
    """Evento que deixa o laço rodar n vezes e depois pede para parar."""

    def __init__(self, voltas):
        self.voltas = voltas

    def wait(self, t):
        self.voltas -= 1
        return self.voltas <= 0


class LacoTest(BaseGuardiao):
    def test_laco_confere_e_para(self):
        self.srv.set_led(0, effect="fixo")
        self.firmware_troca_para_onda(0)
        self.srv.guard_loop(ParadaUnica(2))
        self.assertEqual(self.srv.guard["checks"], 2)
        self.assertEqual(self.srv.guard["fixes"], 1)

    def test_mouse_fora_loga_uma_vez_e_avisa_quando_volta(self):
        self.srv.set_led(0, effect="fixo")
        self.mouse.fail_with = OSError("desconectado")
        self.srv.guard_loop(ParadaUnica(3))
        self.assertEqual(len(self.logs("ERRO")), 1)
        self.assertIn("desconectado", self.srv.guard["error"])
        self.mouse.fail_with = None
        self.srv.guard_loop(ParadaUnica(1))
        self.assertIsNone(self.srv.guard["error"])
        self.assertIn("mouse respondendo de novo", self.srv.state["log"][-1])

    def test_start_e_stop(self):
        self.srv.guard_start()
        t = self.srv.guard["thread"]
        self.assertTrue(t.daemon)
        self.srv.guard_stop()
        t.join(2)
        self.assertFalse(t.is_alive())
        self.assertIsNone(self.srv.guard["thread"])

    def test_status(self):
        st = self.srv.guard_status()
        self.assertEqual((st["enabled"], st["interval"], st["fixes"]), (True, 30.0, 0))


class InicioTest(BaseGuardiao):
    def tearDown(self):
        self.srv.guard_stop()
        self.srv.anim_cancel()

    def test_primeiro_inicio_usa_os_perfis_aprovados(self):
        self.srv.startup()
        desired = self.srv.load_state()["desired"]
        self.assertEqual(desired["0"], [0xFF, 0x45, 0x00, 0x01, 0x02, 0x02, 0x03])
        self.assertEqual(desired["4"][-1], 1)  # luz negra com brilho 1
        self.assertIsNotNone(self.srv.guard["thread"])

    def test_reboot_retoma_a_animacao_e_mantem_a_configuracao(self):
        self.srv.save_state({"desired": {"0": [1, 2, 3, 1, 2, 2, 3]}, "anim": {"name": "brasil", "interval": 5}})
        self.srv.startup()
        self.assertTrue(self.srv.anim_status()["running"])
        self.assertEqual(self.srv.anim_status()["name"], "brasil")
        self.assertEqual(self.srv.load_state()["desired"], {"0": [1, 2, 3, 1, 2, 2, 3]})

    def test_animacao_salva_invalida_nao_impede_o_inicio(self):
        self.srv.save_state({"desired": {}, "anim": {"name": "avai", "interval": 999}})
        self.srv.startup()
        self.assertFalse(self.srv.anim_status()["running"])
        self.assertTrue(any("retomar a animação" in linha for linha in self.logs("ERRO")))
        self.assertIsNotNone(self.srv.guard["thread"])

    def test_animacao_desconhecida_e_ignorada(self):
        self.srv.save_state({"desired": {}, "anim": {"name": "firmware"}})
        self.srv.startup()
        self.assertFalse(self.srv.anim_status()["running"])

    def test_restauracao_vira_a_nova_configuracao(self):
        self.firmware_troca_para_onda(1)
        self.srv.desired_from_memory()
        self.assertEqual(self.srv.load_state()["desired"]["1"][3:6], [0x02, 0x08, 0x00])


if __name__ == "__main__":
    unittest.main()
