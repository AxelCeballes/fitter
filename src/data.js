export const plans = [
  { id: 'libre', name: 'Pase Libre Musculación', short: 'Pase Libre', price: 35000, color: 'lime' },
  { id: '3x', name: '3 veces por semana', short: '3 veces / semana', price: 28000, color: 'blue' },
  { id: 'clase', name: 'Clase suelta', short: 'Clase suelta', price: 5000, color: 'amber' },
]
const today = new Date(); today.setHours(0,0,0,0)
const plus = n => { const d = new Date(today); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10) }
export const initialMembers = [
  { id:'m1', firstName:'Santiago', lastName:'Pereyra', dni:'32456789', phone:'11 4567-8901', birthDate:'1994-03-17', goal:'Ganar fuerza', planId:'libre', expiry:plus(18), active:true, initials:'SP', color:'violet' },
  { id:'m2', firstName:'Lucía', lastName:'Fernández', dni:'40123876', phone:'11 6123-4589', birthDate:'1998-07-02', goal:'Mejorar resistencia', planId:'3x', expiry:plus(2), active:true, initials:'LF', color:'rose' },
  { id:'m3', firstName:'Mateo', lastName:'González', dni:'28934567', phone:'11 3344-2233', birthDate:'1988-11-24', goal:'Bajar de peso', planId:'libre', expiry:plus(-6), active:true, initials:'MG', color:'blue' },
  { id:'m4', firstName:'Camila', lastName:'Rodríguez', dni:'43671234', phone:'11 5032-1188', birthDate:'2001-01-30', goal:'Tonificar', planId:'3x', expiry:plus(12), active:true, initials:'CR', color:'amber' },
  { id:'m5', firstName:'Tomás', lastName:'Benítez', dni:'35789012', phone:'11 2890-1744', birthDate:'1993-09-08', goal:'Ganar masa muscular', planId:'libre', expiry:plus(-14), active:false, initials:'TB', color:'teal' },
  { id:'m6', firstName:'Valentina', lastName:'López', dni:'41987654', phone:'11 6771-2050', birthDate:'1999-05-14', goal:'Bienestar general', planId:'clase', expiry:plus(25), active:true, initials:'VL', color:'pink' },
  { id:'m7', firstName:'Joaquín', lastName:'Martínez', dni:'30124567', phone:'11 4141-9090', birthDate:'1990-12-09', goal:'Preparación física', planId:'libre', expiry:plus(1), active:true, initials:'JM', color:'orange' },
]
export const initialPayments = [
  { id:'p1', memberId:'m1', amount:35000, method:'Transferencia', date:today.toISOString(), concept:'Pase Libre' },
  { id:'p2', memberId:'m2', amount:28000, method:'Mercado Pago', date:new Date(today-86400000).toISOString(), concept:'3 veces / semana' },
  { id:'p3', memberId:'m4', amount:35000, method:'Efectivo', date:new Date(today-86400000*2).toISOString(), concept:'Pase Libre' },
  { id:'p4', memberId:'m6', amount:5000, method:'Efectivo', date:new Date(today-86400000*3).toISOString(), concept:'Clase suelta' },
]
export const initialAttendance = [
  { id:'a1', memberId:'m1', date:new Date(today.setHours(8,12)).toISOString() },
  { id:'a2', memberId:'m4', date:new Date(today.setHours(8,35)).toISOString() },
  { id:'a3', memberId:'m7', date:new Date(today.setHours(9,2)).toISOString() },
]
export const routineDays = [
 { id:'d1', name:'Día 1', focus:'Tren superior', exercises:[{ name:'Press banca con barra', sets:4, reps:'10', rest:90, note:'Controlá la bajada' },{ name:'Remo con mancuerna', sets:3, reps:'12 c/lado', rest:60, note:'' },{ name:'Press militar', sets:3, reps:'10', rest:75, note:'' }] },
 { id:'d2', name:'Día 2', focus:'Tren inferior', exercises:[{ name:'Sentadilla con barra', sets:4, reps:'8', rest:120, note:'Espalda neutra' },{ name:'Peso muerto rumano', sets:3, reps:'10', rest:90, note:'' },{ name:'Prensa 45°', sets:3, reps:'12', rest:75, note:'' }] },
 { id:'d3', name:'Día 3', focus:'Full body', exercises:[{ name:'Peso muerto', sets:4, reps:'6', rest:120, note:'Técnica primero' },{ name:'Dominadas asistidas', sets:3, reps:'8', rest:90, note:'' }] },
]
export const money = n => new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(n)
export const daysLeft = value => Math.ceil((new Date(value+'T00:00:00')-new Date(new Date().toDateString()))/86400000)
export const memberStatus = m => !m.active ? 'inactive' : daysLeft(m.expiry)<0 ? 'expired' : daysLeft(m.expiry)<=5 ? 'soon' : 'active'
