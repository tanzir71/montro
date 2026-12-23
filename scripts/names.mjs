// One naming rule: icon-name -> IconNameIcon, logo-slug -> TitleLogo. No exceptions, so names can be derived without looking them up.
export const pascal = (s) => s.split(/[^a-zA-Z0-9]+/).filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join('');
// A language suffix stays as it is: bold_bn -> BoldIcon_bn.
export const exportName = (name) => { const [n, lc] = name.split('_'); return pascal(n) + 'Icon' + (lc ? '_' + lc : ''); };
// Diagrams: rag -> RagDiagram.
export const diagramName = (name) => pascal(name) + 'Diagram';
// Pieces: car -> CarPiece.
export const pieceName = (name) => pascal(name) + 'Piece';
export const logoName = (slug) => { const p = pascal(slug); return (/^\d/.test(p) ? 'N' + p : p) + 'Logo'; };
