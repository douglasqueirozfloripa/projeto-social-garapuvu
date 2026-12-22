"""Primeiro teste do laboratório, só de leitura: abre o mouse e lê trechos da memória.

Não grava nada no mouse. Uso: python probe.py
"""
import hid

VID, PID, VENDOR_PAGE = 0x04D9, 0xFC62, 0xFFA0


def open_mouse(hid_mod=hid):
    paths = [x["path"] for x in hid_mod.enumerate(VID, PID) if x["usage_page"] == VENDOR_PAGE]
    if not paths:
        raise SystemExit("Mouse não encontrado (04d9:fc62, interface 0xFFA0). Está conectado?")
    d = hid_mod.device()
    d.open_path(paths[0])
    return d


def read(d, addr, size, rid=2, ln=16):
    """Comando F2 (ler memória). É o único comando que este script envia."""
    pkt = [rid, 0xF2, addr & 0xFF, addr >> 8, size, 0, 0, 0] + [0] * (ln - 8)
    d.send_feature_report(pkt)
    return bytes(d.get_feature_report(rid, ln))


def main(hid_mod=hid, out=print):
    d = open_mouse(hid_mod)
    out("raw get rid2:", bytes(d.get_feature_report(2, 16)).hex(" "))
    for a in (0x0000, 0x0449):
        out(hex(a), read(d, a, 7).hex(" "))
    out("rid3 0x0440:", read(d, 0x0440, 48, rid=3, ln=64).hex(" "))


if __name__ == "__main__":
    main()
