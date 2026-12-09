import React, {useRef, useState} from "react";

const vehicles = [
  {name:"Triumph Bonneville", image:"bonneville.png", mileage:35, litres:18, entries:[["Petrol",8,1000],["Service",5,600],["Petrol",2,800]]},
  {name:"Ford Mustang", image:"mustang.png", mileage:18, litres:30, entries:[["Petrol",7,1500],["Service",4,900],["Petrol",1,1500]]}
];
const rupees = new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2,minimumFractionDigits:0});
const icons = {
  Home:"M3 11 12 3l9 8v10h-6v-7H9v7H3Z",
  Garage:"M2 15l2-7h15l3 7v5h-3v-2H5v2H2ZM3 14h18M6 16h2m8 0h2",
  Compare:"M12 3v17m-5 1h10M3 6h18M5 6l-4 9h8Zm14 0-4 9h8Z",
  Profile:"M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21c0-9 18-9 18 0Z"
};
function Icon({name}) {
  return <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]}/></svg>;
}
export default function Dashboard({route,openAccount}) {
  const [selected,select]=useState(0);
  const [logs,setLogs]=useState(()=>vehicles.map(v=>v.entries));
  const formDialog=useRef(null);
  const vehicle=vehicles[selected];
  const totals=logs.map(entries=>entries.reduce((sum,[kind,,amount])=>({...sum,[kind]:sum[kind]+amount}),{Petrol:0,Service:0}));
  const totalsHere=totals[selected];
  const active=route==="#compare"?"Compare":route==="#overview"?"Home":"Garage";
  function addExpense(event) {
    event.preventDefault();
    const fields=new FormData(event.currentTarget);
    const entry=[fields.get("kind"),Number(fields.get("day")),Number(fields.get("amount"))];
    setLogs(previous=>previous.map((list,index)=>index===selected?[entry,...list].sort((a,b)=>b[1]-a[1]):list));
    formDialog.current.close();
    event.currentTarget.reset();
  }
  return <div className={'workspace view-'+active.toLowerCase()}>
    <header className="appbar"><a href="#home" aria-label="PetrolHead landing page">&#8592;</a><strong>{active==="Compare"?"Compare vehicles":"PetrolHead"}</strong><button onClick={openAccount} aria-label="Profile"><Icon name="Profile"/></button></header>
    <main className="app-content">
      {active==="Garage" && <><h1>My garage</h1><div className="fleet">{vehicles.map((v,i)=><a href="#overview" key={v.name} onClick={()=>select(i)}>
        <img src={v.image} alt={v.name}/><div><strong>{v.name}</strong><span>Petrol</span><span>{v.mileage} km/L</span></div>
      </a>)}</div></>}
      {active==="Home" && <><section className="detail">
        <select aria-label="Choose vehicle" value={selected} onChange={e=>select(Number(e.target.value))}>{vehicles.map((v,i)=><option key={v.name} value={i}>{v.name}</option>)}</select>
        <img src={vehicle.image} alt={vehicle.name}/>
        <div className="expense-body"><span>December expenses</span><h1>{rupees.format(totalsHere.Petrol+totalsHere.Service)}</h1>
        {["Petrol","Service"].map(k=><div className="line" key={k}><span>{k==="Petrol"?"Fuel":k}</span><b>{rupees.format(totalsHere[k])}</b></div>)}
        <button className="add" onClick={()=>formDialog.current.showModal()}>＋ Add expense</button></div>
      </section><section className="recent"><h2>Recent expenses</h2>{logs[selected].map(([kind,day,amount],i)=><div className="line" key={i}><span>{kind} <small>{day} Dec</small></span><b>{rupees.format(amount)}</b></div>)}</section></>}
      {active==="Compare" && <section className="comparison"><h2>December 2026</h2><div className="pair">{vehicles.map(v=><div key={v.name}><img src={v.image} alt=""/><strong>{v.name}</strong></div>)}</div>
        {[["Mileage",vehicles.map(v=>v.mileage+" km/L")],["Fuel used",vehicles.map(v=>v.litres+" L")],["Fuel cost",totals.map(t=>rupees.format(t.Petrol))],["Service",totals.map(t=>rupees.format(t.Service))]].map(([label,values])=><div className="metric" key={label}><small>{label}</small><div className="pair">{values.map((value,i)=><b key={i}>{value}</b>)}</div></div>)}</section>}
    </main>
    <nav className="dock" aria-label="Dashboard navigation">{[["Home","#overview"],["Garage","#garage"],["Compare","#compare"]].map(([name,href])=><a key={name} href={href} aria-label={name} aria-current={name===active?"page":undefined}><Icon name={name}/>{name===active&&name}</a>)}<button onClick={openAccount} aria-label="Profile"><Icon name="Profile"/></button></nav>
    <dialog ref={formDialog}><form className="expense-form" onSubmit={addExpense}><h2>Add expense</h2><p>{vehicle.name} · December 2026</p><label>Type<select name="kind"><option>Petrol</option><option>Service</option></select></label><label>Day in December<input name="day" type="number" min="1" max="31" defaultValue="9" required/></label><label>Amount (₹)<input name="amount" type="number" min=".01" step=".01" required/></label><button className="add">Save expense</button><button type="button" onClick={()=>formDialog.current.close()}>Cancel</button></form></dialog>
  </div>;
}
