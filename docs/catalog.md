# Explorer reference

Each explorer is listed by subject with its model, assumptions, and default controls. Search for its title in the web application. The route ID is the text after `#` in its scenario link.

[User guide](guide.md) · [Build and publication](deployment.md)

## OBN acquisition

### Node Positioning

Estimate direct-arrival timing and position error from shots around a node.

Straight rays in constant-velocity water. The time residual is the difference between displaced and nominal node travel times.

| Parameter | Default | Range |
| --- | ---: | --- |
| Water depth (m) | 1000 | 100 to 4000 |
| Water velocity (m/s) | 1500 | 1400 to 1650 |
| Node displacement (m) | 25 | -100 to 100 |
| Shot radius (m) | 1800 | 100 to 5000 |

Route ID `node-positioning` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Node Orientation

Explore inline and crossline leakage when the horizontal sensor axes are misoriented.

The sensor axes rotate a two-component horizontal vector. The transverse amplitude at the nominal arrival azimuth quantifies leakage.

| Parameter | Default | Range |
| --- | ---: | --- |
| Arrival azimuth (°) | 55 | 0 to 360 |
| Orientation error (°) | 22 | -90 to 90 |
| Transverse fraction (%) | 25 | 0 to 100 |

Route ID `node-orientation` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Azimuth and Offset Coverage

Inspect the ray directions a rectangular source grid supplies to an ocean-bottom node.

Source locations are clipped to a circular offset limit. Azimuth is clockwise from north. Counts measure acquisition geometry without binning or illumination weighting.

| Parameter | Default | Range |
| --- | ---: | --- |
| Source-line spacing (m) | 200 | 50 to 600 |
| Shot spacing (m) | 75 | 25 to 250 |
| Offset limit (m) | 1500 | 300 to 3000 |
| Node crossline shift (m) | 120 | 0 to 600 |

Route ID `azimuth-coverage` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Seabed Coupling

See the amplitude and phase effects of a compliant node–seabed contact.

Base-excited single-degree-of-freedom oscillator. The transfer function is (1+i2ζr)/(1−r²+i2ζr).

| Parameter | Default | Range |
| --- | ---: | --- |
| Contact resonance (Hz) | 18 | 2 to 65 |
| Damping ratio | 0.35 | 0.05 to 1.5 |
| Frequency of interest (Hz) | 25 | 1 to 100 |

Route ID `seabed-coupling` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Scholte-Wave Separation

Compare slow interface-wave moveout with acoustic arrivals and a candidate moveout mute.

The Scholte event is an illustrative linear interface-wave arrival. Actual interface waves are dispersive and depend on sediment elasticity.

| Parameter | Default | Range |
| --- | ---: | --- |
| Scholte velocity (m/s) | 650 | 200 to 1400 |
| Water velocity (m/s) | 1500 | 1450 to 1600 |
| Water depth (m) | 850 | 100 to 2500 |
| Mute velocity (m/s) | 1000 | 250 to 1600 |

Route ID `scholte-wave` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Water-Column Statics

Compare direct-arrival times through a water-velocity gradient with a constant-speed reference.

Vertical travel time integrates reciprocal speed through a linear depth profile. The plotted correction compares this integral with a constant reference.

| Parameter | Default | Range |
| --- | ---: | --- |
| Node depth (m) | 1200 | 250 to 3500 |
| Surface velocity (m/s) | 1510 | 1450 to 1580 |
| Velocity gradient (m/s per km) | 16 | -60 to 65 |
| Reference velocity (m/s) | 1500 | 1400 to 1600 |

Route ID `water-column` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### PS Conversion Point

Compare PP and PS travel time and how far the conversion point moves from the midpoint.

A horizontal interface in a homogeneous isotropic medium. A bisection solver enforces common horizontal slowness for the downgoing P and upgoing S legs.

| Parameter | Default | Range |
| --- | ---: | --- |
| Conversion depth (m) | 1200 | 150 to 4000 |
| P-wave velocity (m/s) | 2600 | 1700 to 4500 |
| Vp/Vs | 1.8 | 1.45 to 2.7 |
| Offset of interest (m) | 2600 | 0 to 5500 |

Route ID `converted-wave-moveout` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### OBN Dual-Sensor Noise and Leakage

