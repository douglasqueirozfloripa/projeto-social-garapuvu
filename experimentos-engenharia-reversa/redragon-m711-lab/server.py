"""Laboratório M711: servidor local que conversa com o mouse Redragon (04d9:fc62)
pela interface HID vendor 0xFFA0, usando o protocolo F1/F2/F3/F5.

Mapa confirmado em testes (18/12/2026), igual ao "generic" do projeto mouse_m908:
  0x002C            perfil ativo (0-4)
  0x0448 + 8*p      LED do perfil p: [?] [R] [G] [B] [modoA] [velocidade] [modoB] [brilho]
  grupo do perfil   DPI: 0x40, 0x100, 0x1B0, 0x260, 0x310 → [n] [?] [nível atual] [?] + 5×{on, x16, y16, 0}

Segurança (detalhes em SEGURANCA.md):
- só envia os tipos de comando F1, F2, F3 e F5 (nada de firmware/bootloader);
- faz backup completo da memória antes da primeira gravação da sessão;
- relê a memória após cada gravação e nunca grava fora de 0x0000-0x1FFF;
- valida cada campo recebido pela API (perfil, cor, efeito, faixas numéricas);
- só atende 127.0.0.1, confere Host e Origin e exige o cabeçalho X-M711-Lab nos POST
  (bloqueia DNS rebinding e pedidos forjados por outros sites);
- limita o tamanho do corpo, escapa o log e manda cabeçalhos de segurança (CSP etc.).

Guardião de cores (bug de 21/12/2026): o botão de LED do mouse troca o efeito do perfil ativo
(para "onda", 02 08 00) e o firmware salva a troca. O servidor guarda a configuração desejada em
estado.json, relê os registros de LED a cada GUARD_INTERVAL segundos e regrava o que o firmware mudou.
Ao subir (login, reboot), retoma a animação que estava rodando.
"""
import datetime
import json
import os
import re
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlunsplit

import hid

os.umask(0o077)  # backups, log e estado legíveis só pelo dono

HOST, PORT = "127.0.0.1", 8711
ALLOWED_HOSTS = {f"127.0.0.1:{PORT}", f"localhost:{PORT}"}
# Origem que o navegador envia para a página local (só loopback, por isso http).
ALLOWED_ORIGINS = {urlunsplit(("http", h, "", "", "")) for h in ALLOWED_HOSTS}
CSRF_HEADER = "X-M711-Lab"
MAX_BODY = 4096
BACKUP_NAME = re.compile(r"^\d{8}-\d{6}-[a-z0-9-]{1,40}\.bin$")
HEX_COLOR = re.compile(r"^#?[0-9a-fA-F]{6}$")
SECURITY_HEADERS = {
    "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; "
    "style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; "
    "frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-store",
    "Cross-Origin-Resource-Policy": "same-origin",
}


class BadRequest(ValueError):
    """Entrada inválida vinda da interface: vira HTTP 400 sem tocar no mouse."""


def as_int(value, lo, hi, name):
    if isinstance(value, bool) or not isinstance(value, (int, float, str)):
        raise BadRequest(f"{name} inválido")
    try:
        n = int(value)
    except (TypeError, ValueError):
        raise BadRequest(f"{name} inválido") from None
    if not lo <= n <= hi:
        raise BadRequest(f"{name} fora da faixa {lo}-{hi}")
    return n


def as_color(value):
    if not isinstance(value, str) or not HEX_COLOR.match(value):
        raise BadRequest("cor deve ser #RRGGBB")
    c = value.lstrip("#")
    return int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16)

