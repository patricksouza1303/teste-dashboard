/**
 * Abre a janela de impressão do navegador (destino "Salvar como PDF").
 * O título da página vira o nome sugerido do arquivo e é restaurado depois.
 */
export function imprimirComoPdf(partesNome) {
  const tituloOriginal = document.title;
  document.title = partesNome
    .filter(Boolean)
    .join('_')
    .replace(/\//g, '-')
    .replace(/\s+/g, '_');
  const restaurar = () => {
    document.title = tituloOriginal;
    window.removeEventListener('afterprint', restaurar);
  };
  window.addEventListener('afterprint', restaurar);
  window.print();
}
