// Links de navegação compartilhados pelo menu do topo e pelo menu/barra do celular.
export const NATAL_FIM = '2026-12-27T23:59:59-03:00';

export interface NavLink { href: string; label: string; natal?: boolean }

export function navLinks(): NavLink[] {
  const mostrarNatal = Date.now() <= new Date(NATAL_FIM).getTime();
  return [
    { href: '/pacotes', label: 'Pacotes' },
    ...(mostrarNatal ? [{ href: '/pacotes/natal-2026', label: 'Natal', natal: true }] : []),
    { href: '/suites', label: 'Suítes' },
    { href: '/experiencia', label: 'A experiência' },
    { href: '/cafe-da-manha', label: 'Café da manhã' },
    { href: '/lua-de-mel', label: 'Lua de mel' },
    { href: '/blog', label: 'Guia de Brotas' },
    { href: '/localizacao', label: 'Localização' },
  ];
}
