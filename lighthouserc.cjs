// Lighthouse CI: mede a home e os seis estudos de caso (perfil mobile, laboratório) a partir do build estático.
// Os relatórios ficam em .lighthouseci/ e o CI guarda como artefato; nada é enviado para fora.
module.exports = {
  ci: {
    collect: {
      staticDistDir: "./dist",
      isSinglePageApplication: true,
      url: [
        "/",
        "/estudo-de-caso/agregador-de-vagas",
        "/estudo-de-caso/sistema-interno",
        "/estudo-de-caso/clareza-no-voto",
        "/estudo-de-caso/databola",
        "/estudo-de-caso/segundo-cerebro",
        "/estudo-de-caso/hipotese-de-riemann",
      ],
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        "largest-contentful-paint": ["error", { maxNumericValue: 4000, aggregationMethod: "median-run" }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1, aggregationMethod: "median-run" }],
        "total-blocking-time": ["warn", { maxNumericValue: 300, aggregationMethod: "median-run" }],
        "categories:accessibility": ["error", { minScore: 0.9 }],
        "categories:performance": ["warn", { minScore: 0.8 }],
      },
    },
    upload: { target: "filesystem", outputDir: ".lighthouseci/relatorios" },
  },
};