VID, PID = 0x04D9, 0xFC62
HERE = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.environ.get("M711_DATA_DIR", HERE)  # backups, log e estado (fora do git)
BACKUP_DIR = os.path.join(DATA_DIR, "backups")
LOG_FILE = os.path.join(DATA_DIR, "sessao.log")
STATE_FILE = os.path.join(DATA_DIR, "estado.json")
MEM_SIZE = 0x2000
ACTIVE_ADDR = 0x2C
LED_BASE, LED_STRIDE, PROFILES = 0x448, 8, 5
GROUP_ADDR = [0x40, 0x100, 0x1B0, 0x260, 0x310]
DPI_STAGES, DPI_RAW_MAX = 5, 400
SPEED_MAX, BRIGHT_MAX = 8, 3  # maiores valores usados nos testes com o M711 (velocidade 8 no efeito onda)
ANIM_INTERVAL = (1, 60)  # segundos; cada troca é uma gravação na memória do mouse
NOTE_MAX = 500
GUARD_INTERVAL = 30.0  # segundos entre as conferências do guardião (só leitura; grava só se mudou)
ALLOWED_CMDS = {0xF1, 0xF2, 0xF3, 0xF5}
RID_LEN = {2: 16, 3: 64, 4: 256}

# (modoA, modoB) confirmados no M711 fc62: fixo, respirar, desligado e alternando testados ao vivo
EFFECTS = {
    "fixo": (0x01, 0x02),
    "respirar": (0x01, 0x04),
    "piscar": (0x01, 0x10),
    "arco-iris": (0x01, 0x08),
    "respirar-arco-iris": (0x01, 0x01),
    "alternando": (0x06, 0x00),
    "onda": (0x02, 0x00),
    "desligado": (0x00, 0x00),
}

CLINICORP = {"profile": 0, "color": (0xFF, 0x45, 0x00), "effect": "fixo"}  # aprovado no teste 2
PINK = {"profile": 3, "color": (0xFF, 0x00, 0x80), "effect": "fixo"}  # rosa pink fluorescente, aprovado de primeira
# luz negra: 0x14 ainda azul, 0x1C já roxo/rosa; 0x18 com brilho 1 aprovado
LUZNEGRA = {"profile": 4, "color": (0x18, 0x00, 0xFF), "effect": "fixo", "brightness": 1}
ANIMS = {
    "brasil": {"profile": 1, "colors": None},
    "avai": {"profile": 2, "colors": [("azul", (0x00, 0x00, 0xFF)), ("branco", (0xFF, 0xFF, 0xFF))]},
}
BRASIL_PROFILE = 1
BRASIL_COLORS = [("verde", (0x00, 0xFF, 0x10)), ("amarelo", (0xFF, 0xC8, 0x00)),
                 ("azul", (0x00, 0x00, 0xFF)), ("branco", (0xFF, 0xFF, 0xFF))]

ANIMS["brasil"]["colors"] = BRASIL_COLORS

# Configuração inicial do guardião: [R, G, B, modoA, velocidade, modoB, brilho] dos perfis aprovados.
DEFAULT_DESIRED = {
    "0": [*CLINICORP["color"], 0x01, 0x02, 0x02, 0x03],
    "1": [*BRASIL_COLORS[0][1], 0x01, 0x02, 0x02, 0x03],
    "2": [*ANIMS["avai"]["colors"][0][1], 0x01, 0x02, 0x02, 0x03],
    "3": [*PINK["color"], 0x01, 0x02, 0x02, 0x03],
    "4": [*LUZNEGRA["color"], 0x01, 0x02, 0x02, LUZNEGRA["brightness"]],
}

lock = threading.Lock()
state = {"dev": None, "backup_done": False, "log": []}
anim = {"thread": None, "stop": threading.Event(), "interval": 2.0, "writes": 0, "color": None, "name": None}
guard = {"thread": None, "stop": threading.Event(), "checks": 0, "fixes": 0, "last": None, "error": None}


def log(kind, text):
    text = re.sub(r"[\x00-\x1f\x7f]", " ", str(text))  # sem quebra de linha: evita forjar entradas no log
    line = f"{datetime.datetime.now():%H:%M:%S} [{kind}] {text}"
    state["log"].append(line)
    state["log"] = state["log"][-400:]
    with open(LOG_FILE, "a") as f:
        f.write(line + "\n")


def load_state():
    if os.path.exists(STATE_FILE):
        with open(STATE_FILE) as f:
            return json.load(f)
    return {}


def save_state(s):
    with open(STATE_FILE, "w") as f:
        json.dump(s, f, indent=2)


