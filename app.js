(() => {
  "use strict";
  const BONDS = [
    {name:"C–H", energy:413},{name:"C–C",energy:347},{name:"C=C",energy:614},{name:"C≡C",energy:839},
    {name:"C–O",energy:358},{name:"C=O",energy:743},{name:"C=O (in CO₂)",energy:799},{name:"C–N",energy:305},
    {name:"C=N",energy:615},{name:"C≡N",energy:891},{name:"O–H",energy:463},{name:"O–O",energy:146},
    {name:"O=O",energy:498},{name:"N–H",energy:391},{name:"N–N",energy:163},{name:"N=N",energy:418},
    {name:"N≡N",energy:945},{name:"H–H",energy:436},{name:"H–Cl",energy:431},{name:"C–Cl",energy:339},
    {name:"C–F",energy:485},{name:"C–Br",energy:276},{name:"S–H",energy:347},{name:"S=O",energy:523}
  ];
  const $ = id => document.getElementById(id);
  const fmt = n => Number(n).toLocaleString("en-CA",{maximumFractionDigits:2});
  let rowId = 0;

  function createRow(side, bondName = "C–H", count = 1, energy = null) {
    const id = ++rowId;
    const row = document.createElement("div");
    row.className = "bond-row";
    row.dataset.rowId = id;
    const select = document.createElement("select");
    select.setAttribute("aria-label","Bond type");
    BONDS.forEach(b => {
      const option = document.createElement("option");
      option.value = b.name; option.textContent = b.name;
      option.selected = b.name === bondName; select.append(option);
    });
    const customOption = document.createElement("option");
    customOption.value = "custom"; customOption.textContent = "Custom…";
    select.append(customOption);
    if (!BONDS.some(b=>b.name===bondName)) select.value="custom";
    const countInput = document.createElement("input");
    countInput.type="number"; countInput.min="0"; countInput.step="1"; countInput.value=count;
    countInput.setAttribute("aria-label","Number of bonds");
    const energyInput = document.createElement("input");
    energyInput.type="number"; energyInput.min="0"; energyInput.step="any";
    energyInput.className="energy-input"; energyInput.setAttribute("aria-label","Bond enthalpy in kilojoules per mole");
    const chosen = BONDS.find(b=>b.name===bondName);
    energyInput.value = energy ?? (chosen ? chosen.energy : "");
    energyInput.placeholder="e.g. 413";
    select.addEventListener("change",()=>{
      const b=BONDS.find(item=>item.name===select.value);
      if(b) energyInput.value=b.energy;
      else energyInput.value="";
      calculate();
    });
    [countInput,energyInput].forEach(input=>input.addEventListener("input",calculate));
    const remove=document.createElement("button");
    remove.type="button"; remove.className="remove-row"; remove.textContent="×";
    remove.setAttribute("aria-label","Remove this bond row");
    remove.addEventListener("click",()=>{row.remove(); if(!$(side+"-rows").children.length) createRow(side); calculate();});
    row.append(select,countInput,energyInput,remove);
    $(side+"-rows").append(row);
    return row;
  }

  function sum(side) {
    let total=0, valid=true;
    $(side+"-rows").querySelectorAll(".bond-row").forEach(row=>{
      const inputs=row.querySelectorAll("input");
      const count=Number(inputs[0].value), energy=Number(inputs[1].value);
      if(inputs[0].value==="" || inputs[1].value==="" || !Number.isFinite(count) || !Number.isFinite(energy) || count<0 || energy<0) {valid=false;return;}
      total += count*energy;
    });
    return {total,valid};
  }

  function calculate() {
    const broken=sum("broken"), formed=sum("formed");
    $("broken-total").textContent=fmt(broken.total)+" kJ/mol";
    $("formed-total").textContent=fmt(formed.total)+" kJ/mol";
    $("result-broken").textContent=fmt(broken.total)+" kJ/mol";
    $("result-formed").textContent=fmt(formed.total)+" kJ/mol";
    const valid=broken.valid&&formed.valid;
    const result=broken.total-formed.total;
    $("result").innerHTML=valid ? fmt(result)+' <small>kJ/mol</small>' : '— <small>check inputs</small>';
    $("equation").textContent=valid ? fmt(broken.total)+" − "+fmt(formed.total)+" = "+fmt(result) : "Complete all bond values";
    $("result-description").textContent=!valid ? "Enter a valid bond count and bond enthalpy for every row." : result<0 ? "Exothermic estimate — forming the product bonds releases more energy than breaking the reactant bonds absorbs." : result>0 ? "Endothermic estimate — breaking the reactant bonds absorbs more energy than forming the product bonds releases." : "The estimated energy absorbed and released is balanced.";
  }

  document.querySelectorAll("[data-add]").forEach(button=>button.addEventListener("click",()=>{createRow(button.dataset.add);calculate();}));
  $("reset-button").addEventListener("click",()=>{
    $("broken-rows").replaceChildren(); $("formed-rows").replaceChildren();
    createRow("broken");createRow("formed");calculate();
  });
  $("example-button").addEventListener("click",()=>{
    $("broken-rows").replaceChildren();$("formed-rows").replaceChildren();
    createRow("broken","C–H",4);createRow("broken","O=O",2);
    createRow("formed","C=O (in CO₂)",2);createRow("formed","O–H",4);
    calculate();
  });
  BONDS.forEach(b=>{
    const item=document.createElement("div");item.className="reference-item";
    const name=document.createElement("span");name.textContent=b.name;
    const value=document.createElement("strong");value.textContent=b.energy;
    item.append(name,value);$("reference-grid").append(item);
  });
  createRow("broken");createRow("formed");calculate();
})();