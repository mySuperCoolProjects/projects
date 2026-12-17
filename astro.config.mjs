// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  build: {
    assets: 'static'
  },
  //Deploy normal repo
  base: import.meta.env.DEV ? undefined : '/projects/',
  site: import.meta.env.DEV
    ? 'http://localhost:4321/'
    : 'https://mySuperCoolProjects.github.io/projects/'

  //Localhost
  // site: 'http://localhost:4321/'
});