def lights_on():
    """Religa os perfis apagados pelo botão 'apagar', com os efeitos que tinham antes."""
    saved = load_state().get("saved_effects")
    if not saved:
        return
    for prof, eff in saved.items():
        set_led(int(prof), effect=eff if eff in EFFECTS and eff != "desligado" else "fixo")
    st = load_state()  # set_led atualizou a configuração desejada; relê antes de salvar
    st.pop("saved_effects", None)
    save_state(st)
    log("info", "luzes religadas com os efeitos anteriores")


def dev():
    if state["dev"] is None:
        paths = [d["path"] for d in hid.enumerate(VID, PID) if d["usage_page"] == 0xFFA0]
        if not paths:
            raise RuntimeError("Mouse não encontrado (04d9:fc62, interface 0xFFA0). Está conectado?")
        d = hid.device()
        d.open_path(paths[0])
        state["dev"] = d
        log("info", "conectado ao mouse")
    return state["dev"]


def xfer(pkt, rid, want_reply=True, quiet=False):
    if pkt[1] not in ALLOWED_CMDS:
        raise ValueError(f"comando 0x{pkt[1]:02x} bloqueado por segurança")
    ln = RID_LEN[rid]
    pkt = (list(pkt) + [0] * ln)[:ln]
    try:
        d = dev()
        d.send_feature_report(pkt)
        if not quiet:
            log("tx", bytes(pkt[:24]).hex(" ") + (" …" if ln > 24 else ""))
        if not want_reply:
            return None
        time.sleep(0.005)
        r = bytes(d.get_feature_report(rid, ln))
        if not quiet:
            log("rx", r[:24].hex(" ") + (" …" if ln > 24 else ""))
        return r
    except OSError:
        state["dev"] = None
        raise


def read_mem(addr, size, quiet=True):
    out = b""
    while size > 0:
        n = min(size, 48)
        r = xfer([3, 0xF2, addr & 0xFF, addr >> 8, n, 0, 0, 0], 3, quiet=quiet)
        out += r[8 : 8 + n]
        addr += n
        size -= n
    return out


def backup(tag="auto"):
    os.makedirs(BACKUP_DIR, exist_ok=True)
    data = read_mem(0, MEM_SIZE)
    name = f"{datetime.datetime.now():%Y%m%d-%H%M%S}-{tag}.bin"
    with open(os.path.join(BACKUP_DIR, name), "wb") as f:
        f.write(data)
    state["backup_done"] = True
    log("info", f"backup salvo: backups/{name} ({len(data)} bytes)")
    return name


def write_mem(addr, data, refresh=((0x02, 0x04),), quiet=False, verify=True):
    if not (0 <= addr and addr + len(data) <= MEM_SIZE):
        raise ValueError(f"gravação fora da memória de configuração: 0x{addr:04x}+{len(data)}")
    if not state["backup_done"]:
        backup("antes-da-1a-gravacao")
    xfer([2, 0xF5, 0x00], 2, want_reply=False, quiet=quiet)
    for i in range(0, len(data), 48):
        chunk = list(data[i : i + 48])
        a = addr + i
        xfer([3, 0xF3, a & 0xFF, a >> 8, len(chunk), 0, 0, 0] + chunk, 3, want_reply=False, quiet=quiet)
    for r in refresh or ():
        xfer([2, 0xF1, *r], 2, want_reply=False, quiet=quiet)
    xfer([2, 0xF5, 0x01], 2, want_reply=False, quiet=quiet)
    if not verify:
        return True
    time.sleep(0.03)
    back = read_mem(addr, len(data))
    ok = back == bytes(data)
    if not quiet or not ok:
        log("ok" if ok else "ERRO", f"gravado 0x{addr:04x} ({len(data)} B), releitura {'confere' if ok else 'DIFERENTE: ' + back.hex(' ')}")
    return ok


def list_backups():
    os.makedirs(BACKUP_DIR, exist_ok=True)
    return sorted((f for f in os.listdir(BACKUP_DIR) if BACKUP_NAME.match(f)), reverse=True)


