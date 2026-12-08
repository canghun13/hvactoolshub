(() => {
  const number = (form, name) => Number(form.elements[name]?.value);
  const output = (form, name, value, digits = 2) => {
    const node = form.querySelector(`[data-result="${name}"]`);
    if (node) node.value = Number.isFinite(value) ? value.toLocaleString('en-US', { maximumFractionDigits: digits }) : '';
  };
  const message = (form, text) => {
    const node = form.querySelector('[data-note]');
    if (node) node.textContent = text;
  };
  const clear = form => form.querySelectorAll('[data-result]').forEach(node => { node.value = ''; });
  const validPositive = values => values.every(value => Number.isFinite(value) && value > 0);
  const setUnitText = (form, result, value) => {
    const unit = form.querySelector(`[data-result="${result}"]`)?.nextElementSibling;
    if (unit) unit.textContent = value;
  };
  const syncFanLawMode = form => {
    const mode = form.elements.mode.value;
    form.querySelectorAll('[data-fan-mode]').forEach(group => {
      group.hidden = group.dataset.fanMode !== mode;
      group.querySelectorAll('input, select').forEach(control => { control.disabled = group.hidden; });
    });
    form.querySelectorAll('[data-fan-limit-unit]').forEach(label => {
      const us = form.elements.limitUnit.value === 'us';
      label.textContent = label.dataset.fanLimitUnit === 'power' ? (us ? 'hp' : 'kW') : (us ? 'in' : 'mm');
    });
  };

  const calculateSheaveBound = form => {
    const unit = form.elements.limitUnit.value;
    const diameter = number(form, 'limitDiameter');
    const basePower = number(form, 'limitBasePower');
    const capPower = number(form, 'limitCapPower');
    const baseSpeed = form.elements.limitBaseSpeed.value;
    const capSpeed = form.elements.limitCapSpeed.value;
    if (!['us', 'si'].includes(unit)) return message(form, 'Select a supported unit system.');
    if (!validPositive([diameter, basePower, capPower])) return message(form, 'Enter positive pitch diameter and fan-shaft power values.');
    if ((baseSpeed === '') !== (capSpeed === '')) return message(form, 'Enter both RPM values or leave both blank to screen on power alone.');
    const useSpeed = baseSpeed !== '';
    if (useSpeed && !validPositive([+baseSpeed, +capSpeed])) return message(form, 'Enter positive fan RPM values.');

    const powerRatio = Math.cbrt(capPower / basePower);
    const speedRatio = useSpeed ? +capSpeed / +baseSpeed : Infinity;
    const ratio = Math.min(powerRatio, speedRatio);
    const bound = diameter / ratio;
    const estimatedPower = Math.min(capPower, basePower * ratio ** 3);
    const estimatedRpm = useSpeed ? Math.min(+capSpeed, +baseSpeed * ratio) : null;
    if (!validPositive([bound, estimatedPower, ...(useSpeed ? [estimatedRpm] : [])])) {
      return message(form, 'The inputs do not yield a finite modeled bound.');
    }
    output(form, 'limitDiameter', bound, 6);
    output(form, 'limitSpeedChange', (ratio - 1) * 100, 2);
    if (estimatedPower < 0.000001) form.querySelector('[data-result="limitPower"]').value = estimatedPower.toExponential(3);
    else output(form, 'limitPower', estimatedPower, 6);
    if (useSpeed) output(form, 'limitRpm', estimatedRpm, 4);
    else form.querySelector('[data-result="limitRpm"]').value = 'Not evaluated';
    const scope = !useSpeed ? 'Shaft power only; no RPM check' :
      Math.abs(powerRatio - speedRatio) <= Math.max(powerRatio, speedRatio) * 1e-12 ? 'Shaft power and fan RPM' :
      powerRatio < speedRatio ? 'Shaft power' : 'Fan RPM';
    form.querySelector('[data-result="limitBasis"]').value = scope + ' (model only)';
    setUnitText(form, 'limitDiameter', unit === 'us' ? 'in' : 'mm');
    setUnitText(form, 'limitPower', unit === 'us' ? 'hp' : 'kW');
    setUnitText(form, 'limitRpm', useSpeed ? 'RPM' : '');
    message(form, ratio < 1
      ? 'The current operating point exceeds at least one entered cap in this model. The modeled bound requires lower speed, not an approved adjustment.'
      : 'This is an approximate screening bound, not an approved sheave size or motor-load check. Verify the fan curve, OEM and drive limits, and actual load.');
  };

  const calculate = form => {
    clear(form);
    message(form, '');
    const kind = form.dataset.beltDrive;
    if (!form.checkValidity()) return message(form, 'Enter positive values within the displayed input ranges.');
    if (kind === 'fan-law' && form.elements.mode) {
      if (form.elements.mode.value === 'limit') return calculateSheaveBound(form);
      if (form.elements.mode.value !== 'scale') return message(form, 'Select a supported calculation mode.');
    }
    const units = kind === 'fan-law' ? ['us', 'si'] : ['in', 'mm'];
    if (!units.includes(form.elements.unit.value)) return message(form, 'Select a supported unit system.');

    if (kind === 'fan-rpm') {
      const motorRpm = number(form, 'motorRpm');
      const motorSheave = number(form, 'motorSheave');
      const fanSheave = number(form, 'fanSheave');
      if (!validPositive([motorRpm, motorSheave, fanSheave])) return message(form, 'Enter positive motor RPM and pitch diameters.');
      if (motorRpm > 10000 || motorSheave > 2000 || fanSheave > 2000) return message(form, 'Check the entered range and units.');
      const fanRpm = motorRpm * motorSheave / fanSheave;
      const ratio = fanSheave / motorSheave;
      const beltSpeed = form.elements.unit.value === 'in'
        ? Math.PI * motorSheave * motorRpm / 12
        : Math.PI * motorSheave * motorRpm / 60000;
      output(form, 'fanRpm', fanRpm, 1);
      output(form, 'ratio', ratio, 3);
      output(form, 'beltSpeed', beltSpeed, 2);
      setUnitText(form, 'beltSpeed', form.elements.unit.value === 'in' ? 'ft/min' : 'm/s');
      message(form, 'Verify pitch diameters, maximum fan RPM, belt rating, alignment, and motor load before changing a drive.');
    }

    if (kind === 'motor-sheave') {
      const motorRpm = number(form, 'motorRpm');
      const targetFanRpm = number(form, 'targetFanRpm');
      const fanSheave = number(form, 'fanSheave');
      if (!validPositive([motorRpm, targetFanRpm, fanSheave])) return message(form, 'Enter positive motor RPM, target fan RPM, and fan-sheave pitch diameter.');
      if (motorRpm > 10000 || targetFanRpm > 10000 || fanSheave > 2000) return message(form, 'Check the entered range and units.');
      const motorSheave = fanSheave * targetFanRpm / motorRpm;
      const ratio = fanSheave / motorSheave;
      const beltSpeed = form.elements.unit.value === 'in'
        ? Math.PI * motorSheave * motorRpm / 12
        : Math.PI * motorSheave * motorRpm / 60000;
      output(form, 'motorSheave', motorSheave, 3);
      output(form, 'ratio', ratio, 3);
      output(form, 'beltSpeed', beltSpeed, 2);
      setUnitText(form, 'motorSheave', form.elements.unit.value === 'in' ? 'in' : 'mm');
      setUnitText(form, 'beltSpeed', form.elements.unit.value === 'in' ? 'ft/min' : 'm/s');
      message(form, 'Use the result as a pitch-diameter target, then select an available rated sheave and recalculate actual fan speed.');
    }

    if (kind === 'belt-length') {
      const small = number(form, 'smallSheave');
      const large = number(form, 'largeSheave');
      const center = number(form, 'centerDistance');
      if (!validPositive([small, large, center])) return message(form, 'Enter positive pitch diameters and center distance.');
      if (small > 2000 || large > 2000 || center > 10000) return message(form, 'Check the entered range and units.');
      const d = Math.min(small, large);
      const D = Math.max(small, large);
      if (center <= (D - d) / 2) return message(form, 'Center distance must be greater than half the pitch-diameter difference for an open-belt layout.');
      const length = 2 * center + Math.PI * (D + d) / 2 + ((D - d) ** 2) / (4 * center);
      const angle = Math.asin((D - d) / (2 * center)) * 180 / Math.PI;
      output(form, 'length', length, 2);
      setUnitText(form, 'length', form.elements.unit.value === 'in' ? 'in' : 'mm');
      output(form, 'smallWrap', 180 - 2 * angle, 1);
      output(form, 'largeWrap', 180 + 2 * angle, 1);
      output(form, 'ratio', D / d, 3);
      message(form, 'This is an approximate pitch length. Match the selected standard belt using the belt manufacturer’s datum/pitch-length convention and take-up range.');
    }

    if (kind === 'fan-law') {
      const rpm1 = number(form, 'rpm1');
      const rpm2 = number(form, 'rpm2');
      const airflow1 = number(form, 'airflow1');
      const pressure1 = number(form, 'pressure1');
      const power1 = number(form, 'power1');
      if (!validPositive([rpm1, rpm2, airflow1, pressure1, power1])) return message(form, 'Enter positive known and proposed operating values.');
      if (rpm1 > 10000 || rpm2 > 10000 || airflow1 > 10000000 || pressure1 > 100000 || power1 > 100000) return message(form, 'Check the entered range and units.');
      const ratio = rpm2 / rpm1;
      output(form, 'airflow2', airflow1 * ratio, 1);
      output(form, 'pressure2', pressure1 * ratio ** 2, 3);
      output(form, 'power2', power1 * ratio ** 3, 3);
      output(form, 'speedChange', (ratio - 1) * 100, 1);
      output(form, 'powerChange', (ratio ** 3 - 1) * 100, 1);
      const isUs = form.elements.unit.value === 'us';
      setUnitText(form, 'airflow2', isUs ? 'CFM' : 'm³/h');
      setUnitText(form, 'pressure2', isUs ? 'in. w.g.' : 'Pa');
      setUnitText(form, 'power2', isUs ? 'hp' : 'kW');
      message(form, 'Fan laws are a same-fan, same-system estimate. Check the fan curve, maximum RPM, motor nameplate/current, drive rating, and actual measured operating point.');
    }
  };

  document.querySelectorAll('form[data-belt-drive]').forEach(form => {
    const mode = form.dataset.beltDrive === 'fan-law' && form.elements.mode;
    if (mode) syncFanLawMode(form);
    form.addEventListener('submit', event => { event.preventDefault(); calculate(form); });
    form.addEventListener('input', () => {
      clear(form);
      message(form, form.checkValidity()
        ? 'Inputs changed. Calculate again to update the results.'
        : 'Enter positive values within the displayed input ranges.');
    });
    form.addEventListener('reset', () => window.setTimeout(() => {
      if (mode) syncFanLawMode(form);
      clear(form);
      message(form, 'Enter values and calculate.');
    }, 0));
    form.querySelectorAll('select').forEach(select => select.addEventListener('change', () => {
      if (mode && select === form.elements.limitUnit) {
        ['limitDiameter', 'limitBasePower', 'limitCapPower'].forEach(name => { form.elements[name].value = ''; });
        syncFanLawMode(form);
        clear(form);
        return message(form, 'Enter pitch diameter and power in the selected units. RPM inputs are unchanged.');
      }
      if (mode && select === mode) {
        syncFanLawMode(form);
        clear(form);
        return message(form, 'Enter values and calculate.');
      }
      calculate(form);
    }));
    calculate(form);
  });
})();
