/* ==========================================================================
   cdfoley.com — site.js
   Load in <head> without defer: sets the theme before first paint, then on
   DOMContentLoaded injects the shared header/footer, renders KaTeX (if the
   page loaded it), builds article TOCs, and renders tool/article listings.
   The TOOLS and ARTICLES registries below are the single source of truth for
   the tools hub, the learn hub, related links, and the footer.
   ========================================================================== */
(function () {
    'use strict';

    /* ── Theme (runs immediately) ───────────────────────────────────────── */
    var root = document.documentElement;
    try {
        var saved = localStorage.getItem('theme');
        if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
    } catch (e) { /* storage unavailable */ }

    function currentTheme() {
        if (root.dataset.theme) return root.dataset.theme;
        return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    function toggleTheme() {
        var next = currentTheme() === 'dark' ? 'light' : 'dark';
        root.dataset.theme = next;
        try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
        document.dispatchEvent(new CustomEvent('themechange', { detail: next }));
    }

    /* ── Registries ─────────────────────────────────────────────────────── */
    var CATEGORIES = [
        { id: 'photon',  title: 'Photon Energy & Spectroscopy', blurb: 'Energy-unit conversion, photon flux, blackbody emission, line broadening, spectrometer design, and pulse duration and bandwidth.' },
        { id: 'beam',    title: 'Optics & Glazing',             blurb: 'Focusing, propagation, beam expansion, scan lenses, apertures, Fresnel reflection, and window glazing performance.' },
        { id: 'process', title: 'Laser Processing',             blurb: 'Pulse energy, fluence, overlap, ablation, damage thresholds, and heat accumulation.' },
        { id: 'vacuum',  title: 'Vacuum Technology',            blurb: 'Pressure units, gas kinetics, conductance, pump-down estimates, and outgassing.' },
        { id: 'particles', title: 'Charged Particles & Plasma', blurb: 'Ion and electron time of flight, cyclotron motion, plasma parameters, and stopping power and range in matter.' },
        { id: 'vision',  title: 'Vision, Imaging & Color',      blurb: 'Camera and lens selection, field of view, motion blur, color spaces, and color measurement.' },
        { id: 'quality', title: 'Quality & Manufacturing',      blurb: 'Process capability, control charts, sigma level, OEE, and takt time.' }
    ];

    var TOOLS = [
        // Photon energy & spectroscopy
        { slug: 'energy-converter',      cat: 'photon',  title: 'Energy & Wavelength Converter',  desc: 'Convert between nm, cm⁻¹, eV, Hartree, kJ/mol, kcal/mol, K, Hz, and J. Every field is live.', keys: 'hartree wavenumber wave number electronvolt electron volt rydberg frequency photon energy units spectroscopy nm to ev cm-1 wavelength kj/mol kcal/mol joule kelvin' },
        { slug: 'photon-flux',           cat: 'photon',  title: 'Photon Energy & Flux',           desc: 'Photons per second and per pulse from optical power, pulse energy, and wavelength.', keys: 'photon count photons per second quantum efficiency detector flux energy pulse photocurrent responsivity laser' },
        { slug: 'blackbody',             cat: 'photon',  title: 'Blackbody Radiation',            desc: 'Planck spectrum, Wien peak, Stefan–Boltzmann exitance, and in-band power fraction.', keys: 'planck wien stefan boltzmann plasma temperature emission spectrum radiance plancks law displacement stefan-boltzmann spectral emissivity gray body grey greybody graybody thermal radiation radiant exitance photon wavenumber band fraction color colour correlated illuminant tungsten filament lamp cosmic microwave background cmb' },
        { slug: 'doppler-broadening',    cat: 'photon',  title: 'Spectral Line Broadening',       desc: 'Doppler (Gaussian) and natural (Lorentzian) linewidths and the Voigt FWHM, with line profiles on a linear or log scale.', keys: 'doppler natural linewidth line width voigt temperature lifetime plasma spectroscopy broadening fwhm lorentzian gaussian profile stark pressure broadening instrument function slit function air vacuum wavelength lyman balmer h-alpha sodium d line rubidium cesium mercury atomic weight isotope log scale wings' },
        { slug: 'pulse-bandwidth',       cat: 'photon',  title: 'Pulse Duration & Bandwidth',     desc: 'Transform-limited bandwidth or duration, the measured time-bandwidth product and chirp, and dispersive broadening in glass from Sellmeier data.', keys: 'time-bandwidth product time bandwidth product transform limited transform-limited fourier limit bandwidth limited chirp chirped pulse gdd group delay dispersion gvd group velocity dispersion sellmeier pulse compression pulse stretching femtosecond picosecond nanosecond pulse width pulse duration fwhm linewidth bandwidth nm thz ghz cm-1 wavenumber mev mode locking mode-locked q-switch q-switched cpa chirped pulse amplification opcpa injection seeding seeded single longitudinal mode slm gain bandwidth gain narrowing hollow fiber compression self-phase modulation few-cycle optical cycles coherence length fused silica bk7 sapphire caf2 mgf2 yag kdp bbo air ti:sapphire yb:yag nd:yag dye laser excimer rempi lif spectral resolution' },
        { slug: 'rempi-schemes',         cat: 'photon',  title: 'REMPI Scheme Planner',           desc: 'n+m REMPI schemes for atoms and small molecules: resonance wavelengths from NIST ASD levels, ionization margin, photoelectron energy, and a level diagram.', keys: 'rempi resonance enhanced multiphoton ionization resonant two-photon ionization r2pi 1+1 2+1 2+1 prime 3+1 two-color scheme planner resonance wavelength vacuum air wavelength peck reeder ciddor ionization energy ionization limit intermediate level rydberg state two-photon selection rules parity nist asd atomic energy levels hydrogen deuterium lyman alpha 243 nm 205 nm oxygen 226 nm nitrogen 211 nm carbon sulfur chlorine bromine iodine krypton xenon argon neon helium fluorine mercury sodium potassium rubidium cesium nitric oxide no co h2 oh hydroxyl ch3 methyl radical nh3 ammonia o2 hcl h2o water photoelectron kinetic energy vmi velocity map imaging calibration time of flight mass spectrometry doppler shift doppler-free fine structure spin-orbit dye laser lambdachrome nd:yag harmonics 266 355 532 ti:sapphire opo frequency doubling mixing bbo kdp photodissociation photofragment detection' },
        { slug: 'grating-equation',      cat: 'photon',  title: 'Diffraction Grating & Spectrometer', desc: 'Diffraction angle, dispersion, resolving power, and the bandpass for equal slits, including the slit-image magnification.', keys: 'grating equation spectrometer monochromator czerny turner dispersion resolution littrow blaze diffraction calculator linear resolving power bandpass free spectral range groove density lines per mm order sorting anamorphic magnification slit image deviation angle constant deviation horiba ebert echelle anomaly sign convention air wavelength' },
        // Gaussian beams & optics
        { slug: 'focused-spot',          cat: 'beam',    title: 'Focused Spot Size',              desc: 'Focused 1/e² diameter from wavelength, focal length, input beam, M², and aperture truncation.', keys: 'beam waist spot diameter focus gaussian m2 beam quality truncation apodization laser size focused calculator diffraction limited' },
        { slug: 'gaussian-beam',         cat: 'beam',    title: 'Gaussian Beam Propagation',      desc: 'Rayleigh range, beam radius, wavefront curvature, Gouy phase, and divergence vs. distance.', keys: 'rayleigh range depth of focus divergence propagation w(z) gouy gaussian beam calculator waist radius laser m2 beam quality bpp beam parameter product dof' },
        { slug: 'beam-expander',         cat: 'beam',    title: 'Beam Expander',                  desc: 'Output diameter and divergence for Galilean or Keplerian expanders, and the effect on spot size.', keys: 'telescope galilean keplerian magnification collimation beam expander lens spacing laser collimator m2' },
        { slug: 'f-theta-lens',          cat: 'beam',    title: 'F-Theta Scan Lens',              desc: 'Scan field, spot size, and depth of focus for galvanometer scanning systems.', keys: 'galvo scanner scan field telecentric marking f-theta ftheta lens spot size resolution angle laser corner diagonal optical mechanical telecentricity scan head' },
        { slug: 'aperture-transmission', cat: 'beam',    title: 'Gaussian Beam Clipping',         desc: 'Power transmitted through a circular aperture, slit, or past a knife edge, and the size needed for a target throughput.', keys: 'aperture iris clipping truncation transmission pinhole gaussian beam slit knife edge profile spatial filter laser 10-90 16-84 d4sigma clip level diffraction ripple' },
        { slug: 'fresnel-equations',     cat: 'beam',    title: 'Fresnel Reflection & Brewster Angle', desc: 's- and p-polarized reflectance vs. angle, Brewster angle, and total internal reflection.', keys: 'fresnel reflectance brewster critical angle snell refraction polarization total internal reflection tir loss s p evanescent refractive index germanium silicon znse sapphire window' },
        { slug: 'glazing-performance',   cat: 'beam',    title: 'Glazing Performance Calculator', desc: 'U-factor and R-value in SI and US units, SHGC, visible and solar transmittance, reflectance, and color for single, double, triple, and vacuum glazing with low-e coatings, plus a U-factor to R-value converter.', keys: 'window glass glazing igu insulating low-e coating u-factor u-value ufactor uvalue r-value rvalue r value rsi u to r r to u u-factor to r-value r-value to u-factor thermal resistance thermal transmittance w/m2k w/m2.k btu/h.ft2.f btu/hr.ft2.f m2k/w m2.k/w h.ft2.f/btu hr.ft2.f/btu shgc solar heat gain visible transmittance vt argon krypton vacuum vig nfrc lbnl window calculator', featured: true },
        { slug: 'low-e-sheet-resistance', cat: 'beam',   title: 'Low-E Sheet Resistance & Emissivity', desc: 'Ohms per square to normal and hemispherical emissivity, silver thickness, RF attenuation, and the U-factor and R-value of a double-glazed unit, with typical values for each low-e coating family.', keys: 'sheet resistance ohms per square ohm/sq ohms/sq low-e emissivity hemispherical emissivity corrected emissivity normal emissivity nfrc 301 en 12898 iso 10292 silver thickness thin film resistivity ito fto tin oxide four point probe eddy current emissometer rf shielding radio attenuation cell signal coating u-factor u-value ufactor r-value rvalue r value rsi u to r u-factor to r-value thermal resistance w/m2k w/m2.k btu/h.ft2.f m2k/w m2.k/w h.ft2.f/btu calculator', featured: true },
        { slug: 'optical-density',       cat: 'beam',    title: 'Optical Density & Attenuation',  desc: 'Convert between OD, transmittance, dB, and percent blocked, stack ND filters, and find the OD needed for a target power.', keys: 'od transmission attenuation neutral density filter db absorbance optical calculator nd to laser inconel eyewear mpe en 207' },
        // Laser processing
        { slug: 'pulse-energy',          cat: 'process', title: 'Pulse Energy & Peak Power',      desc: 'Interconvert average power, repetition rate, pulse energy, peak power, and duty cycle.', keys: 'pulse energy peak power duty cycle repetition rate average power calculator sech2 gaussian laser' },
        { slug: 'fluence',               cat: 'process', title: 'Fluence & Irradiance',           desc: 'Peak and average fluence, peak irradiance, and the diameter above an ablation threshold for Gaussian and top-hat spots.', keys: 'fluence irradiance intensity energy density power density laser peak j/cm2 w/cm2' },
        { slug: 'pulse-overlap',         cat: 'process', title: 'Pulse & Hatch Overlap',          desc: 'Pulse-to-pulse and line-to-line overlap, pulses per spot, and area coverage rate for scanning.', keys: 'overlap scan speed hatch pitch pulses per spot scribing marking pulse calculator distance rep rate laser' },
        { slug: 'ablation-depth',        cat: 'process', title: 'Ablation Threshold & Depth',     desc: 'Logarithmic ablation model, threshold from crater diameters (Liu method), and incubation.', keys: 'ablation threshold depth liu method incubation penetration depth rate d2 crater diameter fluence laser calculator' },
        { slug: 'lidt',                  cat: 'process', title: 'Damage Threshold (LIDT) Scaling',desc: 'Scale a laser-induced damage threshold to your pulse duration and wavelength, and check the margin at your fluence or CW power density.', keys: 'lidt damage threshold optics coating scaling laser induced pulse duration' },
        { slug: 'thermal-diffusion',     cat: 'process', title: 'Thermal Diffusion & Heat Accumulation', desc: 'Thermal diffusion length, heat-affected zone estimates, and the repetition rate where heat builds up.', keys: 'thermal diffusivity diffusion length heat affected zone haz accumulation laser pulsed' },
        // Vacuum
        { slug: 'pressure-converter',    cat: 'vacuum',  title: 'Pressure Unit Converter',        desc: 'Pa, mbar, Torr, mTorr, atm, psi, bar, and inHg, with the vacuum regime for each value.', keys: 'pressure torr mbar pascal atm psi vacuum units to pa mtorr mmhg inhg kpa bar converter iso 3529 vacuum ranges gauge selection' },
        { slug: 'mean-free-path',        cat: 'vacuum',  title: 'Mean Free Path & Gas Kinetics',  desc: 'Mean free path, Knudsen number, flow regime, number density, impingement rate, and monolayer time.', keys: 'mean free path knudsen flow regime molecular viscous number density monolayer calculator gas kinetics collision diameter kennard sticking coefficient impingement rate' },
        { slug: 'pumpdown',              cat: 'vacuum',  title: 'Conductance & Pump-Down Time',   desc: 'Line conductance from viscous to molecular flow, effective pumping speed, pump-down time, and the ultimate pressure set by outgassing and the pump.', keys: 'conductance pumping speed pump down time effective speed tube orifice calculator vacuum pumpdown outgassing base pressure ultimate pressure knudsen transitional' },
        { slug: 'outgassing',            cat: 'vacuum',  title: 'Outgassing Database & Gas Load', desc: 'Search all 13,582 NASA ASTM E595 results (TML, CVCM, WVR), and estimate the outgassing gas load, base pressure, and pump-down tail of a vacuum chamber.', keys: 'outgassing nasa outgassing database astm e595 tml cvcm wvr rml total mass loss collected volatile condensable materials water vapor regained low outgassing materials spacecraft materials ecss-q-st-70-02 vacuum compatible materials specific outgassing rate gas load base pressure bake-out bakeout viton fkm o-ring peek kapton vespel ptfe stainless steel aluminum copper 1/t' },
        // Charged particles & plasma
        { slug: 'ion-time-of-flight',    cat: 'particles', title: 'Ion Time of Flight',           desc: 'Ion and electron speed and flight time from voltage, m/z, and drift length, relativistic and classical, with a Wiley–McLaren source, space focus, and mass resolution.', keys: 'time of flight tof mass spectrometry mass spectrometer flight time ion velocity electron velocity m/z mass to charge accelerating voltage drift tube wiley mclaren two stage source space focus focusing turnaround time mass resolution resolving power relativistic kinetic energy keV' },
        { slug: 'cyclotron-radius',      cat: 'particles', title: 'Cyclotron Radius & Frequency', desc: 'Larmor radius, cyclotron frequency and period, magnetic rigidity Bρ, and helix pitch for ions and electrons at any energy, plus the ICR frequency for an m/z.', keys: 'cyclotron radius larmor radius gyroradius gyro radius cyclotron frequency gyrofrequency magnetic rigidity b rho brho bending radius magnet ion cyclotron resonance icr ft-icr penning trap pitch angle helix relativistic proton electron tesla gauss momentum mev/c' },
        { slug: 'plasma-parameters',     cat: 'particles', title: 'Plasma Parameters',            desc: 'Debye length, plasma frequencies, particles per Debye sphere, collision rates and mean free paths, gyrofrequencies, and the ECR resonance field for a microwave frequency.', keys: 'plasma parameters debye length plasma frequency electron plasma frequency ion plasma frequency plasma parameter coulomb logarithm collision frequency electron ion collision electron neutral collision mean free path gyrofrequency cyclotron frequency larmor radius ecr electron cyclotron resonance 2.45 ghz 28 ghz cutoff density critical density plasma beta nrl formulary' },
        { slug: 'stopping-power',        cat: 'particles', title: 'Stopping Power & Range',       desc: 'Proton, alpha, and electron stopping power and CSDA range in 35 common materials, interpolated from the NIST PSTAR, ASTAR, and ESTAR tables, with energy left after a layer and dose from fluence.', keys: 'stopping power range csda range projected range pstar astar estar nist bragg peak proton range alpha range electron range energy loss de/dx linear energy transfer let mass stopping power mev cm2/g water silicon aluminum kapton mylar foil thickness degrader dose fluence gray' },
        // Machine vision
        { slug: 'vision-system-configurator', cat: 'vision', title: 'Vision System Configurator', desc: 'Pick a sensor and lens for your field of view and defect size, see the setup drawn, and check depth of field, motion blur, bandwidth, and lighting.', keys: 'camera sensor lens configurator sony imx onsemi gpixel pregius working distance pixel size lighting interface gige usb3 coaxpress machine vision selection', featured: true },
        { slug: 'machine-vision-lens',   cat: 'vision',  title: 'Machine Vision Lens Selection',  desc: 'Magnification, field of view, depth of field, pixel resolution, and smallest detectable defect.', keys: 'fov field of view magnification depth of field dof focal length sensor resolution pixel size camera lens calculator working distance' },
        { slug: 'color-converter',       cat: 'vision',  title: 'Color Converter & Color Measurement', desc: 'HEX, RGB, HSV, HSL, CMYK, XYZ, xyY, CIELAB, and LCh conversions, ΔE00 and ΔE*ab, spectra to color, and how cameras and spectrophotometers measure color.', keys: 'color colour hex rgb srgb hsv hsl cmyk cielab lab lch xyz xyy delta e 2000 ΔE2000 ciede2000 de2000 de00 chromaticity spectrophotometer camera low-e coating color measurement color difference calculator', featured: true },
        { slug: 'motion-blur',           cat: 'vision',  title: 'Motion Blur & Exposure',         desc: 'Maximum exposure or strobe time for a moving part, blur at a given exposure, and the frame or line-scan rate for a conveyor.', keys: 'motion blur exposure strobe conveyor line scan speed time calculator rate frame' },
        // Quality & manufacturing
        { slug: 'process-capability',    cat: 'quality', title: 'Process Capability (Cp, Cpk)',   desc: 'Cp, Cpk, Pp, Ppk, Cpm, and expected PPM from raw data or summary statistics, with a histogram, probability plot, and normality test.', keys: 'cpk ppk cp pp capability spc six sigma ppm specification calculator process index cpm z.bench anderson darling normality probability plot pooled standard deviation sbar rbar c4 d2 cw cwk aiag vda ppap bissell confidence interval' },
        { slug: 'control-chart',         cat: 'quality', title: 'Control Chart Limits',           desc: 'X̄–R, X̄–S, and I–MR control limits from your data, with out-of-control points and run-rule signals flagged.', keys: 'control chart spc xbar r s individuals moving range ucl lcl western electric nelson run rules zone trend arl average run length phase i phase ii shewhart xmr limits calculator x-bar i-mr' },
        { slug: 'sigma-level',           cat: 'quality', title: 'DPMO, Yield & Sigma Level',      desc: 'Convert between defects per million, yield, and sigma level, with or without the 1.5σ shift, and compute first-pass and rolled throughput yield.', keys: 'dpmo sigma level yield rolled throughput rty six sigma defects calculator dpu dpo first pass yield fpy 1.5 sigma shift z score normalized yield tdpu rule of three zero defects poisson yield' },
        { slug: 'oee-takt',              cat: 'quality', title: 'OEE & Takt Time',                desc: 'Overall equipment effectiveness from availability, performance, and quality, plus takt time, minimum stations, and line balance.', keys: 'oee takt time cycle time availability performance quality lean overall equipment effectiveness line balancing six big losses tpm teep utilization planned cycle time operator balance chart yamazumi balance delay iso 22400 semi e79' }
    ];

    var ARTICLES = [
        { slug: 'gaussian-beam-optics',     title: 'Gaussian Beam Optics for Engineers',          desc: 'Waist, Rayleigh range, M², apertures, and how to choose a lens and beam size for the spot you need.', topic: 'Optics', mins: 10 },
        { slug: 'laser-ablation-process-windows', title: 'Laser Ablation Process Windows',       desc: 'Threshold fluence, incubation, pulse overlap, heat accumulation, and designed experiments for a robust ablation process.', topic: 'Laser processing', mins: 14 },
        { slug: 'vacuum-fundamentals',      title: 'Vacuum Fundamentals',                          desc: 'Pressure ranges, gas kinetics, conductance, outgassing, leaks, and why a bigger pump rarely fixes a slow pump-down.', topic: 'Vacuum', mins: 14 },
        { slug: 'spc-for-laser-processes',  title: 'SPC and Process Capability in Production',     desc: 'Control charts, run rules, Cpk, and measurement systems for a high-yield laser process.', topic: 'Quality', mins: 13 },
        { slug: 'machine-vision-optics',    title: 'Machine Vision Optics for Inspection',         desc: 'Resolution, contrast, depth of field, telecentric lenses, lighting, and validation for detecting small defects.', topic: 'Imaging', mins: 12 },
        { slug: 'spectroscopic-units',      title: 'Energy Units in Spectroscopy',                 desc: 'Which energy unit for which job, why spectroscopists use wavenumbers, and how to convert line positions and widths.', topic: 'Spectroscopy', mins: 8 }
    ];

    var CONTACT = {
        email: 'foley.photon@gmail.com',
        linkedin: 'https://www.linkedin.com/in/cdfoley',
        scholar: 'https://scholar.google.com/citations?hl=en&user=vwZJ8iIAAAAJ'
    };

    /* ── Tool graphics ──────────────────────────────────────────────────── */
    // One line-art schematic per tool, drawn only with the .ft-* classes in site.css so it follows the theme:
    // slug -> [viewBox, inner SVG markup]. A tool lives at /tools/<slug>/, a beta tool at /beta/<slug>/.
    // This is the only copy: the home page cards, the tools catalog, the beta index and the page heads all read it.
    var ART = {
        // Photon energy & spectroscopy
        'energy-converter': ['0 0 160 64', '<path class="ft-sp1" d="M8 32L10.5 25.9L12 23.3L13.5 22.1L14 22L15 22.3L16 23.3L17.5 25.9L22 37L23.5 39.9L25 41.7L26 42L26.5 41.9L28 40.7L29.5 38.1L34 27L35.5 24.1L37 22.3L38 22L38.5 22.1L40 23.3L41.5 25.9L46 37L47.5 39.9L49 41.7L50 42L50.5 41.9L52 40.7L53.5 38.1L59 24.9L60.5 22.8L62 22L63.5 22.8L65 24.9L70.5 38.1L72 40.7L73 41.7L74 42L74.5 41.9L76 40.7L77.5 38.1L80 32"/><path class="ft-arrow" d="M17 12H35"/><path class="ft-arrowhead" d="M19 9L14 12L19 15ZM33 15L38 12L33 9Z"/><text class="ft-label" x="22" y="9">λ</text><path class="ft-arrow" d="M88 32H100"/><path class="ft-arrowhead" d="M99 28L106 32L99 36ZM89 28L82 32L89 36Z"/><path class="ft-level" d="M114 54H150"/><path class="ft-level" d="M114 12H150"/><path class="ft-arrow" d="M126 54V22"/><path class="ft-arrowhead" d="M121 23L126 13L131 23Z"/><text class="ft-label" x="132" y="38">E</text>'],
        'photon-flux': ['0 0 160 64', '<rect class="ft-cam" x="6" y="22" width="26" height="20" rx="3"/><path class="ft-laser" d="M32 32H108"/><circle class="ft-dot" cx="42" cy="32" r="2.6"/><circle class="ft-dot" cx="54" cy="32" r="2.6"/><circle class="ft-dot" cx="66" cy="32" r="2.6"/><circle class="ft-dot" cx="78" cy="32" r="2.6"/><circle class="ft-dot" cx="90" cy="32" r="2.6"/><text class="ft-label" x="56" y="22">hν</text><rect class="ft-part" x="108" y="16" width="8" height="32" rx="1"/><text class="ft-label" x="106" y="61">η</text><path class="ft-arrow" d="M116 32H140"/><path class="ft-arrowhead" d="M141 36L148 32L141 28Z"/><text class="ft-label" x="126" y="25">i</text>'],
        'blackbody': ['0 0 160 64', '<path class="ft-axis" d="M14 4V54H154"/><path class="ft-grid ft-dash" fill="none" d="M51.2 8L52.9 15.7L54.9 23.1L56.8 28.8L59.1 33.9L61.8 38.3L64.4 41.6L67.3 44.4L71 46.8"/><path class="ft-sp2" d="M14 54L26.4 53.9L31.9 53.4L36.8 52.1L47.8 47.9L53.3 46.1L59.5 44.9L66.4 44.5L72 44.6L78.9 45.1L106.5 48.2L121.6 49.7L152 51.6"/><path class="ft-sp3" d="M14 54L23.7 53.8L26.4 53.3L28.5 52.4L30.6 51.2L32.6 49.4L41.6 40.2L46.4 36.1L49.2 34.5L51.9 33.3L54.7 32.7L57.5 32.4L62.3 32.6L67.8 33.7L94 41.6L102.3 43.7L110.6 45.5L119.6 47L129.2 48.4L152 50.5"/><path class="ft-sp1" d="M14 54L19.5 53.9L21.6 53.6L23.7 52.6L25.7 50.5L27.1 48.3L29.2 44.1L36.8 24.7L38.8 20L40.9 16.1L43 12.9L45.7 10.1L48.5 8.5L51.3 8L54.7 8.6L58.9 10.6L63.7 13.9L77.5 24.6L83.7 28.9L92.7 34.2L101.6 38.3L112 41.9L123.7 45L136.8 47.3L152 49.2"/><text class="ft-label" x="24" y="16">T</text><text class="ft-label" x="146" y="63">λ</text>'],
        'doppler-broadening': ['0 0 160 64', '<path class="ft-axis" d="M8 54H152"/><path class="ft-fill1" d="M10 54L36.5 54L44.5 53.7L50 52.9L52.5 52L54.5 50.9L56.5 49.4L58.5 47.4L60.5 44.8L62.5 41.5L66 34.3L72.5 19.1L75 14.3L77.5 11.1L79 10.2L80 10L81 10.2L82.5 11.1L85 14.3L87.5 19.1L94 34.3L97.5 41.5L99.5 44.8L101.5 47.4L103.5 49.4L105.5 50.9L107.5 52L110 52.9L115.5 53.7L123.5 54L150 54Z"/><path class="ft-sp2" d="M10 52.5L27 51.5L39 50L44 48.9L48.5 47.6L52 46.2L55.5 44.3L58 42.6L60.5 40.5L64.5 35.8L67 32L69 28.4L76 13.8L78 11L79 10.3L80 10L81 10.3L82 11L84 13.8L91 28.4L93 32L95.5 35.8L99.5 40.5L102 42.6L104.5 44.3L108 46.2L111.5 47.6L116 48.9L121 50L133 51.5L150 52.5"/><path class="ft-sp1" d="M10 54L36.5 54L44.5 53.7L50 52.9L52.5 52L54.5 50.9L56.5 49.4L58.5 47.4L60.5 44.8L62.5 41.5L66 34.3L72.5 19.1L75 14.3L77.5 11.1L79 10.2L80 10L81 10.2L82.5 11.1L85 14.3L87.5 19.1L94 34.3L97.5 41.5L99.5 44.8L101.5 47.4L103.5 49.4L105.5 50.9L107.5 52L110 52.9L115.5 53.7L123.5 54L150 54"/><path class="ft-arrow" d="M71 32H89"/><path class="ft-arrowhead" d="M72 29L67 32L72 35ZM88 35L93 32L88 29Z"/><text class="ft-label" x="96" y="29">Δν</text>'],
        'pulse-bandwidth': ['0 0 160 64', '<path class="ft-axis" d="M8 54H70M90 54H152"/><path class="ft-sp1" d="M8 53C26 53 31 10 39 10C47 10 52 53 70 53"/><path class="ft-sp2" d="M90 53C100 53 108 14 121 14C134 14 142 53 152 53"/><path class="ft-arrow" d="M73 32H87"/><path class="ft-arrowhead" d="M86 28L93 32L86 36ZM74 28L67 32L74 36Z"/><text class="ft-label" x="30" y="62">Δt</text><text class="ft-label" x="112" y="62">Δν</text>'],
        'rempi-schemes': ['0 0 160 64', '<rect class="ft-cont" x="34" y="6" width="92" height="12" rx="2"/><path class="ft-level" d="M34 56H126"/><path class="ft-level" d="M34 36H126"/><path class="ft-arrow" d="M80 56V42M80 36V22"/><path class="ft-arrowhead" d="M75 43L80 34L85 43ZM75 23L80 14L85 23Z"/><circle class="ft-dot" cx="106" cy="12" r="3"/><text class="ft-label" x="134" y="16">e⁻</text><text class="ft-label" x="86" y="50">hν</text><text class="ft-label" x="86" y="31">hν</text>'],
        'grating-equation': ['0 0 160 64', '<rect class="ft-cam" x="34" y="52" width="100" height="8" rx="1"/><path class="ft-level" d="M34 52l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3l5 -3v3"/><path class="ft-grid ft-dash" d="M84 52V2"/><path class="ft-level" d="M51.9 13.7L84 52"/><path class="ft-arrowhead" d="M64.6 34.3L71.8 37.4L70 29.8Z"/><path class="ft-ref" d="M84 52L116.1 13.7"/><path class="ft-sp1" d="M84 52L71.1 3.7"/><path class="ft-sp2" d="M84 52L58.6 8.9"/><text class="ft-label" x="119.1" y="17.7">0</text><text class="ft-label" x="75.1" y="10.7">1</text>'],
        // Optics & glazing
        'focused-spot': ['0 0 160 64', '<path class="ft-fill1" d="M8 18L40 18L71 23.1L91 26.2L104.5 28L114 28.8L121.5 29L129.5 28.6L139 27.6L152 25.8L152 38.2L139 36.4L129.5 35.4L121.5 35L114 35.2L104.5 36L91 37.8L71 40.9L40 46L8 46Z"/><path class="ft-sp1" d="M8 18H40L89 25.9L102.5 27.8L112 28.7L120 29L128.5 28.7L138.5 27.6L152 25.8"/><path class="ft-sp1" d="M8 46H40L89 38.1L102.5 36.2L112 35.3L120 35L128.5 35.3L138.5 36.4L152 38.2"/><ellipse class="ft-lens" cx="40" cy="32" rx="4" ry="20"/><text class="ft-label" x="14" y="36">D</text><path class="ft-arrow" d="M44 58H116"/><path class="ft-arrowhead" d="M45 55L40 58L45 61ZM115 61L120 58L115 55Z"/><text class="ft-label" x="76" y="54">f</text><text class="ft-label" x="113" y="22">w₀</text>'],
        'gaussian-beam': ['0 0 160 64', '<path class="ft-fill1" d="M10 10.4L37 17.6L47 20.1L55.5 22L62.5 23.3L69 24.3L74.5 24.8L80 25L85.5 24.8L91 24.3L97.5 23.3L104.5 22L113 20.1L123 17.6L150 10.4L150 53.6L123 46.4L113 43.9L104.5 42L97.5 40.7L91 39.7L85.5 39.2L80 39L74.5 39.2L69 39.7L62.5 40.7L55.5 42L47 43.9L37 46.4L10 53.6Z"/><path class="ft-grid ft-dash" d="M8 32H152M10 11.6L150 52.4M10 52.4L150 11.6"/><path class="ft-sp1" d="M10 10.4L37 17.6L47 20.1L55.5 22L62.5 23.3L69 24.3L74.5 24.8L80 25L85.5 24.8L91 24.3L97.5 23.3L104.5 22L113 20.1L123 17.6L150 10.4"/><path class="ft-sp1" d="M10 53.6L37 46.4L47 43.9L55.5 42L62.5 40.7L69 39.7L74.5 39.2L80 39L85.5 39.2L91 39.7L97.5 40.7L104.5 42L113 43.9L123 46.4L150 53.6"/><path class="ft-grid" d="M80 39V60M104 41.9V60"/><path class="ft-arrow" d="M83 57H101"/><path class="ft-arrowhead" d="M85 54L80 57L85 60ZM99 60L104 57L99 54Z"/><text class="ft-label" x="84" y="52">z<tspan font-size="8" dy="2">R</tspan></text><path class="ft-arrow" d="M80 32V26"/><text class="ft-label" x="83" y="21">w₀</text><text class="ft-label" x="137" y="27">θ</text>'],
        'beam-expander': ['0 0 160 64', '<path class="ft-fill1" d="M8 26L36 26L56 32L36 38L8 38ZM56 32L100 45.2L152 45.2L152 18.8L100 18.8Z"/><path class="ft-sp1" d="M8 26L36 26L56 32L100 45.2L152 45.2"/><path class="ft-sp1" d="M8 38L36 38L56 32L100 18.8L152 18.8"/><ellipse class="ft-lens" cx="36" cy="32" rx="3.5" ry="10"/><ellipse class="ft-lens" cx="100" cy="32" rx="4" ry="18"/><path class="ft-grid" d="M36 44V62M56 52V62M100 52V62"/><text class="ft-label" x="40" y="62">f₁</text><text class="ft-label" x="72" y="62">f₂</text>'],
        'f-theta-lens': ['0 0 160 64', '<path class="ft-laser" d="M14 62V33"/><path class="ft-ray" d="M14 32L58 45.6L140 56M14 32L58 38.6L140 44M14 32L58 32L140 32M14 32L58 25.4L140 20M14 32L58 18.4L140 8"/><path class="ft-level" d="M8 38L20 26"/><ellipse class="ft-lens" cx="58" cy="32" rx="5" ry="24"/><rect class="ft-part" x="141" y="4" width="4" height="56"/><circle class="ft-dot" cx="140" cy="56" r="2.2"/><circle class="ft-dot" cx="140" cy="44" r="2.2"/><circle class="ft-dot" cx="140" cy="32" r="2.2"/><circle class="ft-dot" cx="140" cy="20" r="2.2"/><circle class="ft-dot" cx="140" cy="8" r="2.2"/><text class="ft-label" x="26" y="15">θ</text><text class="ft-label" x="147" y="23">fθ</text>'],
        'aperture-transmission': ['0 0 160 64', '<path class="ft-fill1" d="M56 35.2L59.5 30.7L67.5 19.5L71.5 14.7L74 12.4L76 11.1L78 10.3L80 10L82 10.3L84 11.1L86 12.4L88.5 14.7L92.5 19.5L100.5 30.7L104 35.2V50H56Z"/><path class="ft-axis" d="M8 50H152"/><path class="ft-level ft-dash" d="M8 50L21 49.9L28.5 49.6L34 49L39 47.8L41.5 46.9L43.5 46L46 44.6L48 43.2L52 39.7L56 35.2"/><path class="ft-level ft-dash" d="M104 35.2L108 39.7L112 43.2L114 44.6L116.5 46L118.5 46.9L121 47.8L126 49L131.5 49.6L139 49.9L152 50"/><path class="ft-sp1" d="M56 35.2L59.5 30.7L67.5 19.5L71.5 14.7L74 12.4L76 11.1L78 10.3L80 10L82 10.3L84 11.1L86 12.4L88.5 14.7L92.5 19.5L100.5 30.7L104 35.2"/><rect class="ft-cam" x="8" y="54" width="48" height="6"/><rect class="ft-cam" x="104" y="54" width="48" height="6"/><path class="ft-grid" d="M56 10V54M104 10V54"/><text class="ft-label" x="76" y="44">T</text>'],
        'fresnel-equations': ['0 0 160 64', '<path class="ft-axis" d="M14 4V54H154"/><path class="ft-grid ft-dash" d="M99.1 54V14"/><path class="ft-sp2" d="M14 52.2L32.1 52L48.8 51.7L63.1 51.2L75.2 50.4L85 49.4L94.1 48.1L102.4 46.5L109.2 44.6L116 42L122 39L127.3 35.6L132.6 31.4L137.2 26.9L141.7 21.3L146.2 14.6L150 8"/><path class="ft-sp1" d="M14 52.2L45.7 52.5L89.6 53.8L100.9 54L107.7 53.8L113 53.3L117.5 52.6L122 51.4L126.6 49.5L128.8 48.2L131.1 46.6L133.4 44.7L134.9 43.1L137.2 40.4L138.7 38.2L141.7 32.9L144.7 25.9L147.7 16.7L150 8"/><circle class="ft-dot" cx="99.1" cy="54" r="2.6"/><text class="ft-label" x="94.1" y="12">θ<tspan font-size="8" dy="2">B</tspan></text><text class="ft-label" x="124" y="27">s</text><text class="ft-label" x="138" y="50">p</text>'],
        'glazing-performance': ['0 0 160 64', '<rect class="ft-glass" x="64" y="4" width="6" height="56"/><rect class="ft-gap" x="70" y="4" width="16" height="56"/><rect class="ft-glass" x="86" y="4" width="6" height="56"/><line class="ft-coat" x1="70" y1="4" x2="70" y2="60"/><path class="ft-ray" d="M14 10L64 28"/><path class="ft-ref" d="M64 28L14 46"/><path class="ft-tr" d="M64 28L70 29.4L86 35.1L92 36.5L150 57.4"/><circle class="ft-sun" cx="10" cy="9" r="5"/>'],
        'low-e-sheet-resistance': ['0 0 160 64', '<rect class="ft-glass" x="6" y="46" width="148" height="12"/><line class="ft-coat" x1="6" y1="45" x2="154" y2="45"/><path class="ft-level" d="M22 43V8H58V43M34 43V27H46V43"/><text class="ft-label" x="36.5" y="23">V</text><text class="ft-label" x="63" y="16">I</text><path class="ft-ray" d="M90 8L112 41"/><path class="ft-ref" d="M112 41L134 8"/><text class="ft-label" x="122" y="40">ε</text>'],
        'optical-density': ['0 0 160 64', '<path class="ft-axis" d="M14 4V54H154"/><path class="ft-grid ft-dash" d="M14 10H152M14 22H152M14 34H152M14 46H152"/><rect class="ft-glass" x="44" y="6" width="6" height="48"/><rect class="ft-glass" x="82" y="6" width="6" height="48"/><rect class="ft-glass" x="120" y="6" width="6" height="48"/><path class="ft-sp1" d="M14 10H47V22H85V34H123V46H152"/><text class="ft-label" x="2" y="14">P</text><text class="ft-label" x="78" y="63">OD</text>'],
        // Laser processing
        'pulse-energy': ['0 0 160 64', '<path class="ft-axis" d="M8 6V54H152"/><path class="ft-ref" d="M8 45.6H152"/><path class="ft-sp1" d="M19 54L21.8 53.7L23.2 53L24.5 51.2L25.5 48.4L27.2 39.4L30.5 14.6L31.2 11.2L32 10L32.8 11.2L33.5 14.6L36.8 39.4L38.5 48.4L39.5 51.2L40.8 53L42.2 53.7L45 54M61 54L63.8 53.7L65.2 53L66.5 51.2L67.5 48.4L69.2 39.4L72.5 14.6L73.2 11.2L74 10L74.8 11.2L75.5 14.6L78.8 39.4L80.5 48.4L81.5 51.2L82.8 53L84.2 53.7L87 54M103 54L105.8 53.7L107.2 53L108.5 51.2L109.5 48.4L111.2 39.4L114.5 14.6L115.2 11.2L116 10L116.8 11.2L117.5 14.6L120.8 39.4L122.5 48.4L123.5 51.2L124.8 53L126.2 53.7L129 54"/><path class="ft-arrow" d="M36 24H70"/><path class="ft-arrowhead" d="M39 20.5L33 24L39 27.5ZM67 20.5L73 24L67 27.5Z"/><text class="ft-label" x="44" y="19">1/f</text><text class="ft-label" x="136" y="41.6">P̄</text>'],
        'fluence': ['0 0 160 64', '<path class="ft-axis" d="M8 54H152"/><path class="ft-fill1" d="M59.4 32L67.5 18.9L72 12.8L74 10.8L76 9.3L78 8.3L80 8L82 8.3L84 9.3L86 10.8L88 12.8L92.5 18.9L100.6 32Z"/><path class="ft-sp1" d="M8 54L23.5 53.8L32 53.1L35.5 52.5L39 51.5L42 50.2L44.5 48.8L47 47L49.5 44.8L54.5 39.1L59 32.6L68 18.1L72 12.8L74 10.8L76 9.3L78 8.3L80 8L82 8.3L84 9.3L86 10.8L88 12.8L92 18.1L101 32.6L105.5 39.1L110 44.3L114.5 48.1L117 49.7L120 51.1L123 52.1L126 52.8L133.5 53.7L146 54"/><path class="ft-ref" d="M8 32H152"/><path class="ft-grid" d="M59.4 32V54M100.6 32V54"/><path class="ft-arrow" d="M63.4 46H96.6"/><path class="ft-arrowhead" d="M64.9 43L59.9 46L64.9 49ZM95.1 43L100.1 46L95.1 49Z"/><text class="ft-label" x="76" y="42">D</text><text class="ft-label" x="124" y="28">F<tspan class="ft-sub" dy="2">th</tspan></text>'],
        'pulse-overlap': ['0 0 160 64', '<circle class="ft-lens" cx="28" cy="17" r="8"/><circle class="ft-lens" cx="39" cy="17" r="8"/><circle class="ft-lens" cx="50" cy="17" r="8"/><circle class="ft-lens" cx="61" cy="17" r="8"/><circle class="ft-lens" cx="72" cy="17" r="8"/><circle class="ft-lens" cx="83" cy="17" r="8"/><circle class="ft-lens" cx="94" cy="17" r="8"/><circle class="ft-lens" cx="105" cy="17" r="8"/><circle class="ft-lens" cx="116" cy="17" r="8"/><circle class="ft-lens" cx="28" cy="33" r="8"/><circle class="ft-lens" cx="39" cy="33" r="8"/><circle class="ft-lens" cx="50" cy="33" r="8"/><circle class="ft-lens" cx="61" cy="33" r="8"/><circle class="ft-lens" cx="72" cy="33" r="8"/><circle class="ft-lens" cx="83" cy="33" r="8"/><circle class="ft-lens" cx="94" cy="33" r="8"/><circle class="ft-lens" cx="105" cy="33" r="8"/><circle class="ft-lens" cx="116" cy="33" r="8"/><g class="ft-dot"><circle cx="28" cy="17" r="1.3"/><circle cx="39" cy="17" r="1.3"/><circle cx="50" cy="17" r="1.3"/><circle cx="61" cy="17" r="1.3"/><circle cx="72" cy="17" r="1.3"/><circle cx="83" cy="17" r="1.3"/><circle cx="94" cy="17" r="1.3"/><circle cx="105" cy="17" r="1.3"/><circle cx="116" cy="17" r="1.3"/><circle cx="28" cy="33" r="1.3"/><circle cx="39" cy="33" r="1.3"/><circle cx="50" cy="33" r="1.3"/><circle cx="61" cy="33" r="1.3"/><circle cx="72" cy="33" r="1.3"/><circle cx="83" cy="33" r="1.3"/><circle cx="94" cy="33" r="1.3"/><circle cx="105" cy="33" r="1.3"/><circle cx="116" cy="33" r="1.3"/></g><path class="ft-arrow" d="M128 17H150"/><path class="ft-arrowhead" d="M149 13.5L155 17L149 20.5Z"/><path class="ft-grid" d="M9 17H28M9 33H28"/><path class="ft-arrow" d="M12 21V29"/><path class="ft-arrowhead" d="M9 22.5L12 17.5L15 22.5ZM9 27.5L12 32.5L15 27.5Z"/><text class="ft-label" x="1" y="29">h</text><path class="ft-grid" d="M61 35V53M72 35V53"/><path class="ft-arrowhead" d="M56 47L61 50L56 53ZM77 47L72 50L77 53Z"/><path class="ft-arrow" d="M53 50H57M76 50H80"/><text class="ft-label" x="76" y="62">Δx</text>'],
        'ablation-depth': ['0 0 160 64', '<path class="ft-axis" d="M14 6V54H152"/><path class="ft-sp1 ft-dash" d="M40 54L58 46.8"/><path class="ft-sp1" d="M58 46.8L146 11.6"/><g class="ft-dot"><circle cx="58" cy="48" r="2.6"/><circle cx="78" cy="37.8" r="2.6"/><circle cx="98" cy="31.6" r="2.6"/><circle cx="118" cy="21.5" r="2.6"/><circle cx="138" cy="15.7" r="2.6"/></g><circle class="ft-feat" cx="40" cy="54" r="3"/><text class="ft-label" x="19" y="14">D²</text><text class="ft-label" x="22" y="62">F<tspan class="ft-sub" dy="2">th</tspan></text><text class="ft-label" x="122" y="64">ln F</text>'],
        'lidt': ['0 0 160 64', '<path class="ft-axis" d="M14 6V54H152"/><path class="ft-grid" d="M46 54V57M78 54V57M110 54V57M142 54V57M11 34H14M11 14H14"/><path class="ft-sp1" d="M18 50L148 9.4"/><path class="ft-grid ft-dash" d="M46 41.2V54M120 18.1V54"/><circle class="ft-feat" cx="46" cy="41.2" r="3"/><circle class="ft-dot" cx="120" cy="18.1" r="3.2"/><text class="ft-label" x="62" y="26">√τ</text><text class="ft-label" x="146" y="64">τ</text><text class="ft-label" x="2" y="12">F</text>'],
        'thermal-diffusion': ['0 0 160 64', '<rect class="ft-cam" x="4" y="22" width="62" height="38" rx="2"/><path class="ft-cont" d="M12 22A20 20 0 0 0 52 22Z"/><path class="ft-fill1" d="M26 22H38V27H26Z"/><path class="ft-laser" d="M32 2V22"/><path class="ft-arrow" d="M32 27V37"/><path class="ft-arrowhead" d="M29 28L32 22.5L35 28ZM29 36L32 41.5L35 36Z"/><text class="ft-label" x="38" y="16">√Dτ</text><path class="ft-axis" d="M76 6V56H154"/><path class="ft-sp2" d="M76 56L80 56L80 34L80.8 38.2L81.5 40.7L82.5 42.8L84 44.8L86 46.4L89 47.9L92 48.9L96 49.8L96 27.8L96.8 32.1L97.5 34.7L98.5 37L100 39.2L102 41L105 42.9L108 44.1L112 45.3L112 23.3L112.8 27.7L113.5 30.3L114.5 32.6L116 34.9L118 36.9L121 38.9L124 40.2L128 41.6L128 19.6L128.8 24L129.5 26.7L130.5 29L132 31.4L134 33.4L137 35.5L140 36.9L144 38.3L144 16.3L145.2 22.7L147 26.8L148 28.2L150 30.3L154 33"/><path class="ft-ref" d="M80 56L96 49.8L112 45.3L128 41.6L144 38.3L154 33"/><text class="ft-label" x="80" y="12">T</text>'],
        // Vacuum
        'pressure-converter': ['0 0 160 64', '<rect class="ft-band" x="8" y="20" width="25.4" height="16" fill-opacity="0.06"/><rect class="ft-band" x="33.4" y="20" width="25.4" height="16" fill-opacity="0.14"/><rect class="ft-band" x="58.8" y="20" width="33.9" height="16" fill-opacity="0.24"/><rect class="ft-band" x="92.7" y="20" width="42.4" height="16" fill-opacity="0.36"/><rect class="ft-band" x="135.1" y="20" width="16.9" height="16" fill-opacity="0.5"/><path class="ft-axis" d="M8 36H152M8 36V41M16.5 36V38.5M24.9 36V38.5M33.4 36V41M41.9 36V38.5M50.4 36V38.5M58.8 36V41M67.3 36V38.5M75.8 36V38.5M84.2 36V38.5M92.7 36V41M101.2 36V38.5M109.6 36V38.5M118.1 36V38.5M126.6 36V38.5M135.1 36V41M143.5 36V38.5M152 36V41"/><path class="ft-laser" d="M75.8 20V36"/><path class="ft-arrowhead" d="M71.3 11L75.8 19L80.3 11Z"/><text class="ft-label" x="82.8" y="16">P</text><text class="ft-label" x="4" y="54">10³</text><text class="ft-label" x="135.1" y="54" text-anchor="middle">10⁻¹²</text>'],
        'mean-free-path': ['0 0 160 64', '<g class="ft-part"><circle cx="16" cy="10" r="3.2"/><circle cx="66" cy="10" r="3.2"/><circle cx="72" cy="54" r="3.2"/><circle cx="118" cy="12" r="3.2"/><circle cx="120" cy="52" r="3.2"/><circle cx="146" cy="12" r="3.2"/><circle cx="10" cy="58" r="3.2"/><circle cx="44" cy="28" r="3.2"/><circle cx="98" cy="36" r="3.2"/><circle cx="150" cy="56" r="3.2"/><circle cx="30" cy="16" r="3.2"/><circle cx="52" cy="44" r="3.2"/><circle cx="86" cy="22" r="3.2"/><circle cx="100" cy="50" r="3.2"/><circle cx="134" cy="30" r="3.2"/></g><path class="ft-sp1" d="M6 42L30 16L52 44L86 22L100 50L134 30L146 36.7"/><path class="ft-dot" d="M152 40L144.2 39.7L147.6 33.5Z"/><circle class="ft-dot" cx="6" cy="42" r="2.8"/><text class="ft-label" x="62" y="28">λ</text>'],
        'pumpdown': ['0 0 160 64', '<path class="ft-axis" d="M14 6V56H152"/><path class="ft-grid" d="M12 16H14M12 26H14M12 36H14M12 46H14"/><path class="ft-ref" d="M14 48H152"/><path class="ft-sp1" d="M16 8L49 28.4L62 36.2L71 40.8L78 43.3L82 44.3L86 44.9L96 45.6L116 46L152 46.5"/><text class="ft-label" x="2" y="12">P</text><text class="ft-label" x="146" y="64">t</text>'],
        'outgassing': ['0 0 160 64', '<path class="ft-axis" d="M14 6V54H152"/><rect class="ft-fill1" x="14" y="30" width="70" height="24"/><path class="ft-ref" d="M84 6V54M14 30H152"/><g class="ft-dot"><circle cx="62.2" cy="42.1" r="1.8"/><circle cx="31" cy="51" r="1.8"/><circle cx="88.4" cy="26.7" r="1.8"/><circle cx="84.9" cy="30.8" r="1.8"/><circle cx="26.6" cy="47" r="1.8"/><circle cx="33.2" cy="47.7" r="1.8"/><circle cx="74.6" cy="34.2" r="1.8"/><circle cx="49.7" cy="38.5" r="1.8"/><circle cx="99.8" cy="31.6" r="1.8"/><circle cx="71.2" cy="31.4" r="1.8"/><circle cx="143.1" cy="20.8" r="1.8"/><circle cx="57.9" cy="41.9" r="1.8"/><circle cx="39.9" cy="48.4" r="1.8"/><circle cx="123.2" cy="19.7" r="1.8"/><circle cx="44.4" cy="35.6" r="1.8"/><circle cx="68.2" cy="30.7" r="1.8"/><circle cx="89.9" cy="29.5" r="1.8"/><circle cx="47.5" cy="42.8" r="1.8"/><circle cx="106.4" cy="17.3" r="1.8"/><circle cx="94.6" cy="28.2" r="1.8"/><circle cx="78.2" cy="28.3" r="1.8"/><circle cx="108.7" cy="31.3" r="1.8"/><circle cx="52.3" cy="33.8" r="1.8"/><circle cx="130.5" cy="10.4" r="1.8"/><circle cx="112.5" cy="15.9" r="1.8"/><circle cx="36.6" cy="51" r="1.8"/></g><text class="ft-label" x="124" y="64">TML</text><text class="ft-label" x="18" y="14">CVCM</text>'],
        // Charged particles & plasma
        'ion-time-of-flight': ['0 0 160 64', '<rect class="ft-cam" x="6" y="12" width="5" height="36" rx="1"/><path class="ft-level ft-dash" d="M24 12V48M38 12V48"/><path class="ft-axis" d="M38 10H146M38 50H146"/><rect class="ft-part" x="146" y="12" width="6" height="36" rx="1"/><path class="ft-grid ft-dash" d="M11 30H146"/><g class="ft-dot"><circle cx="126" cy="23" r="1.8"/><circle cx="126" cy="30" r="1.8"/><circle cx="126" cy="37" r="1.8"/></g><g class="ft-dot"><circle cx="100.2" cy="23" r="2.4"/><circle cx="100.2" cy="30" r="2.4"/><circle cx="100.2" cy="37" r="2.4"/></g><g class="ft-dot"><circle cx="82" cy="23" r="3.0"/><circle cx="82" cy="30" r="3.0"/><circle cx="82" cy="37" r="3.0"/></g><path class="ft-arrow" d="M44 58H84M96 58H140"/><path class="ft-arrowhead" d="M44.5 54.5L38.5 58L44.5 61.5ZM139.5 54.5L145.5 58L139.5 61.5Z"/><text class="ft-label" x="87" y="62">L</text>'],
        'cyclotron-radius': ['0 0 160 64', '<g class="ft-axis"><circle cx="14" cy="14" r="3.2"/><circle cx="14" cy="32" r="3.2"/><circle cx="14" cy="50" r="3.2"/><circle cx="36" cy="14" r="3.2"/><circle cx="36" cy="50" r="3.2"/><circle cx="124" cy="14" r="3.2"/><circle cx="124" cy="50" r="3.2"/><circle cx="146" cy="14" r="3.2"/><circle cx="146" cy="32" r="3.2"/><circle cx="146" cy="50" r="3.2"/></g><g class="ft-dot"><circle cx="14" cy="14" r="1"/><circle cx="14" cy="32" r="1"/><circle cx="14" cy="50" r="1"/><circle cx="36" cy="14" r="1"/><circle cx="36" cy="50" r="1"/><circle cx="124" cy="14" r="1"/><circle cx="124" cy="50" r="1"/><circle cx="146" cy="14" r="1"/><circle cx="146" cy="32" r="1"/><circle cx="146" cy="50" r="1"/></g><circle class="ft-sp1" cx="80" cy="32" r="24"/><path class="ft-arrowhead" d="M100.5 29L104 35L107.5 29ZM52.5 35L56 29L59.5 35Z"/><path class="ft-ref" d="M80 32L59.2 44"/><circle class="ft-axis" cx="80" cy="32" r="1.2"/><path class="ft-arrow" d="M80 8H96"/><path class="ft-arrowhead" d="M96 4.5L102 8L96 11.5Z"/><circle class="ft-dot" cx="80" cy="8" r="3"/><text class="ft-label" x="65" y="35">r</text><text class="ft-label" x="22" y="36">B</text>'],
        'plasma-parameters': ['0 0 160 64', '<circle class="ft-grid ft-dash" cx="80" cy="32" r="22" fill="none"/><g class="ft-part"><circle cx="48.5" cy="7.2" r="2.4"/><circle cx="89.7" cy="56.3" r="2.4"/><circle cx="17.2" cy="34.4" r="2.4"/><circle cx="137.5" cy="10.4" r="2.4"/><circle cx="99.3" cy="13.5" r="2.4"/><circle cx="115.4" cy="39.7" r="2.4"/><circle cx="23.6" cy="15.6" r="2.4"/><circle cx="150.6" cy="40.2" r="2.4"/><circle cx="45.4" cy="51.2" r="2.4"/><circle cx="38" cy="34.3" r="2.4"/><circle cx="74" cy="6.5" r="2.4"/><circle cx="126.2" cy="26.1" r="2.4"/></g><g class="ft-dot"><circle cx="102.8" cy="38.2" r="1.5"/><circle cx="8.2" cy="33.5" r="1.5"/><circle cx="34.2" cy="18.1" r="1.5"/><circle cx="82.8" cy="39.6" r="1.5"/><circle cx="110.8" cy="22" r="1.5"/><circle cx="147.8" cy="50.8" r="1.5"/><circle cx="151.1" cy="26.5" r="1.5"/><circle cx="99.2" cy="47" r="1.5"/><circle cx="34.2" cy="44.5" r="1.5"/><circle cx="54.7" cy="21" r="1.5"/><circle cx="90.7" cy="12.1" r="1.5"/><circle cx="109.7" cy="57" r="1.5"/><circle cx="53.2" cy="59" r="1.5"/><circle cx="71.2" cy="50.3" r="1.5"/><circle cx="10.7" cy="52.1" r="1.5"/><circle cx="123.1" cy="6" r="1.5"/><circle cx="123.2" cy="53.9" r="1.5"/><circle cx="87.4" cy="46.5" r="1.5"/><circle cx="45.8" cy="30.6" r="1.5"/><circle cx="76.5" cy="22.1" r="1.5"/><circle cx="58.6" cy="38.5" r="1.5"/><circle cx="70.6" cy="25.3" r="1.5"/><circle cx="84.3" cy="13.6" r="1.5"/><circle cx="140.9" cy="57.3" r="1.5"/><circle cx="80.8" cy="45.9" r="1.5"/><circle cx="66" cy="15.5" r="1.5"/><circle cx="68.3" cy="33.4" r="1.5"/><circle cx="76.7" cy="57.6" r="1.5"/><circle cx="73.4" cy="16" r="1.5"/><circle cx="89.6" cy="37" r="1.5"/><circle cx="68.9" cy="38.7" r="1.5"/><circle cx="61.2" cy="30.8" r="1.5"/><circle cx="20.4" cy="52.3" r="1.5"/><circle cx="60.1" cy="24.6" r="1.5"/></g><circle class="ft-part" cx="80" cy="32" r="5"/><path class="ft-level" d="M77.4 32H82.6M80 29.4V34.6" style="stroke-width:1.4"/><path class="ft-arrow" d="M86 32H97"/><path class="ft-arrowhead" d="M96 28.5L102 32L96 35.5Z"/><text class="ft-label" x="86" y="25">λ<tspan class="ft-sub" dy="2">D</tspan></text>'],
        'stopping-power': ['0 0 160 64', '<path class="ft-axis" d="M14 6V54H152"/><path class="ft-fill1" d="M14 42.3L48 41.1L72 39.6L90 37.6L98 36.2L104 34.7L108 33.3L112 31.5L115.5 29.3L118.5 26.6L120 24.7L121.5 22.1L123 18.6L126 9.8L127 8.1L127.5 8L128 8.5L128.5 9.6L129.5 14L133 39.9L134 45.6L135 49.5L136 51.8L137.5 53.4L139 53.9L142 54L142 54L14 54Z"/><path class="ft-sp1" d="M14 42.3L48 41.1L72 39.6L90 37.6L98 36.2L104 34.7L108 33.3L112 31.5L115.5 29.3L118.5 26.6L120 24.7L121.5 22.1L123 18.6L126 9.8L127 8.1L127.5 8L128 8.5L128.5 9.6L129.5 14L133 39.9L134 45.6L135 49.5L136 51.8L137.5 53.4L139 53.9L142 54"/><path class="ft-grid" d="M130 54V58"/><text class="ft-label" x="126.5" y="64">R</text><text class="ft-label" x="18" y="12">dE/dx</text>'],
        // Vision, imaging & color
        'vision-system-configurator': ['0 0 160 64', '<rect class="ft-cam" x="8" y="22" width="30" height="22" rx="3"/><rect class="ft-lens" x="38" y="26" width="12" height="14" rx="2"/><polygon class="ft-cone" points="50,33 112,10 112,56"/><rect class="ft-part" x="110" y="12" width="4" height="42"/><g transform="translate(122 14)"><path class="ft-grid" d="M0 0V36M9 0V36M18 0V36M27 0V36M0 0H27M0 9H27M0 18H27M0 27H27M0 36H27"/><circle class="ft-feat" cx="13.5" cy="18" r="7"/></g>'],
        'machine-vision-lens': ['0 0 160 64', '<path class="ft-ref" d="M14 32H156"/><polygon class="ft-cone" points="20,10 96,23 124,40.1 96,41"/><polygon class="ft-cone" points="20,54 96,41 124,23.9 96,23"/><rect class="ft-part" x="16" y="10" width="4" height="44"/><ellipse class="ft-lens" cx="96" cy="32" rx="3.5" ry="11"/><rect class="ft-cam" x="124" y="16" width="28" height="32" rx="3"/><path class="ft-coat" d="M124 23.9V40.1"/><text class="ft-label" x="10" y="32" text-anchor="middle" transform="rotate(-90 10 32)">FOV</text><text class="ft-label" x="96" y="62" text-anchor="middle">f</text>'],
        'color-converter': ['0 0 160 64', '<path class="ft-axis" d="M10 3V60H64"/><path class="ft-fill1" d="M21.5 59.7 L20.3 58.8 L19.5 58 L18.2 56.2 L17.2 54.3 L16 51.2 L14.5 46.8 L13 40.5 L11.6 32.8 L10.5 24.5 L10.3 16.8 L10.9 10.5 L12.6 6.4 L14.9 5 L17.5 5.5 L20.2 6.8 L25.2 10.2 L29.9 14.3 L34.6 18.8 L39.3 23.4 L43.8 27.9 L48 32 L51.4 35.4 L55.6 39.7 L58.5 42.5Z"/><path class="ft-sp1" d="M21.5 59.7 L20.3 58.8 L19.5 58 L18.2 56.2 L17.2 54.3 L16 51.2 L14.5 46.8 L13 40.5 L11.6 32.8 L10.5 24.5 L10.3 16.8 L10.9 10.5 L12.6 6.4 L14.9 5 L17.5 5.5 L20.2 6.8 L25.2 10.2 L29.9 14.3 L34.6 18.8 L39.3 23.4 L43.8 27.9 L48 32 L51.4 35.4 L55.6 39.7 L58.5 42.5Z"/><path class="ft-sp2" d="M52.2 38.2 L29.8 20.4 L19.9 56Z"/><circle class="ft-dot" cx="30.6" cy="38.3" r="2.5"/><path class="ft-grid" d="M84 34H146M114 6V60"/><circle class="ft-feat ft-dash" cx="124" cy="24" r="9"/><path class="ft-level" d="M124 24L130.5 18.5"/><circle class="ft-pt" cx="124" cy="24" r="2.5"/><circle class="ft-dot" cx="130.5" cy="18.5" r="2.5"/><text class="ft-label" x="148" y="38">a*</text><text class="ft-label" x="99" y="14">b*</text><text class="ft-label" x="122" y="50">ΔE</text>'],
        'motion-blur': ['0 0 160 64', '<path class="ft-grid" d="M20 14V54M30 14V54M40 14V54M50 14V54M60 14V54M70 14V54M80 14V54M90 14V54M100 14V54M110 14V54M120 14V54M130 14V54M140 14V54M20 14H140M20 24H140M20 34H140M20 44H140M20 54H140"/><rect class="ft-cont" x="46" y="26" width="60" height="16" rx="8"/><circle class="ft-feat ft-dash" cx="54" cy="34" r="8"/><circle class="ft-feat" cx="98" cy="34" r="8"/><path class="ft-arrow" d="M54 7H92"/><path class="ft-arrowhead" d="M91 3L99 7L91 11Z"/><text class="ft-label" x="104" y="11">v</text>'],
        // Quality & manufacturing
        'process-capability': ['0 0 160 64', '<path class="ft-axis" d="M8 54H152"/><rect class="ft-cont" x="48" y="51.5" width="8" height="2.5"/><rect class="ft-cont" x="56" y="43.4" width="8" height="10.6"/><rect class="ft-cont" x="64" y="23.5" width="8" height="30.5"/><rect class="ft-cont" x="72" y="14" width="8" height="40"/><rect class="ft-cont" x="80" y="27.3" width="8" height="26.7"/><rect class="ft-cont" x="88" y="42" width="8" height="12"/><rect class="ft-cont" x="96" y="51.8" width="8" height="2.2"/><path class="ft-sp1" d="M28 54 30 54 32 54 34 54 36 54 38 54 40 53.9 42 53.9 44 53.8 46 53.6 48 53.2 50 52.6 52 51.8 54 50.4 56 48.6 58 46.1 60 42.9 62 39 64 34.5 66 29.7 68 25 70 20.6 72 17.1 74 14.8 76 14 78 14.8 80 17.1 82 20.6 84 25 86 29.7 88 34.5 90 39 92 42.9 94 46.1 96 48.6 98 50.4 100 51.8 102 52.6 104 53.2 106 53.6 108 53.8 110 53.9 112 53.9 114 54 116 54 118 54 120 54 122 54 124 54"/><path class="ft-laser" d="M34 13V54M126 13V54"/><text class="ft-label" x="34" y="10" text-anchor="middle">LSL</text><text class="ft-label" x="126" y="10" text-anchor="middle">USL</text>'],
        'control-chart': ['0 0 160 64', '<path class="ft-grid" d="M6 32H124"/><path class="ft-level ft-dash" d="M6 12H124M6 52H124"/><path class="ft-ln" d="M10 30 18.4 37.3 26.8 24.7 35.2 33.3 43.6 28 52 41.3 60.4 26 68.8 31.3 77.2 35.3 85.6 21.3 94 5 102.4 29.3 110.8 38.7 119.2 30.7"/><circle class="ft-pt" cx="10" cy="30" r="2"/><circle class="ft-pt" cx="18.4" cy="37.3" r="2"/><circle class="ft-pt" cx="26.8" cy="24.7" r="2"/><circle class="ft-pt" cx="35.2" cy="33.3" r="2"/><circle class="ft-pt" cx="43.6" cy="28" r="2"/><circle class="ft-pt" cx="52" cy="41.3" r="2"/><circle class="ft-pt" cx="60.4" cy="26" r="2"/><circle class="ft-pt" cx="68.8" cy="31.3" r="2"/><circle class="ft-pt" cx="77.2" cy="35.3" r="2"/><circle class="ft-pt" cx="85.6" cy="21.3" r="2"/><circle class="ft-pt" cx="102.4" cy="29.3" r="2"/><circle class="ft-pt" cx="110.8" cy="38.7" r="2"/><circle class="ft-pt" cx="119.2" cy="30.7" r="2"/><circle class="ft-dot" cx="94" cy="5" r="2.4"/><circle class="ft-feat" cx="94" cy="5" r="5"/><text class="ft-label" x="128" y="16">UCL</text><text class="ft-label" x="128" y="56">LCL</text>'],
        'sigma-level': ['0 0 160 64', '<path class="ft-axis" d="M8 54H152"/><path class="ft-tail" d="M96 54 L96 41 L98 44 L100 46.5 L102 48.6 L104 50.2 L106 51.4 L108 52.2 L110 52.9 L112 53.3 L114 53.6 L116 53.7 L118 53.8 L120 53.9 L122 54 L124 54 L126 54 L126 54Z"/><path class="ft-sp1 ft-dash" d="M12 54 14 54 16 54 18 53.9 20 53.8 22 53.7 24 53.6 26 53.3 28 52.9 30 52.2 32 51.4 34 50.2 36 48.6 38 46.5 40 44 42 41 44 37.6 46 33.7 48 29.7 50 25.7 52 22 54 18.7 56 16.2 58 14.6 60 14 62 14.6 64 16.2 66 18.7 68 22 70 25.7 72 29.7 74 33.7 76 37.6 78 41 80 44 82 46.5 84 48.6 86 50.2 88 51.4 90 52.2 92 52.9 94 53.3 96 53.6 98 53.7 100 53.8 102 53.9 104 54 106 54 108 54"/><path class="ft-sp2" d="M30 54 32 54 34 54 36 53.9 38 53.8 40 53.7 42 53.6 44 53.3 46 52.9 48 52.2 50 51.4 52 50.2 54 48.6 56 46.5 58 44 60 41 62 37.6 64 33.7 66 29.7 68 25.7 70 22 72 18.7 74 16.2 76 14.6 78 14 80 14.6 82 16.2 84 18.7 86 22 88 25.7 90 29.7 92 33.7 94 37.6 96 41 98 44 100 46.5 102 48.6 104 50.2 106 51.4 108 52.2 110 52.9 112 53.3 114 53.6 116 53.7 118 53.8 120 53.9 122 54 124 54 126 54"/><path class="ft-laser" d="M24 13V54M96 13V54"/><path class="ft-arrow" d="M60 7H72"/><path class="ft-arrowhead" d="M71 3L78 7L71 11Z"/><text class="ft-label" x="82" y="11">1.5σ</text>'],
        'oee-takt': ['0 0 160 64', '<path class="ft-axis" d="M4 54H70M90 54H152"/><rect class="ft-cont" x="8" y="10" width="11" height="44"/><rect class="ft-cont" x="23" y="14.4" width="11" height="39.6"/><rect class="ft-cont" x="38" y="18.4" width="11" height="35.6"/><rect class="ft-lens" x="53" y="21.9" width="11" height="32.1"/><path class="ft-grid ft-dash" d="M8 10H64"/><text class="ft-label" x="28.5" y="62" text-anchor="middle">A</text><text class="ft-label" x="43.5" y="62" text-anchor="middle">P</text><text class="ft-label" x="58.5" y="62" text-anchor="middle">Q</text><rect class="ft-cont" x="94" y="24" width="10" height="30"/><rect class="ft-cont" x="108" y="18" width="10" height="36"/><rect class="ft-cont" x="122" y="28" width="10" height="26"/><rect class="ft-cont" x="136" y="21" width="10" height="33"/><path class="ft-laser" d="M90 14H152"/><text class="ft-label" x="152" y="10" text-anchor="end">takt</text>'],
        // Beta tools (/beta/<slug>/)
        'ion-optics': ['0 0 420 200', '<line class="ft-ref" x1="10" y1="100" x2="410" y2="100"/><rect class="ft-cam" x="60" y="34" width="86" height="20" rx="3"/><rect class="ft-cam" x="60" y="146" width="86" height="20" rx="3"/><rect class="ft-lens" x="160" y="34" width="86" height="20" rx="3"/><rect class="ft-lens" x="160" y="146" width="86" height="20" rx="3"/><rect class="ft-cam" x="260" y="34" width="86" height="20" rx="3"/><rect class="ft-cam" x="260" y="146" width="86" height="20" rx="3"/><path class="ft-tr" d="M10 72H150C220 72 300 88 392 100M10 86H150C220 86 300 94 392 100M10 114H150C220 114 300 106 392 100M10 128H150C220 128 300 112 392 100"/><rect class="ft-part" x="392" y="60" width="8" height="80"/>'],
        'cross-sections': ['0 0 420 200', '<path class="ft-axis" d="M34 14V170H406"/><path class="ft-grid" d="M34 50H406M34 90H406M34 130H406M110 170V174M190 170V174M270 170V174M350 170V174"/><path class="ft-fill1" d="M34 168C70 160 90 60 130 40C170 20 200 60 240 110C270 148 300 162 406 168V170H34Z"/><path class="ft-sp1" d="M34 168C70 160 90 60 130 40C170 20 200 60 240 110C270 148 300 162 406 168"/><path class="ft-sp2" d="M60 162L80 152L90 122L98 142L108 96L116 128L126 72L134 110L144 58L152 104L164 70L174 118L186 96L198 136L212 124L228 150L250 146L270 158L300 162L340 166"/><path class="ft-sp3" d="M190 168C230 164 262 118 296 110C330 102 362 140 406 164"/><line class="ft-laser" x1="236" y1="22" x2="236" y2="170"/><circle class="ft-dot" cx="236" cy="106" r="4"/><circle class="ft-dot" cx="236" cy="152" r="4"/><text class="ft-label" x="242" y="34">λ</text>'],
        'thermochem': ['0 0 160 64', '<path class="ft-level" d="M14 54H62"/><path class="ft-level" d="M100 30H146"/><path class="ft-level ft-dash" d="M100 14H146"/><path class="ft-ref" d="M62 54C82 54 84 30 100 30"/><path class="ft-arrow" d="M38 54V16"/><path class="ft-arrowhead" d="M33 18L38 7L43 18Z"/><text class="ft-label" x="44" y="30">hν</text><text class="ft-label" x="120" y="44">D₀</text>'],
        'conductance': ['0 0 160 64', '<rect class="ft-cam" x="6" y="8" width="34" height="48" rx="3"/><rect class="ft-gap" x="40" y="24" width="74" height="16"/><path class="ft-level" d="M40 24H115M40 40H115"/><path class="ft-tr" d="M30 30L48 25.5L58 38.5L74 25.5L86 38.5L102 25.5L112 35"/><circle class="ft-dot" cx="18" cy="20" r="2"/><circle class="ft-dot" cx="28" cy="46" r="2"/><circle class="ft-dot" cx="14" cy="40" r="2"/><circle class="ft-dot" cx="30" cy="30" r="2.4"/><circle class="ft-cam" cx="133" cy="32" r="18"/><text class="ft-label" x="133" y="36" text-anchor="middle">S</text><text class="ft-label" x="77" y="18" text-anchor="middle">C</text>']
    };
    ART.glazing = ART['glazing-performance'];   // the open-data beta of the same calculator
    var BETA_ART = ['ion-optics', 'cross-sections', 'thermochem', 'conductance', 'glazing'];

    /* ── Icons ──────────────────────────────────────────────────────────── */
    var ICONS = {
        moon: '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
        sun: '<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v2.5M12 20v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M1.5 12H4M20 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></svg>',
        menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
        mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
        linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>',
        scholar: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 24a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm0-24L0 9.5l4.84 3.94A8 8 0 0 1 12 9a8 8 0 0 1 7.16 4.44L24 9.5z"/></svg>',
        doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>'
    };
    var BRAND_MARK =
        '<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true">' +
        '<defs><linearGradient id="bm-g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#8b5cf6"/><stop offset=".5" stop-color="#a855f7"/><stop offset="1" stop-color="#c084fc"/></linearGradient></defs>' +
        '<rect width="32" height="32" rx="7" fill="#0b1220"/><path d="M4.00 10.08 L4.50 10.31 L5.00 10.53 L5.50 10.76 L6.00 10.98 L6.50 11.20 L7.00 11.42 L7.50 11.64 L8.00 11.86 L8.50 12.07 L9.00 12.28 L9.50 12.49 L10.00 12.70 L10.50 12.90 L11.00 13.09 L11.50 13.28 L12.00 13.46 L12.50 13.63 L13.00 13.79 L13.50 13.93 L14.00 14.06 L14.50 14.16 L15.00 14.24 L15.50 14.28 L16.00 14.30 L16.50 14.28 L17.00 14.24 L17.50 14.16 L18.00 14.06 L18.50 13.93 L19.00 13.79 L19.50 13.63 L20.00 13.46 L20.50 13.28 L21.00 13.09 L21.50 12.90 L22.00 12.70 L22.50 12.49 L23.00 12.28 L23.50 12.07 L24.00 11.86 L24.50 11.64 L25.00 11.42 L25.50 11.20 L26.00 10.98 L26.50 10.76 L27.00 10.53 L27.50 10.31 L28.00 10.08 L28.00 21.92 L27.50 21.69 L27.00 21.47 L26.50 21.24 L26.00 21.02 L25.50 20.80 L25.00 20.58 L24.50 20.36 L24.00 20.14 L23.50 19.93 L23.00 19.72 L22.50 19.51 L22.00 19.30 L21.50 19.10 L21.00 18.91 L20.50 18.72 L20.00 18.54 L19.50 18.37 L19.00 18.21 L18.50 18.07 L18.00 17.94 L17.50 17.84 L17.00 17.76 L16.50 17.72 L16.00 17.70 L15.50 17.72 L15.00 17.76 L14.50 17.84 L14.00 17.94 L13.50 18.07 L13.00 18.21 L12.50 18.37 L12.00 18.54 L11.50 18.72 L11.00 18.91 L10.50 19.10 L10.00 19.30 L9.50 19.51 L9.00 19.72 L8.50 19.93 L8.00 20.14 L7.50 20.36 L7.00 20.58 L6.50 20.80 L6.00 21.02 L5.50 21.24 L5.00 21.47 L4.50 21.69 L4.00 21.92Z" fill="url(#bm-g)" opacity="0.28"/><path d="M4.00 10.08 L4.50 10.31 L5.00 10.53 L5.50 10.76 L6.00 10.98 L6.50 11.20 L7.00 11.42 L7.50 11.64 L8.00 11.86 L8.50 12.07 L9.00 12.28 L9.50 12.49 L10.00 12.70 L10.50 12.90 L11.00 13.09 L11.50 13.28 L12.00 13.46 L12.50 13.63 L13.00 13.79 L13.50 13.93 L14.00 14.06 L14.50 14.16 L15.00 14.24 L15.50 14.28 L16.00 14.30 L16.50 14.28 L17.00 14.24 L17.50 14.16 L18.00 14.06 L18.50 13.93 L19.00 13.79 L19.50 13.63 L20.00 13.46 L20.50 13.28 L21.00 13.09 L21.50 12.90 L22.00 12.70 L22.50 12.49 L23.00 12.28 L23.50 12.07 L24.00 11.86 L24.50 11.64 L25.00 11.42 L25.50 11.20 L26.00 10.98 L26.50 10.76 L27.00 10.53 L27.50 10.31 L28.00 10.08 M4.00 21.92 L4.50 21.69 L5.00 21.47 L5.50 21.24 L6.00 21.02 L6.50 20.80 L7.00 20.58 L7.50 20.36 L8.00 20.14 L8.50 19.93 L9.00 19.72 L9.50 19.51 L10.00 19.30 L10.50 19.10 L11.00 18.91 L11.50 18.72 L12.00 18.54 L12.50 18.37 L13.00 18.21 L13.50 18.07 L14.00 17.94 L14.50 17.84 L15.00 17.76 L15.50 17.72 L16.00 17.70 L16.50 17.72 L17.00 17.76 L17.50 17.84 L18.00 17.94 L18.50 18.07 L19.00 18.21 L19.50 18.37 L20.00 18.54 L20.50 18.72 L21.00 18.91 L21.50 19.10 L22.00 19.30 L22.50 19.51 L23.00 19.72 L23.50 19.93 L24.00 20.14 L24.50 20.36 L25.00 20.58 L25.50 20.80 L26.00 21.02 L26.50 21.24 L27.00 21.47 L27.50 21.69 L28.00 21.92" fill="none" stroke="url(#bm-g)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';

    /* ── Helpers ────────────────────────────────────────────────────────── */
    function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function toolBySlug(s) { for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].slug === s) return TOOLS[i]; return null; }
    function articleBySlug(s) { for (var i = 0; i < ARTICLES.length; i++) if (ARTICLES[i].slug === s) return ARTICLES[i]; return null; }
    function catTitle(id) { for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i].title; return ''; }

    /* ── Tool graphics: markup and placement ────────────────────────────── */
    function artSvg(slug, cls) {
        var a = ART[slug];
        if (!a) return '';
        return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="' + a[0] + '" aria-hidden="true" focusable="false">' + a[1] + '</svg>';
    }
    // The tool a page belongs to: /tools/<slug>/ or /beta/<slug>/, not their sub-pages (such as a help page)
    function artSlugForPath(path) {
        var m = /^\/(tools|beta)\/([^\/]+)\/(?:index\.html)?$/.exec(path || '');
        if (!m) return '';
        var known = m[1] === 'tools' ? !!toolBySlug(m[2]) : BETA_ART.indexOf(m[2]) !== -1;
        return known && ART[m[2]] ? m[2] : '';
    }
    // <svg viewBox="…" data-art="slug" aria-hidden="true"></svg>: an empty placeholder, which already holds its space, filled from ART
    function fillArt(svg) {
        var a = ART[svg.getAttribute('data-art')];
        if (a && !svg.firstElementChild) svg.innerHTML = a[1];
    }
    // This tool's graphic in its page head, right of the title. The ion optics workbench has a one-line name strip
    // in place of a page head, too short for a legible graphic, so it gets none.
    // It goes in while the page is parsed, as soon as the head exists, so it is in place before the first paint.
    var pageArtSlug = artSlugForPath(location.pathname), pageArtDone = !pageArtSlug;
    function placePageArt() {
        if (pageArtDone) return;
        var head = document.querySelector('.page-head');
        if (!head) { if (document.getElementById('io-ident')) pageArtDone = true; return; }
        pageArtDone = true;
        var box = el('<div class="page-art" aria-hidden="true">' + artSvg(pageArtSlug, '') + '</div>');
        head.classList.add('has-art');
        head.insertBefore(box, head.firstChild);
    }
    var artObserver = null;
    if (window.MutationObserver) {
        artObserver = new MutationObserver(function (records) {
            for (var i = 0; i < records.length; i++) {
                var added = records[i].addedNodes;
                for (var j = 0; j < added.length; j++) {
                    var n = added[j];
                    if (n.nodeType !== 1) continue;
                    if (n.hasAttribute('data-art')) fillArt(n);
                    if (!pageArtDone && (n.id === 'io-ident' || n.classList.contains('page-head'))) placePageArt();
                }
            }
        });
        artObserver.observe(root, { childList: true, subtree: true });
    }
    function renderArt() {
        if (artObserver) { artObserver.disconnect(); artObserver = null; }
        document.querySelectorAll('svg[data-art]').forEach(fillArt);
        placePageArt();
    }

    /* ── Header / footer ────────────────────────────────────────────────── */
    var NAV = [
        { href: '/tools/',        label: 'Tools',        section: 'tools' },
        { href: '/learn/',        label: 'Learn',        section: 'learn' },
        { href: '/formulas/',     label: 'Formulas',     section: 'formulas' },
        { href: '/beta/',         label: 'Beta',         section: 'beta' },
        { href: '/publications/', label: 'Publications', section: 'publications' },
        { href: '/#about',        label: 'About',        section: 'home' },
        { href: '/resume/',       label: 'Resume',       section: 'resume' },
        { href: '/games/',        label: 'Games',        section: 'games' }
    ];

    function renderHeader() {
        var slot = document.getElementById('site-header');
        if (!slot) return;
        var section = document.body.dataset.section || '';
        var here = location.pathname.replace(/index\.html$/, '');
        var links = NAV.map(function (n) {
            // The link to this very page is the current page; on a page inside a section (a tool, an article, a game)
            // the section link is highlighted but marked only as the current item, so it doesn't claim to be this page.
            var current = '';
            if (n.section !== 'home') {
                if (here === n.href) current = ' aria-current="page"';
                else if (n.section === section) current = ' class="active" aria-current="true"';
            }
            return '<a href="' + n.href + '"' + current + '>' + n.label + '</a>';
        }).join('');
        var header = el(
            '<header class="site-header">' +
              '<div class="wrap nav">' +
                '<a class="brand" href="/">' + BRAND_MARK + '<span>Casey D. Foley<span class="brand-sub">, PhD</span></span></a>' +
                '<nav class="nav-links" id="nav-links" aria-label="Primary">' + links + '</nav>' +
                '<button class="icon-btn theme-toggle" type="button" aria-label="Toggle dark mode">' + ICONS.moon + ICONS.sun + '</button>' +
                '<button class="icon-btn menu-toggle" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav-links">' + ICONS.menu + '</button>' +
              '</div>' +
            '</header>');
        slot.replaceWith(header);
        header.querySelector('.theme-toggle').addEventListener('click', toggleTheme);
        var menuBtn = header.querySelector('.menu-toggle');
        var navLinks = header.querySelector('.nav-links');
        function setMenu(open) {
            navLinks.classList.toggle('open', open);
            menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        }
        menuBtn.addEventListener('click', function (e) {
            var open = !navLinks.classList.contains('open');
            setMenu(open);
            // Opened from the keyboard (detail 0): the links come before this button in tab order, so start there
            if (open && e.detail === 0) navLinks.querySelector('a').focus();
        });
        navLinks.addEventListener('click', function (e) {
            if (e.target.closest('a')) setMenu(false);
        });
        // Close the mobile menu with Escape, by clicking or tapping outside the header, or by tabbing out of it
        document.addEventListener('keydown', function (e) {
            if ((e.key === 'Escape' || e.key === 'Esc') && navLinks.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
        });
        function outside(e) { if (navLinks.classList.contains('open') && !header.contains(e.target)) setMenu(false); }
        document.addEventListener('pointerdown', outside);    // iOS Safari sends no click for taps on plain text
        document.addEventListener('click', outside);
        header.addEventListener('focusout', function (e) {
            if (navLinks.classList.contains('open') && e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
        });
    }

    function renderFooter() {
        var slot = document.getElementById('site-footer');
        if (!slot) return;
        var year = new Date().getFullYear();
        var footer = el(
            '<footer class="site-footer">' +
              '<div class="wrap footer-grid">' +
                '<div>' +
                  '<div class="footer-name">Casey D. Foley, PhD</div>' +
                  '<p style="margin:0 0 1rem;max-width:36ch">Free engineering tools and explainers for lasers, optics, vacuum, machine vision, and quality.</p>' +
                '</div>' +
                '<div><h2>Resources</h2><ul>' +
                  '<li><a href="/tools/">All ' + TOOLS.length + ' tools</a></li>' +
                  '<li><a href="/tools/vision-system-configurator/">Vision system configurator</a></li>' +
                  '<li><a href="/formulas/">Formula reference</a></li>' +
                  '<li><a href="/learn/">Knowledge center</a></li>' +
                  '<li><a href="/games/">Games</a></li>' +
                '</ul></div>' +
                '<div><h2>About</h2><ul>' +
                  '<li><a href="/#about">About me</a></li>' +
                  '<li><a href="/#work">Selected work</a></li>' +
                  '<li><a href="/publications/">Publications</a></li>' +
                  '<li><a href="/resume/">Resume</a></li>' +
                '</ul></div>' +
                '<div><h2>Contact</h2><ul>' +
                  '<li><a href="mailto:' + CONTACT.email + '">Email</a></li>' +
                  '<li><a href="' + CONTACT.linkedin + '" rel="noopener" target="_blank">LinkedIn</a></li>' +
                  '<li><a href="' + CONTACT.scholar + '" rel="noopener" target="_blank">Google Scholar</a></li>' +
                '</ul></div>' +
              '</div>' +
              '<div class="wrap footer-bottom">' +
                '<span>© ' + year + ' Casey D. Foley</span>' +
                '<span>Calculators are for education and estimation. Verify critical results and follow ANSI Z136 / IEC 60825 laser-safety practice.</span>' +
              '</div>' +
            '</footer>');
        slot.replaceWith(footer);
    }

    /* ── Search ─────────────────────────────────────────────────────────── */
    // Text folded for matching: lower case, no accents, superscripts as plain digits (M² → m2, J/cm² → j cm2,
    // cm⁻¹ → cm 1), possessives dropped (Planck's → planck), and other punctuation turned into spaces.
    function fold(s) {
        s = String(s).toLowerCase();
        if (s.normalize) s = s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
        return s.replace(/['\u2019]s\b/g, '').replace(/['\u2019^]/g, '').replace(/[^a-z0-9\u0370-\u03ff]+/g, ' ').trim();
    }
    // Words that don't narrow the search: every tool is a free online calculator ("fluence calculator", "how to convert torr to mbar")
    var STOP = ' a an and the of for to in on at by with from or vs versus how what is are do does i my calculator calculators calculate calculating calculation calculations calc compute tool tools online free convert converting conversion conversions formula formulas equation equations law laws ';
    function queryWords(q) {
        return fold(q).split(' ').filter(function (w) { return w && STOP.indexOf(' ' + w + ' ') === -1; });
    }
    // Each query word must begin a word of the text ("ev" finds "eV" but not "level"); a one-letter word must be a
    // whole word, and a plural also finds its singular ("lasers" → "laser", "lenses" → "lens").
    function hasWords(text, words) {
        var hay = ' ' + text + ' ';
        return words.every(function (w) {
            if (w.length === 1) return hay.indexOf(' ' + w + ' ') !== -1;
            if (hay.indexOf(' ' + w) !== -1) return true;
            if (w.length >= 5 && w.slice(-1) === 's' && hay.indexOf(' ' + w.slice(0, -1)) !== -1) return true;
            return w.length >= 6 && w.slice(-2) === 'es' && hay.indexOf(' ' + w.slice(0, -2)) !== -1;
        });
    }
    function toolText(t) { return fold([t.title, t.desc, t.keys, t.slug, catTitle(t.cat)].join(' ')); }
    function articleText(a) { return fold([a.title, a.desc, a.topic, a.slug].join(' ')); }
    // Tools and articles matching every word of a query (none for an empty query)
    function findTools(q) { var w = queryWords(q); return w.length ? TOOLS.filter(function (t) { return hasWords(toolText(t), w); }) : []; }
    function findArticles(q) { var w = queryWords(q); return w.length ? ARTICLES.filter(function (a) { return hasWords(articleText(a), w); }) : []; }

    /* ── Listings ───────────────────────────────────────────────────────── */
    function toolCard(t) {
        return '<a class="card tool-card" href="/tools/' + t.slug + '/" data-cat="' + t.cat + '" data-search="' + esc(toolText(t)) + '">' +
            artSvg(t.slug, 'card-art') + '<h3>' + esc(t.title) + '</h3><p>' + esc(t.desc) + '</p>' +
            '<div class="card-meta">' + esc(catTitle(t.cat)) + '</div></a>';
    }
    function articleCard(a) {
        return '<a class="card tool-card" href="/learn/' + a.slug + '/">' +
            '<div class="card-meta" style="margin:0 0 .4rem">' + esc(a.topic) + ' · ' + a.mins + ' min read</div>' +
            '<h3>' + esc(a.title) + '</h3><p>' + esc(a.desc) + '</p></a>';
    }

    // <div data-related="slug,slug,article:slug"></div>
    function renderRelated() {
        document.querySelectorAll('[data-related]').forEach(function (box) {
            var html = box.dataset.related.split(',').map(function (s) {
                s = s.trim();
                if (s.indexOf('article:') === 0) { var a = articleBySlug(s.slice(8)); return a ? articleCard(a) : ''; }
                var t = toolBySlug(s); return t ? toolCard(t) : '';
            }).join('');
            box.classList.add('grid', 'grid-3');
            box.innerHTML = html;
        });
    }

    // <div data-tool-hub></div> on /tools/
    function renderToolHub() {
        var hub = document.querySelector('[data-tool-hub]');
        if (!hub) return;
        var cats = '<div class="tool-cats" role="group" aria-label="Filter by category"><button type="button" aria-pressed="true" data-filter="">All</button>' +
            CATEGORIES.map(function (c) { return '<button type="button" aria-pressed="false" data-filter="' + c.id + '">' + esc(c.title) + '</button>'; }).join('') + '</div>';
        var groups = CATEGORIES.map(function (c) {
            var items = TOOLS.filter(function (t) { return t.cat === c.id; });
            return '<section class="tool-group" data-group="' + c.id + '" id="' + c.id + '">' +
                '<h2>' + esc(c.title) + ' <span class="count">' + items.length + '<span class="visually-hidden"> tools</span></span></h2>' +
                '<div class="grid grid-3">' + items.map(toolCard).join('') + '</div></section>';
        }).join('');
        // the tools marked featured: true, shown once more above the groups until a search or a category narrows the list
        var featured = TOOLS.filter(function (t) { return t.featured; });
        var strip = featured.length ? '<section class="tool-featured" aria-labelledby="tool-featured-h"><h2 id="tool-featured-h">Featured</h2>' +
            '<div class="grid">' + featured.map(toolCard).join('') + '</div></section>' : '';
        hub.innerHTML =
            '<div class="tool-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
            '<input type="search" placeholder="Search ' + TOOLS.length + ' tools: “Cpk”, “Torr”" aria-label="Search tools" autocomplete="off"></div>' +
            cats + strip + groups + '<p class="empty-state"></p><p class="visually-hidden" role="status"></p>';

        var input = hub.querySelector('input[type="search"]');
        var buttons = hub.querySelectorAll('[data-filter]');
        var empty = hub.querySelector('.empty-state'), status = hub.querySelector('[role="status"]');
        var featBox = hub.querySelector('.tool-featured');
        var filter = '';
        function apply() {
            var words = queryWords(input.value);
            var shown = 0, elsewhere = 0;
            if (featBox) featBox.hidden = !!(words.length || filter);
            hub.querySelectorAll('.tool-group').forEach(function (g) {
                var n = 0;
                g.querySelectorAll('.tool-card').forEach(function (card) {
                    var hit = hasWords(card.dataset.search, words);
                    var ok = hit && (!filter || card.dataset.cat === filter);
                    if (hit && !ok) elsewhere++;
                    card.style.display = ok ? '' : 'none';
                    if (ok) n++;
                });
                g.style.display = n ? '' : 'none';
                shown += n;
            });
            empty.innerHTML = filter && elsewhere
                ? 'No tools in ' + esc(catTitle(filter)) + ' match that search. <button type="button" class="btn btn-secondary btn-sm" data-show-all>Show ' +
                  elsewhere + (elsewhere === 1 ? ' match' : ' matches') + ' in all categories</button>'
                : 'No tools match that search.';
            empty.style.display = shown ? 'none' : 'block';
            status.textContent = words.length || filter ? (shown === 1 ? '1 tool' : shown + ' tools') + ' shown' : '';
        }
        function setFilter(id) {
            var known = Array.prototype.some.call(buttons, function (x) { return x.dataset.filter === id; });
            if (!known) return;
            filter = id;
            buttons.forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.filter === id ? 'true' : 'false'); });
            apply();
        }
        // Keep the search and the category in the address, so Back, reload, and shared links show the same list
        function syncUrl() {
            var p = new URLSearchParams(location.search), q = input.value.trim();
            if (q) p.set('q', q); else p.delete('q');
            var s = p.toString(), url = location.pathname + (s ? '?' + s : '') + (filter ? '#' + filter : '');
            if (url !== location.pathname + location.search + location.hash) {
                try { history.replaceState(history.state, '', url); } catch (e) { /* ignore */ }
            }
        }
        input.addEventListener('input', function () { apply(); syncUrl(); });
        buttons.forEach(function (b) {
            b.addEventListener('click', function () { setFilter(b.dataset.filter); syncUrl(); });
        });
        hub.addEventListener('click', function (e) {
            if (e.target.closest('[data-show-all]')) { setFilter(''); syncUrl(); input.focus(); }
        });
        window.addEventListener('hashchange', function () { setFilter(location.hash.slice(1)); });
        var q0 = new URLSearchParams(location.search).get('q');
        if (q0) input.value = q0;
        if (location.hash) setFilter(location.hash.slice(1));
        apply();
    }

    // <div data-tool-cats></div>: one tile per category listing its tools
    function renderToolCats() {
        document.querySelectorAll('[data-tool-cats]').forEach(function (box) {
            box.classList.add('grid', 'grid-3');
            box.innerHTML = CATEGORIES.map(function (c) {
                var items = TOOLS.filter(function (t) { return t.cat === c.id; });
                return '<div class="card cat-card"><h3><a href="/tools/#' + c.id + '">' + esc(c.title) + '</a> <span class="count">' + items.length + '<span class="visually-hidden"> tools</span></span></h3>' +
                    '<p>' + esc(c.blurb) + '</p><ul>' + items.map(function (t) {
                        return '<li><a href="/tools/' + t.slug + '/">' + esc(t.title) + '</a></li>';
                    }).join('') + '</ul></div>';
            }).join('');
        });
    }

    // <div data-article-hub></div> on /learn/
    function renderArticleHub() {
        var hub = document.querySelector('[data-article-hub]');
        if (!hub) return;
        hub.classList.add('grid', 'grid-3');
        hub.innerHTML = ARTICLES.map(articleCard).join('');
    }

    // <div data-tool-count></div> / <span data-article-count></span>
    function renderCounts() {
        document.querySelectorAll('[data-tool-count]').forEach(function (n) { n.textContent = TOOLS.length; });
        document.querySelectorAll('[data-article-count]').forEach(function (n) { n.textContent = ARTICLES.length; });
    }

    /* ── Article table of contents ──────────────────────────────────────── */
    function renderToc() {
        var toc = document.querySelector('[data-toc]');
        var prose = document.querySelector('.prose');
        if (!toc || !prose) return;
        var heads = prose.querySelectorAll('h2');
        if (!heads.length) { toc.remove(); return; }
        var items = [];
        heads.forEach(function (h, i) {
            if (!h.id) h.id = h.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('s' + i);
            items.push('<li><a href="#' + h.id + '">' + esc(h.textContent) + '</a></li>');
        });
        toc.innerHTML = '<h2>On this page</h2><ol>' + items.join('') + '</ol>';
        if ('IntersectionObserver' in window) {
            var links = toc.querySelectorAll('a');
            var obs = new IntersectionObserver(function (entries) {
                entries.forEach(function (e) {
                    if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
                });
            }, { rootMargin: '-20% 0px -70% 0px' });
            heads.forEach(function (h) { obs.observe(h); });
        }
    }

    /* ── Math ───────────────────────────────────────────────────────────── */
    function renderMath() {
        if (typeof window.renderMathInElement !== 'function') return;
        window.renderMathInElement(document.body, {
            delimiters: [
                { left: '$$', right: '$$', display: true },
                { left: '\\[', right: '\\]', display: true },
                { left: '\\(', right: '\\)', display: false }
            ],
            ignoredClasses: ['no-math'],
            throwOnError: false
        });
        // Keep punctuation on the line of its formula: browsers may wrap between KaTeX's inline-block boxes and a
        // following "," or "." (or after a "(" before the formula). Such a formula and its punctuation go in a nowrap
        // span; the breaks KaTeX allows inside a long formula, between its .base boxes, stay as wrappable zero-width spaces.
        document.querySelectorAll('.katex').forEach(function (k) {
            var w = k.parentNode;
            if (k.closest('.katex-display') || w.parentNode.classList.contains('math-nb')) return;
            var n = w.nextSibling, p = w.previousSibling;
            var after = n && n.nodeType === 3 ? (n.nodeValue.match(/^[,.;:!?)\]]+/) || [''])[0] : '';
            var before = p && p.nodeType === 3 ? (p.nodeValue.match(/[(\[]$/) || [''])[0] : '';
            if (!after && !before) return;
            var s = document.createElement('span');
            s.className = 'math-nb'; s.style.whiteSpace = 'nowrap';
            w.parentNode.insertBefore(s, w);
            if (before) { p.nodeValue = p.nodeValue.slice(0, -before.length); s.appendChild(document.createTextNode(before)); }
            s.appendChild(w);
            if (after) { n.nodeValue = n.nodeValue.slice(after.length); s.appendChild(document.createTextNode(after)); }
            var bases = k.querySelectorAll('.katex-html > .base');
            for (var i = 0; i < bases.length - 1; i++) {
                var z = document.createElement('span');
                z.style.whiteSpace = 'normal'; z.textContent = '\u200b';
                bases[i].parentNode.insertBefore(z, bases[i].nextSibling);
            }
        });
    }

    /* ── Boot ───────────────────────────────────────────────────────────── */
    function boot() {
        renderArt();
        renderHeader();
        renderFooter();
        renderToolHub();
        renderToolCats();
        renderArticleHub();
        renderRelated();
        renderCounts();
        renderToc();
        renderMath();
        document.dispatchEvent(new Event('site:ready'));
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();

    window.Site = {
        tools: TOOLS, articles: ARTICLES, categories: CATEGORIES, contact: CONTACT, icons: ICONS,
        toolBySlug: toolBySlug, articleBySlug: articleBySlug, catTitle: catTitle,
        searchWords: queryWords, findTools: findTools, findArticles: findArticles,
        theme: currentTheme, renderMath: renderMath,
        art: { svg: artSvg, slugForPath: artSlugForPath, data: ART }
    };
})();