def load_backup(name):
    """Só aceita um nome da lista de backups (sem caminho) com exatamente 8 KB."""
    if not isinstance(name, str) or name not in list_backups():
        raise BadRequest("backup desconhecido")
    with open(os.path.join(BACKUP_DIR, name), "rb") as f:
        data = f.read(MEM_SIZE + 1)
    if len(data) != MEM_SIZE:
        raise BadRequest(f"backup com tamanho inválido ({len(data)} bytes); não será restaurado")
    return data


# ---------- LED ----------

def effect_name(a, b):
    for k, v in EFFECTS.items():
        if v == (a, b):
            return k
    return f"? ({a:02x},{b:02x})"


def leds():
    raw = read_mem(LED_BASE, LED_STRIDE * PROFILES)
    out = []
    for p in range(PROFILES):
        rec = raw[p * LED_STRIDE : (p + 1) * LED_STRIDE]
        out.append({"profile": p, "bytes": rec.hex(" "), "r": rec[1], "g": rec[2], "b": rec[3],
                    "effect": effect_name(rec[4], rec[6]), "speed": rec[5], "brightness": rec[7]})
    return out


def set_led(profile, color=None, effect=None, speed=None, brightness=None, quiet=False, verify=True):
    if not 0 <= profile < PROFILES:
        raise BadRequest("perfil deve ser 0-4")
    if effect is not None and (not isinstance(effect, str) or effect not in EFFECTS):
        raise BadRequest("efeito desconhecido")
    addr = LED_BASE + profile * LED_STRIDE
    rec = list(read_mem(addr, LED_STRIDE))
    if color is not None:
        rec[1:4] = list(color)
    if effect is not None:
        rec[4], rec[6] = EFFECTS[effect]
    if speed is not None:
        rec[5] = as_int(speed, 0, SPEED_MAX, "velocidade")
    if brightness is not None:
        rec[7] = as_int(brightness, 0, BRIGHT_MAX, "brilho")
    if not quiet:
        cor = f"#{rec[1]:02x}{rec[2]:02x}{rec[3]:02x}"
        log("teste", f"LED perfil {profile}: {cor} efeito={effect_name(rec[4], rec[6])} vel={rec[5]} brilho={rec[7]}")
    ok = write_mem(addr + 1, rec[1:], quiet=quiet, verify=verify)
    remember(profile, rec[1:])
    return ok


def remember(profile, rec):
    """Guarda o registro de LED escolhido no app: é o que o guardião vai manter no mouse."""
    st = load_state()
    st.setdefault("desired", {})[str(profile)] = list(rec)
    save_state(st)


def active():
    return read_mem(ACTIVE_ADDR, 1)[0]


def set_active(p):
    if not 0 <= p < PROFILES:
        raise BadRequest("perfil deve ser 0-4")
    log("teste", f"perfil ativo → {p}")
    # mesma sequência do mouse_m908 (write_profile)
    return write_mem(ACTIVE_ADDR, [p], refresh=((0x02, 0x01), (0x02, 0x08), (0x02, 0x04), (0x02, 0x02), (0x02, 0x08)))


# ---------- Animação Brasil ----------

def anim_loop(stop, name, profile, colors):
    """Cada animação tem seu próprio evento de parada; ela só grava se ainda for a animação atual."""
    i = 0
    while not stop.is_set():
        cname, (r, g, b) = colors[i % len(colors)]
        try:
            with lock:
                if stop.is_set():
                    break
                # registro completo (sem ler-e-regravar): cor + fixo (01,02) + vel 2 + brilho 3
                write_mem(LED_BASE + profile * LED_STRIDE + 1, [r, g, b, 0x01, 0x02, 0x02, 0x03], quiet=True, verify=False)
            anim["writes"] += 1
            anim["color"] = cname
        except Exception as e:  # noqa: BLE001
            log("ERRO", f"animação: {e}")
            break
        i += 1
        stop.wait(anim["interval"])
    log("info", f"animação {name} parada")


def anim_cancel():
    """Não bloqueia: pode ser chamada com o lock em mãos."""
    anim["stop"].set()
    anim["thread"] = None
    anim["color"] = None
    st = load_state()
    if st.pop("anim", None) is not None:
        save_state(st)


