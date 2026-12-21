import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';

const eslintConfig = [
  {
    ignores: ['.next/**', 'node_modules/**', 'mobile/**', 'backend/**'],
  },
  ...nextCoreWebVitals,
];

export default eslintConfig;
