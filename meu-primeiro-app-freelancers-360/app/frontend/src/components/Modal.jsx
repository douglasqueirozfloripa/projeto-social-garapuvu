// Modal.jsx — Janela sobreposta reutilizável. Fecha no X, com Esc ou clicando fora.
import { useEffect } from "react";

export default function Modal({ titulo, aoFechar, children }) {
  // Esc fecha a janela: o mesmo atalho de qualquer diálogo do sistema.
  useEffect(() => {
    const aoTeclar = (e) => { if (e.key === "Escape") aoFechar(); };
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [aoFechar]);

  return (
    // O fundo escurecido só recebe o clique "fora"; para teclado há o X e o Esc.
    <div className="modal-overlay" role="presentation" onClick={aoFechar}>
      <div className="modal" role="dialog" aria-modal="true" data-testid="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{titulo}</h2>
          <button className="fechar" aria-label="Fechar" data-testid="modal-fechar" onClick={aoFechar}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