def anim_start(interval, name="brasil"):
    anim_cancel()
    spec = ANIMS[name]
    anim["name"] = name
    anim["interval"] = float(as_int(interval, *ANIM_INTERVAL, "intervalo"))
    anim["stop"] = stop = threading.Event()
    anim["thread"] = threading.Thread(target=anim_loop, args=(stop, name, spec["profile"], spec["colors"]), daemon=True)
    anim["thread"].start()
    st = load_state()
    st["anim"] = {"name": name, "interval": anim["interval"]}  # para retomar depois de reiniciar
    save_state(st)
    log("info", f"animação {name} iniciada (troca a cada {anim['interval']:.0f}s)")


def anim_status():
    return {"running": bool(anim["thread"] and anim["thread"].is_alive() and not anim["stop"].is_set()), "interval": anim["interval"],
            "writes": anim["writes"], "color": anim["color"], "name": anim["name"]}


# ---------- Guardião de cores ----------

def valid_record(key, rec):
    return (isinstance(key, str) and key.isdigit() and int(key) < PROFILES and isinstance(rec, list) and len(rec) == 7
            and all(isinstance(b, int) and not isinstance(b, bool) and 0 <= b <= 0xFF for b in rec))


def guard_check_locked():
    """Relê os 5 registros de LED e regrava os que o firmware mudou. Chame com o lock em mãos."""
    st = load_state()
    desired = st.get("desired") or {}
    if not st.get("guard", True) or not desired:
        return 0
    raw = read_mem(LED_BASE, LED_STRIDE * PROFILES)
    busy = ANIMS[anim["name"]]["profile"] if anim_status()["running"] else None
    fixed = 0
    for key, want in sorted(desired.items()):
        if not valid_record(key, want):
            log("ERRO", f"guardião: registro inválido em estado.json para o perfil {key!r}; ignorado")
            continue
        p = int(key)
        if p == busy:
            continue  # a animação já regrava este perfil
        cur = list(raw[p * LED_STRIDE + 1 : (p + 1) * LED_STRIDE])
        if cur == want:
            continue
        log("GUARDA", f"perfil {p}: o firmware trocou para {bytes(cur).hex(' ')}; regravando {bytes(want).hex(' ')}")
        write_mem(LED_BASE + p * LED_STRIDE + 1, want, quiet=True)
        fixed += 1
    guard["checks"] += 1
    guard["fixes"] += fixed
    guard["last"] = f"{datetime.datetime.now():%H:%M:%S}"
    return fixed


def guard_check():
    with lock:
        return guard_check_locked()


def guard_loop(stop):
    """Confere logo ao iniciar e depois a cada GUARD_INTERVAL. Erro (mouse fora) só é logado quando muda."""
    while True:
        try:
            guard_check()
            if guard["error"]:
                log("info", "guardião: mouse respondendo de novo")
                guard["error"] = None
        except Exception as e:  # noqa: BLE001 - o guardião nunca derruba o servidor
            msg = f"{type(e).__name__}: {e}"
            if msg != guard["error"]:
                log("ERRO", f"guardião: {msg}")
                guard["error"] = msg
        if stop.wait(GUARD_INTERVAL):
            break


def guard_start():
    guard["stop"].set()
    guard["stop"] = stop = threading.Event()
    guard["thread"] = threading.Thread(target=guard_loop, args=(stop,), daemon=True)
    guard["thread"].start()
    log("info", f"guardião de cores ligado (confere a cada {GUARD_INTERVAL:.0f}s)")


def guard_stop():
    guard["stop"].set()
    t, guard["thread"] = guard["thread"], None
    if t is not None:
        t.join(5)  # espera a conferência em andamento terminar


def guard_status():
    st = load_state()
    return {"enabled": st.get("guard", True), "interval": GUARD_INTERVAL, "checks": guard["checks"],
            "fixes": guard["fixes"], "last": guard["last"], "error": guard["error"]}


