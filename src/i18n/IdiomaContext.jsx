import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import pt from "./locales/pt.js";
import en from "./locales/en.js";
import es from "./locales/es.js";
import zh from "./locales/zh.js";
import hi from "./locales/hi.js";
import ptGw from "./locales/pt-gw.js";
import pov from "./locales/pov.js";
import ptPt from "./locales/pt-pt.js";
import {
  CHAVE_IDIOMA,
  CHAVE_LOCAL_PEDIDO,
  dadosDoIdioma,
  idiomaDoPais,
  idiomaInicial,
  idiomaValido,
  urlGeocodificacao,
} from "./idiomas.js";
import { formatarData } from "./formatar.js";

export const TEXTOS = { pt, "pt-gw": ptGw, pov, "pt-pt": ptPt, en, es, zh, hi };

const IdiomaContext = createContext(null);

function lerArmazenado(chave) {
  try {
    return window.localStorage.getItem(chave);
  } catch {
    return null; // modo privado / armazenamento bloqueado
  }
}

function gravar(chave, valor) {
  try {
    window.localStorage.setItem(chave, valor);
  } catch {
    /* sem armazenamento: a escolha vale só para esta visita */
  }
}

function linguasDoNavegador() {
  if (typeof navigator === "undefined") return [];
  return navigator.languages?.length ? navigator.languages : [navigator.language];
}

// Pergunta a posição ao navegador (o navegador mostra o pedido de permissão) e
// converte em país. Resolve com o código do idioma, ou null se a pessoa negar,
// o navegador não suportar ou o serviço falhar.
function idiomaPelaLocalizacao() {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const resposta = await fetch(urlGeocodificacao(coords.latitude, coords.longitude));
          if (!resposta.ok) return resolve(null);
          const dados = await resposta.json();
          resolve(idiomaDoPais(dados.countryCode));
        } catch {
          resolve(null);
        }
      },
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 24 * 60 * 60 * 1000 }
    );
  });
}

export function IdiomaProvider({ children }) {
  const [idioma, setIdioma] = useState(() =>
    typeof window === "undefined"
      ? "pt"
      : idiomaInicial({ salvo: lerArmazenado(CHAVE_IDIOMA), linguas: linguasDoNavegador() })
  );
  const [aviso, setAviso] = useState("");
  const [detectando, setDetectando] = useState(false);
  // Se a pessoa escolher um idioma enquanto a localização ainda está sendo
  // resolvida, a escolha dela vence: o resultado da localização é descartado.
  const versaoEscolha = useRef(0);

  const idiomaAtualRef = useRef(idioma);
  idiomaAtualRef.current = idioma;

  const dados = dadosDoIdioma(idioma);
  const t = TEXTOS[idioma];

  const definirIdioma = useCallback((codigo, { anunciar = true } = {}) => {
    if (!idiomaValido(codigo)) return;
    versaoEscolha.current += 1;
    setIdioma(codigo);
    gravar(CHAVE_IDIOMA, codigo);
    if (anunciar) setAviso(TEXTOS[codigo].idioma.alterado);
  }, []);

  const detectarPorLocal = useCallback(async ({ automatico = false } = {}) => {
    gravar(CHAVE_LOCAL_PEDIDO, "1");
    const versao = versaoEscolha.current;
    setDetectando(true);
    const encontrado = await idiomaPelaLocalizacao();
    setDetectando(false);
    if (versao !== versaoEscolha.current) return; // a pessoa já escolheu
    if (encontrado) {
      definirIdioma(encontrado, { anunciar: true });
    } else if (!automatico) {
      setAviso(TEXTOS[idiomaAtualRef.current].idioma.localIndisponivel);
    }
  }, [definirIdioma]);

  // Primeira visita, sem idioma escolhido: pede a localização uma única vez.
  // Até a resposta chegar (ou se a pessoa negar), vale o idioma do navegador.
  useEffect(() => {
    if (lerArmazenado(CHAVE_IDIOMA) || lerArmazenado(CHAVE_LOCAL_PEDIDO)) return;
    detectarPorLocal({ automatico: true });
  }, [detectarPorLocal]);

  // O idioma vive no <html>: lang (leitor de tela e hifenização), título da aba
  // e descrição da página acompanham a troca.
  useEffect(() => {
    document.documentElement.lang = dados.bcp47;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", t.meta.description);
  }, [dados.bcp47, t]);

  const valor = useMemo(
    () => ({
      idioma,
      bcp47: dados.bcp47,
      t,
      aviso,
      detectando,
      definirIdioma,
      detectarPorLocal,
      data: (iso) => formatarData(iso, dados.bcp47),
      numero: (n) => n.toLocaleString(dados.bcp47),
    }),
    [idioma, dados.bcp47, t, aviso, detectando, definirIdioma, detectarPorLocal]
  );

  return <IdiomaContext.Provider value={valor}>{children}</IdiomaContext.Provider>;
}

export function useIdioma() {
  const valor = useContext(IdiomaContext);
  if (!valor) throw new Error("useIdioma precisa estar dentro de <IdiomaProvider>");
  return valor;
}
