# Adaptive Optics Lab

An interactive educational adaptive-optics demo built with React, Vite and Canvas. It visualizes a time-varying atmospheric phase screen, a simplified Shack–Hartmann spot/slope view, proportional deformable-mirror correction, and performance metrics.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## GitHub Pages deployment

This repository is configured for GitHub Pages at the project path `/AdaptiveOptics3/`.

1. Push changes to the `main` branch.
2. Open **Settings → Pages** in the repository.
3. Set **Build and deployment → Source** to **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` builds and deploys the site automatically.
5. Check the **Actions** tab for deployment status.

Expected URL: https://yjh31415.github.io/AdaptiveOptics3/

## Model scope

This first version is an educational visualization, not a validated physical-optics solver. The phase screen is a deterministic animated synthetic model. The correction uses a proportional phase estimate rather than reconstructing phase from measured Shack–Hartmann slopes and solving for physical mirror actuator commands. The displayed Strehl value uses the Maréchal approximation with residual phase RMS in radians.

Planned extensions:
- Zernike-mode aberration controls
- Shack–Hartmann centroid extraction and least-squares phase reconstruction
- Deformable-mirror actuator influence functions
- Fourier-optics PSF and image-quality comparison
- Calibration, noise and latency controls