def desired_from_memory():
    """Depois de restaurar um backup, a memória restaurada vira a configuração desejada."""
    raw = read_mem(LED_BASE, LED_STRIDE * PROFILES)
    st = load_state()
    st["desired"] = {str(p): list(raw[p * LED_STRIDE + 1 : (p + 1) * LED_STRIDE]) for p in range(PROFILES)}
    save_state(st)


def startup():
    """Ao subir (login ou reboot): configuração inicial, retomar a animação e ligar o guardião."""
    st = load_state()
    if "desired" not in st:
        st["desired"] = {k: list(v) for k, v in DEFAULT_DESIRED.items()}
        save_state(st)
        log("info", "guardião: configuração inicial com os 5 perfis aprovados")
    resume = st.get("anim")
    if isinstance(resume, dict) and resume.get("name") in ANIMS:
        try:
            anim_start(resume.get("interval", 2), resume["name"])
        except BadRequest as e:
            log("ERRO", f"não deu para retomar a animação: {e}")
    guard_start()


# ---------- DPI ----------

def dpi(prof):
    if not 0 <= prof < PROFILES:
        raise BadRequest("perfil deve ser 0-4")
    base = GROUP_ADDR[prof]
    raw = read_mem(base, 4 + 6 * DPI_STAGES)
    stages = []
    for i in range(DPI_STAGES):
        e = raw[4 + 6 * i : 10 + 6 * i]
        stages.append({"on": e[0], "x": e[1] | e[2] << 8, "y": e[3] | e[4] << 8})
    return {"profile": prof, "current": raw[2], "stages": stages}


# ---------- HTTP ----------

PRESET_ROUTES = {"/api/brasil", "/api/avai", "/api/clinicorp", "/api/pink", "/api/luznegra"}
STOPS_ANIMATION = {"/api/lights_off", "/api/lights_on", "/api/anim_stop", "/api/restore", "/api/set_led", "/api/set_active"}


