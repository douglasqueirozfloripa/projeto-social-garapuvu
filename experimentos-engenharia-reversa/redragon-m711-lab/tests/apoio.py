"""Apoio dos testes: mouse simulado e carregamento do servidor sem hardware."""
import importlib
import os
import sys
import tempfile
import threading
import types
import unittest
from http.server import ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.dirname(HERE)
MEM_SIZE = 0x2000
LED_DEFAULT = bytes([0x80, 0xFF, 0x00, 0x00, 0x01, 0x02, 0x02, 0x03])


class FakeMouse:
    """Imita o protocolo F1/F2/F3/F5 do M711 sobre 8 KB de memória."""

    def __init__(self):
        self.sent = []
        self.ignore_writes = False  # simula gravação que não "pega"
        self.fail_with = None  # exceção a levantar no próximo envio
        self.reset()

    def reset(self):
        self.mem = bytearray(MEM_SIZE)
        self.mem[0x448:0x470] = LED_DEFAULT * 5
        for base in (0x40, 0x100, 0x1B0, 0x260, 0x310):
            self.mem[base + 2] = 4  # nível atual 5
            for i, x in enumerate((20, 40, 80, 160, 320)):
                e = base + 4 + 6 * i
                self.mem[e:e + 6] = bytes([1, x & 0xFF, x >> 8, x & 0xFF, x >> 8, 0])
        self.sent.clear()
        self.ignore_writes = False
        self.fail_with = None
        self._reply = bytes(64)

    def open_path(self, path):
        self.opened = path

    def send_feature_report(self, pkt):
        if self.fail_with is not None:
            raise self.fail_with
        pkt = bytes(pkt)
        self.sent.append(pkt)
        if pkt[1] == 0xF2:
            addr, n = pkt[2] | pkt[3] << 8, pkt[4]
            self._reply = (pkt[:8] + bytes(self.mem[addr:addr + n])).ljust(len(pkt), b"\0")
        elif pkt[1] == 0xF3 and not self.ignore_writes:
            addr, n = pkt[2] | pkt[3] << 8, pkt[4]
            self.mem[addr:addr + n] = pkt[8:8 + n]

    def get_feature_report(self, rid, ln):
        return list(self._reply[:ln].ljust(ln, b"\0"))

    def writes(self):
        return [p for p in self.sent if p[1] == 0xF3]


def fake_hid(mouse, found=True):
    mod = types.ModuleType("hid")
    mod.enumerate = lambda vid, pid: (
        [{"path": b"teclado", "usage_page": 0x01}, {"path": b"fake", "usage_page": 0xFFA0}] if found else []
    )
    mod.device = lambda: mouse
    return mod


def load_module(name, data_dir, mouse):
    """Importa server.py ou probe.py com um hid falso e dados numa pasta temporária."""
    sys.modules["hid"] = fake_hid(mouse)
    os.environ["M711_DATA_DIR"] = data_dir
    sys.path.insert(0, LAB)
    try:
        sys.modules.pop(name, None)
        mod = importlib.import_module(name)
    finally:
        sys.path.remove(LAB)
    if hasattr(mod, "time"):
        mod.time = types.SimpleNamespace(sleep=lambda s: None)  # sem esperas nos testes
    return mod


class ServidorReal(unittest.TestCase):
    """Base dos testes com HTTP de verdade: sobe o servidor numa porta livre, com mouse simulado."""

    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.mouse = FakeMouse()
        cls.srv = load_module("server", cls.tmp.name, cls.mouse)
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), cls.srv.H)
        cls.port = cls.httpd.server_address[1]
        cls.host = f"127.0.0.1:{cls.srv.PORT}"  # o Host que o navegador mandaria
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.srv.anim_cancel()
        cls.httpd.shutdown()
        cls.httpd.server_close()
        cls.tmp.cleanup()
