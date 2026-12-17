export const $ = (el: string) => document.querySelector(el);
export const $$ = (el: string) => document.querySelectorAll(el);

export function baseUrl(path: string) {
  return new URL(path.replace(/^\/+/, ''), import.meta.env.SITE).toString();
}

export function generateData({ start, end }: { start: number; end: number }) {
  return Array.from({ length: end - start + 1 }, (_, i) => {
    const n = i + start;
    return {
      href: `https://github.com/mySuperCoolProjects/repo-${n}`,
      style: `--bg-img: url(${baseUrl(
        `assets/${start}-${end}/repo-${n}.avif`
      )})`,
      item: n
    };
  });
}


export function generateStaticPaths({
  initStart = 1,
  endRepo = 400,
  blockSize = 100
}) {
  const paths = [];

  for (let start = initStart; start <= endRepo; start += blockSize) {
    const end = Math.min(start + blockSize - 1, endRepo);
    paths.push({ params: { start, end } });
  }

  return paths;
}
