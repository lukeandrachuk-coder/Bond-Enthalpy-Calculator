# Bond Enthalpy Calculator

A responsive, browser-based calculator for estimating reaction enthalpy from average bond enthalpies.

## Use the calculator

1. Add each reactant bond under **Bonds broken**.
2. Enter the number of each bond and its average bond enthalpy in kJ/mol.
3. Add each product bond under **Bonds formed**.
4. Read the estimated reaction enthalpy:

   **ΔH = Σ(bond enthalpies broken) − Σ(bond enthalpies formed)**

A negative result indicates an exothermic estimate; a positive result indicates an endothermic estimate. A methane combustion example is included.

## Run locally

No installation or build step is needed. Download the repository and open `index.html` in a modern browser.

## Deploy with GitHub Pages

1. Open **Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. The workflow in `.github/workflows/pages.yml` publishes the site whenever changes are pushed to `main`.
4. Website URL: https://lukeandrachuk-coder.github.io/Bond-Enthalpy-Calculator/

## Accuracy

Bond enthalpies are average gas-phase values and vary with molecular environment. This calculator provides an estimate, not an exact experimental enthalpy. Use values and significant figures appropriate to your course or reference source.

## Project files

- `index.html` — page structure
- `styles.css` — responsive styling
- `app.js` — calculation logic and reference values
- `.github/workflows/pages.yml` — GitHub Pages deployment workflow

## License

MIT
