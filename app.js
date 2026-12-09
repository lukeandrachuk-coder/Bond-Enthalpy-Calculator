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

  function drawChart(brokenTotal, formedTotal, valid) {
    const svg = $("energy-chart");
    const ns = "http://www.w3.org/2000/svg";
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const add = (tag, attrs, text) => {
      const el = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,String(value)));
      if(text !== undefined) el.textContent=text;
      svg.append(el); return el;
    };
    if (!valid) {
      add("text",{x:320,y:130,"text-anchor":"middle",fill:"#8291a2","font-size":14},"Complete the bond values to view the chart");
      $("chart-note").textContent="Enter valid values in both bond lists.";
      $("chart-delta").textContent="ΔH: —";
      return;
    }
    const max=Math.max(brokenTotal,formedTotal,1)*1.18;
    const top=24, base=194, chartHeight=150;
    [0,0.25,0.5,0.75,1].forEach((fraction,i)=>{
      const y=base-chartHeight*fraction;
      add("line",{x1:76,y1:y,x2:600,y2:y,stroke:"#e8edf1","stroke-width":1});
      add("text",{x:62,y:y+4,"text-anchor":"end",fill:"#8795a5","font-size":10},Math.round(max*fraction).toLocaleString("en-CA"));
    });
    add("line",{x1:76,y1:base,x2:600,y2:base,stroke:"#b9c5d0","stroke-width":1.5});
    add("text",{x:18,y:15,fill:"#68798c","font-size":10},"kJ/mol");
    const bars=[{x:190,value:brokenTotal,color:"#e6a04f",label:"Bonds broken"},{x:390,value:formedTotal,color:"#42ae83",label:"Bonds formed"}];
    bars.forEach(b=>{
      const h=b.value/max*chartHeight;
      add("rect",{x:b.x,y:base-h,width:76,height:Math.max(h,0),rx:7,fill:b.color,opacity:.92});
      add("text",{x:b.x+38,y:Math.max(base-h-10,top-5),"text-anchor":"middle",fill:"#263648","font-size":12,"font-weight":600},fmt(b.value));
      add("text",{x:b.x+38,y:base+23,"text-anchor":"middle",fill:"#627286","font-size":11},b.label);
    });
    const delta=brokenTotal-formedTotal;
    $("chart-note").textContent=delta<0?"More energy is released than absorbed.":delta>0?"More energy is absorbed than released.":"Energy absorbed and released are equal.";
    $("chart-delta").textContent="ΔH: "+fmt(delta)+" kJ/mol";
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
    drawChart(broken.total,formed.total,valid);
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