class H(BaseHTTPRequestHandler):
    server_version = "M711Lab"
    sys_version = ""

    def log_message(self, *a):
        pass

    def send(self, code, body, ctype="application/json"):
        b = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(b)))
        for k, v in SECURITY_HEADERS.items():
            self.send_header(k, v)
        self.end_headers()
        # NOSONAR: o corpo é a página fixa index.html (caminho constante) ou JSON do app; a CSP bloqueia script de fora
        self.wfile.write(b)  # NOSONAR

    def host_ok(self):
        # DNS rebinding: um site externo que aponte o próprio domínio para 127.0.0.1
        # chega aqui com Host "site-malicioso.com:8711". Só atendemos o nosso endereço.
        return self.headers.get("Host") in ALLOWED_HOSTS

    def origin_ok(self):
        o = self.headers.get("Origin")
        return o is None or o in ALLOWED_ORIGINS

    def do_GET(self):
        if not self.host_ok():
            return self.send(403, {"error": "host não permitido"})
        if self.path == "/":
            with open(os.path.join(HERE, "index.html"), "rb") as f:
                return self.send(200, f.read(), "text/html; charset=utf-8")
        if self.path == "/api/log":
            return self.send(200, {"log": state["log"][-200:], "anim": anim_status(), "guard": guard_status()})
        if self.path == "/api/backups":
            return self.send(200, {"files": list_backups()})
        self.send(404, {"error": "não encontrado"})

    def read_body(self):
        try:
            n = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            raise BadRequest("Content-Length inválido") from None
        if not 0 <= n <= MAX_BODY:
            raise BadRequest("corpo grande demais")
        if n and not (self.headers.get("Content-Type") or "").startswith("application/json"):
            raise BadRequest("envie JSON")
        try:
            body = json.loads(self.rfile.read(n) or b"{}")
        except (UnicodeDecodeError, json.JSONDecodeError):
            raise BadRequest("JSON inválido") from None
        if not isinstance(body, dict):
            raise BadRequest("JSON deve ser um objeto")
        return body

    def do_POST(self):
        # Três barreiras contra pedidos vindos de outros sites abertos no navegador:
        # Host (DNS rebinding), Origin e um cabeçalho próprio, que um site externo
        # não consegue enviar sem uma pré-verificação CORS que este servidor nunca aprova.
        if not self.host_ok():
            return self.send(403, {"error": "host não permitido"})
        if not self.origin_ok() or self.headers.get(CSRF_HEADER) != "1":
            return self.send(403, {"error": "origem não permitida"})
        try:
            body = self.read_body()
            with lock:
                if self.path in PRESET_ROUTES or self.path in STOPS_ANIMATION:
                    anim_cancel()
                if self.path in PRESET_ROUTES:
                    lights_on()  # escolher um perfil também religa as luzes
                res = self.route(body)
            self.send(200, res)
        except BadRequest as e:
            log("ERRO", f"pedido recusado em {self.path}: {e}")
            self.send(400, {"error": str(e)})
        except Exception as e:  # noqa: BLE001 - qualquer falha do HID vira 500 e fica no log
            log("ERRO", f"{type(e).__name__}: {e}")
            self.send(500, {"error": "falha ao falar com o mouse; veja o log"})

    def snapshot(self):
        return {"leds": leds(), "active": active(), "anim": anim_status(), "guard": guard_status(),
                "lights_off": bool(load_state().get("saved_effects"))}

    def route(self, b):
        p = self.path
        if p in ("/api/brasil", "/api/avai"):
            as_int(b.get("interval", 2), *ANIM_INTERVAL, "intervalo")  # valida antes de gravar no mouse
        if p == "/api/state":
            return self.snapshot()
        if p == "/api/pink":
            set_led(PINK["profile"], color=PINK["color"], effect=PINK["effect"], speed=2, brightness=3)
            set_active(PINK["profile"])
            return self.snapshot()
        if p == "/api/luznegra":
            set_led(LUZNEGRA["profile"], color=LUZNEGRA["color"], effect=LUZNEGRA["effect"], speed=2,
                    brightness=LUZNEGRA["brightness"])
            set_active(LUZNEGRA["profile"])
            return self.snapshot()
        if p == "/api/clinicorp":
            set_led(CLINICORP["profile"], color=CLINICORP["color"], effect=CLINICORP["effect"], brightness=3)
            set_active(CLINICORP["profile"])
            return self.snapshot()
        if p == "/api/avai":
            spec = ANIMS["avai"]
            set_led(spec["profile"], color=spec["colors"][0][1], effect="fixo", speed=2, brightness=3)
            set_active(spec["profile"])
            anim_start(b.get("interval", 2), "avai")
            return self.snapshot()
        if p == "/api/brasil":
            set_led(BRASIL_PROFILE, color=BRASIL_COLORS[0][1], effect="fixo", brightness=3)
            set_active(BRASIL_PROFILE)
            anim_start(b.get("interval", 2))
            return self.snapshot()
        if p == "/api/anim_stop":
            return self.snapshot()
        if p == "/api/lights_off":
            st = load_state()
            cur = leds()
            if not st.get("saved_effects"):
                st["saved_effects"] = {str(led["profile"]): led["effect"] for led in cur}
                save_state(st)
            for led in cur:
                set_led(led["profile"], effect="desligado")
            log("info", "todas as luzes desligadas (efeitos anteriores guardados em estado.json)")
            return self.snapshot()
        if p == "/api/lights_on":
            lights_on()
            return self.snapshot()
        if p == "/api/set_led":
            set_led(as_int(b.get("profile"), 0, PROFILES - 1, "perfil"), color=as_color(b.get("color")),
                    effect=b.get("effect"), speed=b.get("speed"), brightness=b.get("brightness"))
            return self.snapshot()
        if p == "/api/set_active":
            set_active(as_int(b.get("profile"), 0, PROFILES - 1, "perfil"))
            return self.snapshot()
        if p == "/api/dpi":
            prof = active() if b.get("profile") is None else as_int(b["profile"], 0, PROFILES - 1, "perfil")
            return dpi(prof)
        if p == "/api/set_dpi":
            # sensibilidade é a mesma em todos os perfis (perfis servem só para as cores)
            st = as_int(b.get("stage"), 0, DPI_STAGES - 1, "nível")
            x = as_int(b.get("x"), 1, DPI_RAW_MAX, "DPI")
            log("teste", f"DPI nível {st + 1} = {x} (todos os perfis)")
            for prof in range(PROFILES):
                write_mem(GROUP_ADDR[prof] + 4 + 6 * st, [1, x & 0xFF, x >> 8, x & 0xFF, x >> 8, 0],
                          refresh=((0x02, 0x02), (0x02, 0x10)), quiet=True)
            return dpi(active())
        if p == "/api/set_dpi_stage":
            st = as_int(b.get("stage"), 0, DPI_STAGES - 1, "nível")
            log("teste", f"DPI nível atual → {st + 1} (todos os perfis)")
            for prof in range(PROFILES):
                write_mem(GROUP_ADDR[prof] + 2, [st], refresh=((0x02, 0x02), (0x02, 0x10)), quiet=True)
            return dpi(active())
        if p == "/api/sync_dpi":
            src = dpi(as_int(b.get("from", active()), 0, PROFILES - 1, "perfil"))
            for prof in range(PROFILES):
                for i, stg in enumerate(src["stages"]):
                    x = stg["x"]
                    write_mem(GROUP_ADDR[prof] + 4 + 6 * i, [1, x & 0xFF, x >> 8, x & 0xFF, x >> 8, 0], refresh=None, quiet=True)
                write_mem(GROUP_ADDR[prof] + 2, [src["current"]], refresh=((0x02, 0x02), (0x02, 0x10)), quiet=True)
            log("info", f"DPI do perfil {src['profile']} copiado para todos: {[s['x'] for s in src['stages']]}, nível {src['current'] + 1}")
            return dpi(active())
        if p == "/api/read":
            if not isinstance(b.get("addr"), str) or not re.fullmatch(r"(0x)?[0-9a-fA-F]{1,4}", b["addr"]):
                raise BadRequest("endereço deve ser hexadecimal")
            addr = int(b["addr"], 16)
            size = as_int(b.get("size"), 1, 1024, "tamanho")
            if addr + size > MEM_SIZE:
                raise BadRequest("leitura passa do fim da memória de configuração")
            return {"addr": addr, "hex": read_mem(addr, size).hex(" ")}
        if p == "/api/backup":
            return {"file": backup("manual")}
        if p == "/api/restore":
            name = b.get("file")
            data = load_backup(name)
            cur = read_mem(0, len(data))
            diffs = [i for i in range(len(data)) if data[i] != cur[i]]
            if not diffs:
                log("info", "restauração: memória já é igual ao backup")
                return {"changed": 0}
            lo, hi = min(diffs), max(diffs) + 1
            log("info", f"restaurando {name}: {len(diffs)} bytes em 0x{lo:04x}-0x{hi:04x}")
            write_mem(lo, data[lo:hi], refresh=((0x02, 0x01), (0x02, 0x02), (0x02, 0x04), (0x02, 0x08), (0x02, 0x10)))
            desired_from_memory()
            return {"changed": len(diffs)}
        if p == "/api/guard":
            enabled = b.get("enabled")
            if not isinstance(enabled, bool):
                raise BadRequest("enabled deve ser true ou false")
            st = load_state()
            st["guard"] = enabled
            save_state(st)
            log("info", f"guardião de cores {'ligado' if enabled else 'desligado'}")
            return self.snapshot()
        if p == "/api/guard_check":
            fixed = guard_check_locked()
            log("info", f"guardião: conferência manual, {fixed} perfil(is) corrigido(s)")
            return {"fixed": fixed, **self.snapshot()}
        if p == "/api/note":
            text = b.get("text")
            if not isinstance(text, str) or not text.strip():
                raise BadRequest("nota vazia")
            log("NOTA", text[:NOTE_MAX])
            return {"ok": True}
        raise BadRequest("rota desconhecida")


def main(server_cls=ThreadingHTTPServer):
    log("info", f"servidor iniciado em http://{HOST}:{PORT}")
    startup()
    server_cls((HOST, PORT), H).serve_forever()


if __name__ == "__main__":
    main()