Compare fixed PZ summation with minimum-noise weights under calibration error.

Unit-sum generalized least-squares weights minimize output noise variance for a real, frequency-independent noise covariance. The modeled residual combines receiver gain and phase mismatch with a normalized water-column reverberation proxy. Minimum-noise weighting does not impose downgoing cancellation.

| Parameter | Default | Range |
| --- | ---: | --- |
| Vertical sensor gain error (%) | 15 | -40 to 40 |
| Vertical sensor timing error (ms) | 2 | -12 to 12 |
| Pressure noise RMS | 0.12 | 0.01 to 0.5 |
| Vertical noise RMS | 0.22 | 0.01 to 0.5 |
| Noise correlation | 0.25 | -0.9 to 0.9 |
| Water depth (m) | 250 | 50 to 2500 |

Route ID `dual-sensor-noise` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Stratified Water-Column Ray Tracing

Trace a refracted source-to-node ray and quantify timing error from a straight-path assumption.

Conserved horizontal slowness and Snell’s law across 64 constant-speed sublayers. The solver finds a monotonic transmitted ray by bisection. The straight reference uses the midpoint speed. Reflections and turning branches are omitted.

| Parameter | Default | Range |
| --- | ---: | --- |
| Node depth (m) | 1500 | 100 to 4000 |
| Maximum offset (m) | 3500 | 100 to 5000 |
| Surface velocity (m/s) | 1500 | 1450 to 1570 |
| Vertical velocity gradient (m/s/km) | 25 | -55 to 55 |

Route ID `stratified-ray-tracing` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

## Seismic processing

### F–K Aliasing

Compare a plane-wave ridge with spatial Nyquist and its sampled alias.

k=f/vapp, and uniformly sampled traces fold wavenumber into ±1/(2Δx). The point series avoids drawing through alias discontinuities.

| Parameter | Default | Range |
| --- | ---: | --- |
| Apparent velocity (m/s) | 1050 | 300 to 4500 |
| Trace spacing (m) | 25 | 5 to 100 |
| Time interval (ms) | 2 | 0.5 to 8 |
| Frequency of interest (Hz) | 45 | 2 to 150 |

Route ID `fk-aliasing` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### NMO Stretch and Mute

Compare recorded moveout and residual moveout after trial velocity correction.

Hyperbolic NMO. Implied stretch uses t/t₀−1 at the true velocity. Negative inverse-NMO radicands are omitted.

| Parameter | Default | Range |
| --- | ---: | --- |
| Zero-offset time (s) | 1.1 | 0.25 to 3 |
| True RMS velocity (m/s) | 2300 | 1400 to 4500 |
| Trial velocity (m/s) | 2100 | 1400 to 4500 |
| Stretch mute (%) | 35 | 10 to 100 |

Route ID `nmo-stretch` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Velocity Semblance

Scan stacking velocity for a noisy synthetic common-midpoint gather.

Twenty traces are generated from hyperbolic moveout and a deterministic noise field. Semblance is the summed stack power divided by trace count times summed individual power.

| Parameter | Default | Range |
| --- | ---: | --- |
| True RMS velocity (m/s) | 2400 | 1600 to 3600 |
| Zero-offset time (s) | 1.1 | 0.5 to 2.5 |
| Far offset (m) | 2800 | 1000 to 4500 |
| Noise amplitude | 0.24 | 0 to 0.8 |
| Wavelet frequency (Hz) | 25 | 10 to 60 |

Route ID `semblance` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Regularized Deconvolution

Inspect noise amplification and recovered bandwidth as water level changes.

Ricker amplitude spectrum and a zero-phase stabilized inverse H=conj(W)/(|W|²+ε²). Output noise assumes flat input spectral amplitude.

| Parameter | Default | Range |
| --- | ---: | --- |
| Wavelet peak (Hz) | 30 | 8 to 85 |
| Water level (%) | 5 | 0.1 to 40 |
| Input spectral noise (%) | 4 | 0 to 25 |

Route ID `signature-decon` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Q Compensation

See amplitude loss from constant Q and how a gain cap limits inverse-Q recovery.

Constant-Q amplitude attenuation A=exp(−πft/Q). Compensation is amplitude-only and does not include dispersive phase.

