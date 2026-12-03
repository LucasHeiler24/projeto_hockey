/* Students page: renders the class from data/alunos.json, grouped by initial, with "Ache seu nome". */
(function () {
  'use strict';

  const list = document.getElementById('lista');
  const count = document.getElementById('contagem');
  const input = document.getElementById('busca');
  const empty = document.getElementById('vazio');
  const emptyText = document.getElementById('vazio-texto');
  const meta = document.getElementById('meta');

  // Accent-insensitive comparison: "joao" finds "João", "italo" finds "Ítalo".
  const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const plural = (n) => (n === 1 ? '1 aluno' : `${n} alunos`);

  let students = [];

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const child of children) node.append(child);
    return node;
  }

  function star() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 16 16');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#estrela');
    svg.append(use);
    return svg;
  }

  // Wraps the matched part of a name in <mark>, keeping the original accents.
  function highlighted(name, query) {
    const span = document.createElement('span');
    if (!query) { span.textContent = name; return span; }
    const at = fold(name).indexOf(query);
    if (at < 0) { span.textContent = name; return span; }
    span.append(name.slice(0, at), el('mark', {}, [name.slice(at, at + query.length)]), name.slice(at + query.length));
    return span;
  }

  function render() {
    const query = fold(input.value.trim());
    const shown = query ? students.filter((s) => s.key.includes(query)) : students;

    const groups = new Map();
    for (const s of shown) {
      if (!groups.has(s.initial)) groups.set(s.initial, []);
      groups.get(s.initial).push(s);
    }

    list.replaceChildren(...[...groups].map(([initial, people]) =>
      el('section', { class: 'group', 'aria-label': `Letra ${initial}` }, [
        el('h3', { 'aria-hidden': 'true' }, [initial]),
        el('ul', {}, people.map((p) => el('li', {}, [star(), highlighted(p.name, query)]))),
      ])
    ));

    empty.hidden = shown.length > 0;
    if (!shown.length) emptyText.textContent = `Ninguém com “${input.value.trim()}”. Confira a grafia ou procure só pelo sobrenome.`;
    count.textContent = query ? `${plural(shown.length)} de ${students.length}` : `${plural(students.length)} na turma`;
  }

  fetch('data/alunos.json', { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      students = data.alunos
        .map((name) => ({ name, key: fold(name), initial: fold(name)[0].toUpperCase() }))
        .sort((a, b) => a.key.localeCompare(b.key, 'pt-BR'));

      const parts = [data.curso, data.disciplina].filter(Boolean);
      if (parts.length) { meta.textContent = parts.join(' · '); meta.hidden = false; }

      input.addEventListener('input', render);
      // Enter leva até a lista filtrada (no celular ela fica abaixo da dobra)
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          document.getElementById('turma').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        }
      });
      render();
    })
    .catch(() => {
      count.textContent = 'Não foi possível carregar a lista agora. Recarregue a página para tentar de novo.';
    });
})();
