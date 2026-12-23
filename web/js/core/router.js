// Routeur par hash : fonctionne sur GitHub Pages sans serveur.
const routes = new Map();
let notFound = () => document.createElement('div');

export const route = (path, handler) => routes.set(path, handler);
export const setNotFound = (h) => { notFound = h; };
export const navigate = (path) => { location.hash = '#' + path; };

export function startRouter(container) {
  const render = async () => {
    const path = location.hash.slice(1).split('?')[0] || '/';
    const view = await (routes.get(path) || notFound)(path);
    container.replaceChildren(view);
    window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', render);
  return render();
}