| Parameter | Default | Range |
| --- | ---: | --- |
| Quality factor | 85 | 20 to 300 |
| Travel time (s) | 1.8 | 0.1 to 5 |
| Gain cap (dB) | 18 | 0 to 40 |

Route ID `q-compensation` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Ormsby Bandpass

Compare ideal bandpass transmission with the ringing of its time-domain impulse response.

A trapezoidal bandpass has linear tapers and a flat passband. The time plot is its normalized inverse Fourier transform.

| Parameter | Default | Range |
| --- | ---: | --- |
| Low stop (Hz) | 5 | 1 to 15 |
| Low taper width (Hz) | 7 | 2 to 15 |
| Passband width (Hz) | 23 | 3 to 55 |
| High taper width (Hz) | 20 | 2 to 45 |

Route ID `bandpass` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Parabolic Radon Discrimination

Compare primary and multiple trajectories in a residual-moveout gather.

Parabolic residual moveout t=τ+qx². The comparison uses one dominant period as a resolution scale; no Radon transform is applied.

| Parameter | Default | Range |
| --- | ---: | --- |
| Primary curvature (ms/km²) | 10 | -120 to 120 |
| Multiple curvature (ms/km²) | 90 | -120 to 220 |
| Maximum offset (km) | 4 | 1 to 6 |
| Dominant frequency (Hz) | 25 | 8 to 80 |

Route ID `radon` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Trace Mixing and Dip

Measure how a centered stack of neighboring traces suppresses or reverses dipping energy.

The response is the average of symmetric phase shifts caused by event slope. Negative response means polarity reversal. At zero slope the gain stays one.

| Parameter | Default | Range |
| --- | ---: | --- |
| Event slope (ms/trace) | 4 | 0 to 15 |
| Neighbors on each side (traces) | 3 | 1 to 12 |
| Frequency of interest (Hz) | 35 | 3 to 100 |

Route ID `trace-mix` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Predictive Multiple Suppression

Compare periodic water-layer reverberations before and after a two-tap prediction operator.

A primary plus a finite geometric train is filtered by 1−âz⁻ᵀ. Exact matched lag and ratio cancel the interior multiple train.

| Parameter | Default | Range |
| --- | ---: | --- |
| Reverberation interval (ms) | 110 | 40 to 300 |
| Multiple amplitude ratio | -0.48 | -0.9 to 0.9 |
| Wavelet frequency (Hz) | 24 | 8 to 65 |
| Prediction lag (ms) | 110 | 40 to 300 |
| Estimated multiple ratio | -0.4 | -0.9 to 0.9 |

Route ID `predictive-decon` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Regularized Marine Deghosting

Quantify notch recovery, inverse gain and noise amplification under depth mismatch.

For a pressure ghost H=1−exp(−iωτ), the stabilized inverse is Ĥ*/(|Ĥ|²+λ). This model shows the magnitude of H times that inverse and the corresponding noise gain. Exact notch energy remains unresolved.

| Parameter | Default | Range |
| --- | ---: | --- |
| True receiver depth (m) | 12 | 2 to 45 |
| Assumed depth error (%) | 8 | -35 to 35 |
| Emergence angle (°) | 25 | 0 to 65 |
| Water velocity (m/s) | 1500 | 1420 to 1580 |
| Diagonal loading | 0.035 | 0.001 to 0.3 |

Route ID `regularized-deghosting` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Constant-Q Dispersion and Stabilized Compensation

Separate attenuation, phase dispersion and amplification limits for inverse-Q processing.

Uses exp(−πft/Q) for amplitude and the first-order constant-Q log-frequency phase term under an exp(−iωt) propagation convention. Gain is capped independently of phase. The residual is the recovered amplitude relative to the input.

| Parameter | Default | Range |
| --- | ---: | --- |
| Quality factor Q | 65 | 12 to 200 |
| Propagation time (s) | 1.8 | 0.2 to 4 |
| Phase reference frequency (Hz) | 30 | 10 to 80 |
| Compensation gain cap (dB) | 18 | 3 to 45 |

