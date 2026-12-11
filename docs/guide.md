# Seismic Explorers user guide

Open Seismic Explorers in your browser. See [GitHub Pages deployment](deployment.md#github-pages) for the site address. The calculations and charts run in the browser. Source references and the original Ghost and PZ explorers open as external links.

## Find and use an explorer

1. Filter the library by subject or search for an operation such as **Dix**, **f-k**, **fluid substitution**, or **wedge**.
2. Open an explorer. Use a slider for a quick comparison or enter a value in the paired number field. The plot and numerical readouts update together.
3. Move the pointer over a plot to inspect the nearest sample. For keyboard inspection, focus the plot and use the left and right arrows. **Home** and **End** move to the axis limits.
4. Open **Model and assumptions** to see the equations or simplifications that apply to that explorer. Select **Reset** to restore its example inputs.
5. Select **Export CSV** on a plot to save its series, axis values, and units. Export each plot individually when an explorer has more than one chart.

Use **Copy scenario link** to share the current explorer and edited values.

## Compare scenarios and sweep inputs

1. Set your reference inputs and select **Pin current as baseline**. Dashed curves and outlined points show the baseline. Each comparable numeric metric includes its baseline and signed change.
2. Change one or more parameters. Select **Restore baseline** to restore its inputs, or **Clear baseline** to remove the comparison. The baseline stays available when switching explorers in the current browser tab.
3. Open **Parameter sensitivity**. Select an input and an output metric. The chart samples up to 41 valid input steps across the model range with all other inputs fixed. The marker shows the current scenario. Gaps indicate undefined outputs.
4. Use **Export CSV** on either plot. A chart with an active comparison includes both sets of curves. A sensitivity export includes the sweep and current-input marker.

A pinned baseline stays in the current tab. **Copy scenario link** shares the current input settings.

## Worked examples

| Goal | Explorer | What to try | What to read |
| --- | --- | --- | --- |
| Estimate the timing signature of a displaced node | **Node Positioning** | Enter a 25 m node displacement, 1,000 m water depth, and 1,800 m shot radius. Reset displacement to zero to see the reference case. | Compare the residuals at 0° and 180°. They should be near opposite in sign for small displacements. |
| Choose where to scrutinize spatial aliasing | **F–K Aliasing** | Enter 1,500 m/s apparent velocity and 25 m trace spacing. | The true ridge first reaches spatial Nyquist at 30 Hz. The sampled ridge wraps into the recorded wavenumber band above that frequency. |
| Diagnose a migration-velocity mismatch | **Diffraction and Migration** | Set true and migration velocity equal, then change just the migration velocity. | The curves coincide for the matched case. Look for the trial curve departing from the observed diffraction toward the aperture edge. |
| Compare uniform and patchy fluid behavior | **Patchy and Uniform Saturation** | Move gas saturation between 0%, an intermediate value, and 100%. | The two limits converge at the pure-fluid endpoints. At intermediate saturation, compare their predicted saturated bulk moduli. |
| Explore thin-bed interference | **Thin-Bed Tuning** | Use 2,400 m/s bed velocity and a 30 Hz wavelet. Sweep thickness through 20 m, around the quarter-wavelength reference. | Compare the top and base events with the composite, including their polarity and two-way time separation. |
| Separate timing from amplitude effects in 4D | **4D Time Shift and Difference** | Set monitor amplitude to 100% and vary the time shift. Then set shift to zero and change only amplitude. | Compare difference-trace shape and the normalized RMS difference across the two experiments. |

## Units and interpretation

Read the units on each input, axis, or result. Times may be in milliseconds or seconds, and the descriptions specify whether a time is one-way or two-way. Some elastic velocities are in km/s while acquisition and imaging velocities are commonly in m/s. Reflection coefficients and most transfer-function gains are dimensionless. Amplitude ratios in decibels use `20 log10(amplitude ratio)`. A missing value or gap can be physically meaningful, such as a phase at zero amplitude or an inconsistent Dix interval-velocity estimate.

The models use idealized physics and synthetic examples. Acquisition, processing, and reservoir decisions require field data, independent QC, and applicable model validation.

[Browse the 40-explorer reference](catalog.md)
