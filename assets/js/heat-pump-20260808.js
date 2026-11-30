(() => {
  const form = document.querySelector('[data-heat-pump-form]');
  if (!form) return;
  const format = (value, digits = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(value);
  const output = (name, value, digits = 2) => {
    const element = form.querySelector(`[data-result="${name}"]`);
    if (element) element.value = Number.isFinite(value) ? format(value, digits) : '';
  };
  const clear = () => form.querySelectorAll('[data-result]').forEach(element => { element.value = ''; });
  let previousUnit = form.elements.unit.value;
  const calculate = () => {
    const unit = form.elements.unit.value;
    const mode = form.elements.mode.value;
    const message = form.querySelector('[data-heat-pump-message]');
    form.querySelector('[data-load-unit]').textContent = unit === 'si' ? 'kW thermal' : 'BTU/h';
    form.querySelector('[data-thermal-unit]').textContent = unit === 'si' ? 'kWh thermal' : 'BTU thermal';
    form.querySelectorAll('[data-heating-only]').forEach(element => { element.hidden = mode !== 'heating'; });
    if (!['us', 'si'].includes(unit) || !['heating', 'cooling'].includes(mode) || !form.checkValidity()) {
      clear();
      message.textContent = 'Check the unit and mode and enter all required values within the input limits. A zero electricity rate is allowed.';
      return;
    }
    const [load, hours, cop, rate] = ['load', 'hours', 'cop', 'rate'].map(name => Number(form.elements[name].value));
    const thermalKwh = unit === 'si' ? load * hours : load * hours / 3412.141633;
    const electricalKwh = thermalKwh / cop;
    const cost = electricalKwh * rate;
    output('thermal', unit === 'si' ? thermalKwh : load * hours, 1);
    output('electricity', electricalKwh, 2);
    output('cost', cost, 2);
    output('hourlyCost', cost / hours, 3);
    if (mode === 'heating') {
      const resistanceCost = thermalKwh * rate;
      output('resistanceCost', resistanceCost, 2);
      output('savings', resistanceCost - cost, 2);
    } else {
      form.querySelector('[data-result="resistanceCost"]').value = '';
      form.querySelector('[data-result="savings"]').value = '';
    }
    message.textContent = mode === 'heating' ? 'Estimated electricity use and cost at the stated heating load and COP. The comparison assumes resistance heat at COP 1.' : 'Estimated electricity use and cost at the stated cooling load and COP.';
  };
  form.addEventListener('submit', event => { event.preventDefault(); calculate(); });
  form.addEventListener('reset', () => { previousUnit = 'us'; setTimeout(calculate, 0); });
  form.querySelectorAll('input,select').forEach(element => element.addEventListener(element.tagName === 'SELECT' ? 'change' : 'input', () => {
    if (element.name === 'unit') {
      const nextUnit = form.elements.unit.value;
      const load = form.elements.load;
      if (['us', 'si'].includes(nextUnit)) {
        if (load.validity.valid && nextUnit !== previousUnit) {
          const value = Number(load.value);
          load.value = nextUnit === 'si' ? (value * 0.0002930710702).toFixed(4) : (value / 0.0002930710702).toFixed(2);
        }
        previousUnit = nextUnit;
      }
    }
    calculate();
  }));
  calculate();
})();