Route ID `q-compensation` · [Technical reference](https://doi.org/10.1029/JB084iB09p04737)

### Layered Reflection and Internal Multiples

Compare the full normal-incidence slab response against a primary-only approximation.

The pressure reflection coefficient is (r₀₁ + r₁₂z)/(1 + r₀₁r₁₂z), with two-way propagation z = exp(−iωτ−πfτ/Q). The primary approximation keeps the top reflection and the first transmitted base reflection. The loss term omits phase dispersion.

| Parameter | Default | Range |
| --- | ---: | --- |
| Upper impedance (MRayl) | 4.5 | 2 to 15 |
| Layer impedance (MRayl) | 8 | 2 to 15 |
| Lower impedance (MRayl) | 5 | 2 to 18 |
| Layer thickness (m) | 25 | 2 to 180 |
| Layer velocity (m/s) | 2700 | 1400 to 5500 |
| Layer quality factor | 80 | 15 to 300 |

Route ID `layered-reverberation` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

## Seismic imaging

### Diffraction and Migration

Compare the observed hyperbola with diffraction curves predicted by trial migration velocities.

Constant-velocity zero-offset diffraction. Trial curves share the observed apex and differ in curvature. This is a migration-velocity diagnostic, not an image.

| Parameter | Default | Range |
| --- | ---: | --- |
| Diffractor depth (m) | 900 | 100 to 2400 |
| True velocity (m/s) | 2300 | 1500 to 4800 |
| Migration velocity (m/s) | 2600 | 1500 to 4800 |
| Aperture half-width (m) | 1400 | 200 to 3200 |

Route ID `diffraction` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Fresnel Footprint

Compare unmigrated first Fresnel radii across depth and frequency.

Constant-velocity zero-offset footprint. A two-way path difference of half a wavelength defines the first-zone boundary.

| Parameter | Default | Range |
| --- | ---: | --- |
| Interval velocity (m/s) | 2300 | 1400 to 4800 |
| Dominant frequency (Hz) | 30 | 5 to 100 |
| Target depth (m) | 1600 | 150 to 4500 |

Route ID `fresnel` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Migration Aperture and Dip

Estimate the surface aperture needed to image a dipping reflector.

Constant velocity and a zero-offset ray normal to a planar reflector. Finite bandwidth, acquisition holes and velocity complexity are omitted.

| Parameter | Default | Range |
| --- | ---: | --- |
| Target depth (m) | 1500 | 200 to 4500 |
| Target dip (°) | 35 | 0 to 75 |
| Available half-aperture (m) | 2000 | 100 to 6000 |

Route ID `migration-aperture` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Depth Conversion

Convert a set of time picks to depth and see the effect of a velocity-scale error.

Integrates vertical travel time for constant water velocity and linear sediment velocity versus sub-seabed depth. The bias scales sediment velocity only.

| Parameter | Default | Range |
| --- | ---: | --- |
| Water thickness (m) | 850 | 0 to 2000 |
| Seabed velocity (m/s) | 2000 | 1500 to 3500 |
| Velocity gradient (s⁻¹) | 0.35 | 0 to 0.9 |
| Velocity bias (%) | 10 | -30 to 30 |
| Target two-way time (s) | 2.2 | 0.2 to 5 |

Route ID `depth-conversion` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Dix Interval Velocity

Inspect how uncertainty in the deeper RMS velocity propagates into interval velocity.

Dix equation for horizontal isotropic layers. Negative squared interval velocities indicate inconsistent RMS picks, so the curve is omitted there.

| Parameter | Default | Range |
| --- | ---: | --- |
| Shallow RMS velocity (m/s) | 2050 | 1500 to 3300 |
| Deep RMS velocity (m/s) | 2425 | 1500 to 4300 |
| Shallow TWT (s) | 1 | 0.3 to 2 |
| Time separation (s) | 0.4 | 0.05 to 2 |

Route ID `dix-velocity` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### VTI Nonhyperbolic Moveout

Estimate long-offset departure from hyperbolic NMO as anisotropy changes.

The Alkhalifah–Tsvankin homogeneous VTI nonhyperbolic travel-time approximation uses vNMO and η.

| Parameter | Default | Range |
| --- | ---: | --- |
| Zero-offset time (s) | 1.3 | 0.4 to 3 |
| NMO velocity (m/s) | 2400 | 1500 to 4500 |
| Anellipticity η | 0.12 | 0 to 0.35 |
| Offset of interest (m) | 3600 | 0 to 6000 |

Route ID `vti-moveout` · [Technical reference](https://doi.org/10.1190/1.1443888)

### FWI Cycle Skipping

Find the starting velocities and frequencies for which the direct-arrival error exceeds half a cycle.

Travel times use one straight constant-velocity ray. A half-cycle mismatch is a diagnostic for cycle skipping, not a guarantee of inversion convergence.

| Parameter | Default | Range |
| --- | ---: | --- |
| True velocity (m/s) | 2500 | 1500 to 4500 |
| Starting velocity (m/s) | 2250 | 1400 to 4600 |
| Propagation distance (m) | 2500 | 200 to 8000 |
| Frequency of interest (Hz) | 10 | 1 to 70 |

Route ID `fwi-cycle-skipping` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Imaging Point-Spread Function

Compare lateral resolution and sidelobes for uniform and tapered angular apertures.

The lateral impulse response is the inverse Fourier transform of an ideal two-way angular wavenumber band. Cosine tapering trades width for sidelobe suppression.

| Parameter | Default | Range |
| --- | ---: | --- |
| Propagation velocity (m/s) | 2400 | 1400 to 4500 |
| Dominant frequency (Hz) | 30 | 8 to 80 |
| Half-angle aperture (°) | 33 | 5 to 75 |
| Cosine taper blend (%) | 70 | 0 to 100 |

Route ID `imaging-psf` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### VTI Nonhyperbolic Moveout

Estimate long-offset residuals from a VTI perturbation and compare them against hyperbolic moveout.

Uses the Alkhalifah–Tsvankin rational nonhyperbolic approximation for horizontally layered VTI media. The phase metric is signed and unwrapped. The quarter period is a coherency reference.

| Parameter | Default | Range |
| --- | ---: | --- |
| Two-way zero-offset time (s) | 1.5 | 0.4 to 4 |
| NMO velocity (m/s) | 2550 | 1500 to 5000 |
| Anellipticity η | 0.12 | 0 to 0.4 |
| Maximum offset (m) | 6000 | 500 to 11000 |
| Dominant frequency (Hz) | 30 | 10 to 80 |

Route ID `vti-moveout` · [Technical reference](https://doi.org/10.1190/1.1443888)

### FWI Misfit and Cycle Skipping

Inspect how bandwidth and low-frequency content modify time-shift objective minima.

A pure time shift of an energy-normalized waveform gives misfit 1−autocorrelation. Gaussian spectral lobes yield Gaussian-enveloped cosines. This is a single-arrival objective experiment and omits wave-equation modeling and multipathing.

| Parameter | Default | Range |
| --- | ---: | --- |
| Low-band center (Hz) | 5 | 2 to 20 |
| High-band center (Hz) | 28 | 20 to 65 |
| Low-band energy (%) | 30 | 0 to 100 |
| Fractional Gaussian bandwidth (%) | 18 | 5 to 55 |
| Trial residual shift (ms) | 55 | -350 to 350 |

Route ID `fwi-cycle-skipping` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

## Rock physics

### Gassmann Fluid Substitution

Replace brine with gas in an elastic porous frame and inspect the velocity response.

Low-frequency Gassmann substitution with a fixed isotropic dry frame and Wood mixing for the pore fluid. Saturated shear modulus remains the dry value.

| Parameter | Default | Range |
| --- | ---: | --- |
| Porosity (%) | 24 | 5 to 40 |
| Dry bulk modulus (GPa) | 11 | 3 to 28 |
| Dry shear modulus (GPa) | 10 | 3 to 24 |
| Gas saturation (%) | 25 | 0 to 100 |

Route ID `gassmann` · [Technical reference](https://wiki.seg.org/wiki/Rock_physics)

### Patchy and Uniform Saturation

Compare uniform Wood mixing with the Gassmann–Hill patchy saturation limit.

Patchy saturation uses the harmonic average of saturated P-wave moduli for brine and gas patches with equal shear modulus.

| Parameter | Default | Range |
| --- | ---: | --- |
| Porosity (%) | 23 | 8 to 38 |
| Dry bulk modulus (GPa) | 10 | 3 to 25 |
| Dry shear modulus (GPa) | 9 | 3 to 22 |
| Gas saturation (%) | 25 | 0 to 100 |

Route ID `patchy-saturation` · [Technical reference](https://wiki.seg.org/wiki/Rock_physics)

### Mineral Elastic Bounds

Compare Voigt, Reuss and Hill moduli across a quartz–clay mixture.

The Voigt bound is the arithmetic mean and the Reuss bound is the harmonic mean. The Hill estimate averages both bounds.

| Parameter | Default | Range |
| --- | ---: | --- |
| Quartz bulk modulus (GPa) | 37 | 28 to 49 |
| Clay bulk modulus (GPa) | 20 | 10 to 28 |
| Clay fraction (%) | 25 | 0 to 100 |

Route ID `mineral-mixing` · [Technical reference](https://wiki.seg.org/wiki/Rock_physics)

### AVO Intercept, Gradient and Curvature

Compare two- and three-term Shuey reflectivity for an elastic interface.

The small-contrast Shuey approximation is shown up to 45° and below the transmitted P critical angle. Large elastic contrasts reduce its accuracy.

| Parameter | Default | Range |
| --- | ---: | --- |
| Upper Vp (km/s) | 2.45 | 1.5 to 4.5 |
| Lower Vp (km/s) | 2.22 | 1.5 to 4.5 |
| Upper Vs/Vp | 0.52 | 0.25 to 0.68 |
| Lower Vs/Vp | 0.56 | 0.25 to 0.68 |
| Upper density (g/cm³) | 2.26 | 1.8 to 3 |
| Lower density (g/cm³) | 2.12 | 1.8 to 3 |

Route ID `avo` · [Technical reference](https://doi.org/10.1190/1.1441936)

### Critical Angle and Acoustic Reflectivity

Compare precritical reflection and postcritical phase for an acoustic boundary.

Exact fluid–fluid plane-wave pressure reflection using normal acoustic impedances and complex transmitted cosine beyond the critical angle.

| Parameter | Default | Range |
| --- | ---: | --- |
| Upper Vp (m/s) | 2000 | 1400 to 4600 |
| Lower Vp (m/s) | 3000 | 1400 to 5200 |
| Upper density (g/cm³) | 1.95 | 1 to 3 |
| Lower density (g/cm³) | 2.4 | 1 to 3 |

Route ID `critical-angle` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Effective Stress and Velocity

Explore how pore pressure and compliant contacts influence dry-frame velocity.

Empirical dry bulk and shear moduli scale as a power of positive effective pressure σ−αp with fixed density.

| Parameter | Default | Range |
| --- | ---: | --- |
| Confining stress (MPa) | 55 | 15 to 100 |
| Biot coefficient | 0.85 | 0.5 to 1 |
| Frame K at 20 MPa (GPa) | 12 | 3 to 30 |
| Frame G at 20 MPa (GPa) | 10 | 3 to 24 |
| Contact-law exponent | 0.33 | 0.12 to 0.7 |

Route ID `effective-pressure` · [Technical reference](https://wiki.seg.org/wiki/Rock_physics)

### Intercept–Gradient Crossplot

Compare synthetic AVO trends for a family of reservoir sands and a shale background.

Each curve sweeps porosity at a fixed dry frame using Gassmann and Wood substitution. Shuey A and B describe the contrast with a common shale.

| Parameter | Default | Range |
| --- | ---: | --- |
| Background Vp (km/s) | 2.8 | 2 to 4 |
| Maximum porosity (%) | 30 | 12 to 39 |
| Dry frame bulk modulus (GPa) | 10 | 3 to 24 |
| Gas saturation (%) | 65 | 0 to 100 |

Route ID `avo-crossplot` · [Technical reference](https://wiki.seg.org/wiki/Rock_physics)

### Hashin–Shtrikman Bounds

Estimate isotropic bulk-modulus bounds for a quartz–clay aggregate.

Variational bounds for two well-ordered, isotropic elastic phases. The Hill average is shown as an independent empirical comparison.

| Parameter | Default | Range |
| --- | ---: | --- |
| Stiff phase bulk modulus (GPa) | 37 | 32 to 55 |
| Stiff phase shear modulus (GPa) | 44 | 24 to 50 |
| Soft phase bulk modulus (GPa) | 19 | 8 to 30 |
| Soft phase shear modulus (GPa) | 8 | 3 to 22 |
| Soft-phase fraction (%) | 30 | 0 to 100 |

Route ID `hashin-shtrikman` · [Technical reference](https://wiki.seg.org/wiki/Rock_physics)

### Backus VTI and Directional Velocity

Upscale two alternating isotropic layers and solve the VTI Christoffel eigenproblem.

Backus averaging assumes horizontal layers thin relative to wavelength. The symmetric Christoffel matrix gives qP, qSV and SH phase velocities. The calculation does not approximate phase velocity with weak-anisotropy kinematics.

| Parameter | Default | Range |
| --- | ---: | --- |
| Layer 1 Vp (m/s) | 3000 | 2000 to 5000 |
| Layer 1 Vs / Vp | 0.52 | 0.3 to 0.65 |
| Layer 1 density (g/cm³) | 2.25 | 1.8 to 3 |
| Layer 2 Vp (m/s) | 4200 | 2000 to 5500 |
| Layer 2 Vs / Vp | 0.56 | 0.3 to 0.65 |
| Layer 2 density (g/cm³) | 2.55 | 1.8 to 3 |
| Layer 2 fraction (%) | 45 | 0 to 100 |

Route ID `backus-vti` · [Technical reference](https://doi.org/10.1029/JZ067i011p04427)

## Reservoir characterization

### Thin-Bed Tuning

Compare top and base reflections with the composite wavelet as bed thickness changes.

Two reflectivity spikes convolved with an identical zero-phase Ricker wavelet. Quarter wavelength is a reference scale and depends on wavelet and contrast.

| Parameter | Default | Range |
| --- | ---: | --- |
| Bed thickness (m) | 17 | 1 to 90 |
| Bed velocity (m/s) | 2350 | 1500 to 4200 |
| Dominant frequency (Hz) | 31 | 8 to 85 |
| Top reflectivity | -0.22 | -0.6 to 0.6 |
| Base reflectivity | 0.22 | -0.6 to 0.6 |

Route ID `thin-bed` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Wedge Amplitude

Sweep bed thickness and compare the composite trace peak with the modeled impedance contrasts.

Synthetic wedge with two convolved interfaces. The peak is measured over a time window containing both events.

| Parameter | Default | Range |
| --- | ---: | --- |
| Bed velocity (m/s) | 2350 | 1500 to 4000 |
| Frequency (Hz) | 28 | 8 to 75 |
| Top reflectivity | -0.21 | -0.6 to 0.6 |
| Base reflectivity | 0.24 | -0.6 to 0.6 |

Route ID `wedge-response` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### 4D Time Shift and Difference

Explore the combined effects of a monitor amplitude change and travel-time shift.

Subtracts two zero-phase synthetic events. The normalized difference uses the baseline RMS as the denominator over the plotted window.

| Parameter | Default | Range |
| --- | ---: | --- |
| Baseline frequency (Hz) | 32 | 8 to 85 |
| Monitor time shift (ms) | 3 | -20 to 20 |
| Monitor amplitude (%) | 88 | 30 to 170 |

Route ID `four-d` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Net Pay and Cutoff Sensitivity

See how porosity, shale volume, and water-saturation cutoffs affect net pay.

Three deterministic synthetic logs are screened at each depth sample. A sample counts as pay only when all three cutoffs pass.

| Parameter | Default | Range |
| --- | ---: | --- |
| Gross interval (m) | 60 | 10 to 150 |
| Minimum porosity (%) | 13 | 5 to 30 |
| Maximum shale volume (%) | 42 | 10 to 70 |
| Maximum water saturation (%) | 58 | 15 to 90 |

Route ID `net-pay` · [Technical reference](https://wiki.seg.org/wiki/Rock_physics)

### Acoustic Impedance Overlap

Compare two facies populations and the theoretical error from a single impedance cutoff.

Synthetic Gaussian facies distributions with a common spread and equal prior probabilities. Error integrates the distributions on the wrong sides of the cutoff.

| Parameter | Default | Range |
| --- | ---: | --- |
| Sand mean impedance (MRayl) | 6.3 | 3 to 12 |
| Shale mean impedance (MRayl) | 7.5 | 3 to 12 |
| Common standard deviation (MRayl) | 0.6 | 0.1 to 2 |
| Classification cutoff (MRayl) | 6.9 | 3 to 12 |

Route ID `impedance-overlap` · [Technical reference](https://wiki.seg.org/wiki/Rock_physics)

### Spectral Tuning and Thickness

Trace the spectral peaks and notches created by two nearby interfaces.

Opposite-polarity top and base reflections form a two-spike interference spectrum. Minima are exact zeros only for equal-magnitude interfaces.

| Parameter | Default | Range |
| --- | ---: | --- |
| Bed thickness (m) | 23 | 2 to 120 |
| Bed velocity (m/s) | 2400 | 1600 to 4200 |
| Wavelet frequency (Hz) | 28 | 10 to 80 |
| Base/top absolute contrast (×) | 1 | 0.1 to 1.5 |

Route ID `spectral-tuning` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### 4D Repeatability

Measure NRMS and predictability for timing, gain and noise mismatch between surveys.

NRMS is twice the difference RMS divided by the sum of both trace RMS values. Predictability is squared normalized correlation at zero lag.

| Parameter | Default | Range |
| --- | ---: | --- |
| Source frequency (Hz) | 28 | 8 to 75 |
| Monitor shift (ms) | 4 | -25 to 25 |
| Monitor gain (%) | 105 | 40 to 160 |
| Monitor noise amplitude (%) | 10 | 0 to 60 |

Route ID `survey-repeatability` · [Technical reference](https://doi.org/10.1190/1.1814560)

### AVO Angle Coverage and Uncertainty

Estimate ideal intercept and gradient uncertainty as usable angle coverage changes.

Two-term linear inversion R=A+B sin²θ. Standard errors come from σ²(XᵀX)⁻¹, assuming independent equal-variance errors and known angles. No amplitude modeling error is included.

| Parameter | Default | Range |
| --- | ---: | --- |
| Independent angle samples | 13 | 3 to 65 |
| Minimum angle (°) | 5 | 0 to 20 |
| Current maximum angle (°) | 36 | 22 to 55 |
| Amplitude noise standard deviation | 0.025 | 0.002 to 0.15 |

Route ID `avo-inversion-design` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### Bayesian AVO Intercept and Gradient

Inspect posterior trade-offs under correlated angle noise and a geological prior.

Gaussian two-term AVO with AR(1) noise, whitened by first differences and weighted by the innovation variance. Priors are zero-centered and independent, with intercept SD 0.15. The 95% ellipse is conditional on the model and excludes the imposed systematic bias from its noise term.

| Parameter | Default | Range |
| --- | ---: | --- |
| Near angle (°) | 5 | 0 to 20 |
| Far angle (°) | 38 | 22 to 55 |
| Angle samples | 17 | 4 to 41 |
| Amplitude noise SD | 0.025 | 0.005 to 0.1 |
| Adjacent noise correlation | 0.45 | 0 to 0.95 |
| Gradient prior SD | 0.2 | 0.02 to 0.6 |
| Far-angle amplitude bias | 0.025 | -0.1 to 0.1 |

Route ID `avo-posterior` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)

### CO₂ Substitution and Seismic Detectability

Evaluate acoustic impedance and Vp/Vs sensitivity to CO₂ saturation and mixing geometry.

Gassmann fluid substitution with fixed quartz mineral modulus, frame moduli and fluid densities. Wood mixing gives the uniform limit. Hill averaging of the saturated P-wave moduli gives a patchy limit at constant shear modulus. Pressure and temperature dependence are not simulated.

| Parameter | Default | Range |
| --- | ---: | --- |
| Porosity (%) | 24 | 8 to 36 |
| Dry bulk modulus (GPa) | 9 | 4 to 24 |
| Dry shear modulus (GPa) | 7 | 3 to 18 |
| Brine modulus (GPa) | 2.5 | 2 to 3 |
| CO₂ modulus (GPa) | 0.08 | 0.03 to 0.25 |
| CO₂ saturation (%) | 30 | 0 to 100 |

Route ID `co2-rock-physics` · [Technical reference](https://wiki.seg.org/wiki/Seismic_Data_Analysis)
