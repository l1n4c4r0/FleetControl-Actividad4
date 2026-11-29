'use strict';
const KEYS={vehicles:'fc_vehicles',drivers:'fc_drivers',routes:'fc_routes',services:'fc_services'};
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch{return []}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const id=()=>`${Date.now()}_${Math.random().toString(16).slice(2,8)}`;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labelStatus=s=>`<span class="status status-${String(s||'').toLowerCase().replaceAll(' ','-')}">${esc(s)}</span>`;
const page=$('#page-content')?.dataset.page || (location.pathname.endsWith('index.html')||location.pathname.endsWith('/')?'index':'index');
const data={vehicles:read(KEYS.vehicles),drivers:read(KEYS.drivers),routes:read(KEYS.routes),services:read(KEYS.services)};
function setPage(html){$('#page-content').innerHTML=html;}
function emptyRow(n,msg){return `<tr><td class="empty" colspan="${n}">${msg}</td></tr>`;}
function table(headers,rows,empty){return `<div class="table-wrap"><table><thead><tr>${headers.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows||emptyRow(headers.length,empty||'No hay registros todavía.')}</tbody></table></div>`;}
function toolbar(placeholder,button=''){return `<div class="toolbar"><input class="field search" id="search" placeholder="${placeholder}">${button}</div>`;}
function formField(label,name,type='text',required=true,opts=null,full=false,placeholder=''){let input=opts?`<select name="${name}" ${required?'required':''}><option value="">Selecciona...</option>${opts.map(o=>`<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('')}</select>`:type==='textarea'?`<textarea name="${name}" rows="3" placeholder="${placeholder}"></textarea>`:`<input class="field" name="${name}" type="${type}" ${required?'required':''} ${placeholder?`placeholder="${placeholder}"`:''} ${type==='number'?'min="0"':''}>`;return `<div class="form-group ${full?'full':''}"><label>${label}${required?' *':''}</label>${input}</div>`;}
function renderCrudForm(kind,editing=null){const configs={vehicles:{title:'vehículo',fields:[['Placa','plate','text'],['Modelo','model','text'],['Tipo de vehículo','type','text'],['Capacidad de pasajeros','capacity','number'],['Kilometraje','mileage','number'],['Estado','status','select',['Disponible','En servicio','Mantenimiento','Fuera de servicio']]]},drivers:{title:'conductor',fields:[['Código interno','code','text'],['Nombre completo','name','text'],['Categoría de licencia','license','text'],['Zona asignada','zone','text'],['Estado','status','select',['Disponible','En servicio','No disponible']]]},routes:{title:'ruta',fields:[['Nombre de la ruta','name','text'],['Origen','origin','text'],['Destino','destination','text'],['Duración estimada (minutos)','duration','number'],['Descripción','description','textarea']]}};const c=configs[kind];const fields=c.fields.map(([label,name,type='text',opts])=>{const value=editing?.[name]??'';let control='';if(type==='select'){control=`<select name="${name}" required><option value="">Selecciona...</option>${opts.map(x=>`<option value="${esc(x)}" ${value===x?'selected':''}>${esc(x)}</option>`).join('')}</select>`;}else if(type==='textarea'){control=`<textarea name="${name}" rows="3">${esc(value)}</textarea>`;}else{control=`<input class="field" name="${name}" type="${type}" value="${esc(value)}" ${type==='number'?'min="0"':''} required>`;}return `<div class="form-group ${name==='description'?'full':''}"><label>${label} *</label>${control}</div>`;}).join('');return `<section class="form-panel"><div class="panel-head"><h2>${editing?'Editar':'Registrar'} ${c.title}</h2><button class="btn ghost" type="button" id="close-form">Cerrar</button></div><form id="record-form" data-kind="${kind}" data-id="${editing?.id||''}"><div class="form-grid">${fields}</div><div class="form-actions"><button class="btn" type="submit">${editing?'Guardar cambios':'Guardar registro'}</button><button class="btn ghost" type="reset">Limpiar</button></div><p class="hint">Los campos marcados con * son obligatorios. Los datos se guardan en este navegador.</p></form></section>`;}
function openForm(kind,record=null){const old=$('#record-form')?.closest('.form-panel');if(old)old.remove();const html=renderCrudForm(kind,record);$('#page-content').insertAdjacentHTML('afterbegin',html);$('#close-form').onclick=()=>$('#record-form').closest('.form-panel').remove();$('#record-form').onsubmit=e=>{e.preventDefault();const form=e.currentTarget;const fd=new FormData(form);const obj=Object.fromEntries(fd.entries());obj.id=form.dataset.id||id();const list=data[kind]; if(kind==='vehicles'){
    obj.plate=obj.plate.trim().toUpperCase();

    if(list.some(x=>x.plate===obj.plate&&x.id!==obj.id)){
        alert('Ya existe un vehículo registrado con esa placa.');
        return;
    }
    const existingVehicle=list.find(x=>x.id===obj.id);
    if(existingVehicle && Number(obj.mileage)<Number(existingVehicle.mileage)){
        alert('El kilometraje no puede ser inferior al valor que tiene registrado el vehículo.');
        return;
    }
}
if(kind==='drivers'){obj.code=obj.code.trim().toUpperCase();if(list.some(x=>x.code===obj.code&&x.id!==obj.id)){alert('Ya existe un conductor con ese código.');return;}}
if(kind==='vehicles'){obj.capacity=Number(obj.capacity);obj.mileage=Number(obj.mileage);}
if(kind==='routes')obj.duration=Number(obj.duration);
const ix=list.findIndex(x=>x.id===obj.id);if(ix>=0)list[ix]=obj;else list.push(obj);save(KEYS[kind],list);data[kind]=list;render();};};
function actions(kind,rec){return `<div class="actions">${kind==='services'?'':`<button class="btn secondary" data-edit="${kind}" data-id="${rec.id}">Editar</button>`}<button class="btn danger" data-delete="${kind}" data-id="${rec.id}">Eliminar</button></div>`;}
function bindTable(){const s=$('#search');if(s)s.addEventListener('input',()=>{$$('tbody tr').forEach(tr=>tr.style.display=tr.innerText.toLowerCase().includes(s.value.toLowerCase())?'':'none');});$$('[data-edit]').forEach(b=>b.onclick=()=>openForm(b.dataset.edit,data[b.dataset.edit].find(x=>x.id===b.dataset.id)));$$('[data-delete]').forEach(b=>b.onclick=()=>{const k=b.dataset.delete;if(k!=='services'&&data.services.some(x=>x[{vehicles:'vehicleId',drivers:'driverId',routes:'routeId'}[k]]===b.dataset.id)){alert('No se puede eliminar este registro porque está asociado a un servicio. Cancela o finaliza el servicio primero.');return;}if(confirm('¿Deseas eliminar este registro?')){const removed=data[k].find(x=>x.id===b.dataset.id);data[k]=data[k].filter(x=>x.id!==b.dataset.id);if(k==='services'&&removed){const v=data.vehicles.find(x=>x.id===removed.vehicleId),d=data.drivers.find(x=>x.id===removed.driverId);if(v&&v.status==='En servicio')v.status='Disponible';if(d&&d.status==='En servicio')d.status='Disponible';save(KEYS.vehicles,data.vehicles);save(KEYS.drivers,data.drivers);}save(KEYS[k],data[k]);render();}});}
function renderVehicles(){const rows=data.vehicles.map(v=>`<tr><td><strong>${esc(v.plate)}</strong></td><td>${esc(v.model)}</td><td>${labelStatus(v.status)}</td><td>${Number(v.mileage).toLocaleString('es-CO')} km</td><td>${esc(v.type)}</td><td>${actions('vehicles',v)}</td></tr>`).join('');setPage(`<p class="intro">Administra el inventario de vehículos de la flota.</p><section class="panel">${toolbar('Buscar por placa, modelo o estado...','<button class="btn" id="add">+ Agregar vehículo</button>')}${table(['Placa','Modelo','Estado','Kilometraje','Tipo','Acciones'],rows,'No hay vehículos. Usa “Agregar vehículo” para registrar el primero.')}</section>`);$('#add').onclick=()=>openForm('vehicles');bindTable();}
function renderDrivers(){const rows=data.drivers.map(d=>`<tr><td><strong>${esc(d.code)}</strong></td><td>${esc(d.name)}</td><td>${esc(d.license)}</td><td>${esc(d.zone)}</td><td>${labelStatus(d.status)}</td><td>${actions('drivers',d)}</td></tr>`).join('');setPage(`<p class="intro">Registra y consulta los conductores y su disponibilidad.</p><section class="panel">${toolbar('Buscar por código, nombre o zona...','<button class="btn" id="add">+ Agregar conductor</button>')}${table(['Código','Nombre','Licencia','Zona','Estado','Acciones'],rows,'No hay conductores registrados.')}</section>`);$('#add').onclick=()=>openForm('drivers');bindTable();}
function renderRoutes(){const rows=data.routes.map(r=>`<tr><td><strong>${esc(r.name)}</strong></td><td>${esc(r.origin)}</td><td>${esc(r.destination)}</td><td>${esc(r.duration)} min</td><td>${esc(r.description)}</td><td>${actions('routes',r)}</td></tr>`).join('');setPage(`<p class="intro">Define los recorridos turísticos disponibles para programar servicios.</p><section class="panel">${toolbar('Buscar por nombre, origen o destino...','<button class="btn" id="add">+ Agregar ruta</button>')}${table(['Ruta','Origen','Destino','Duración','Descripción','Acciones'],rows,'No hay rutas registradas.')}</section>`);$('#add').onclick=()=>openForm('routes');bindTable();}
function renderServices() {
  const routeOpts = data.routes.map(r => ({ value: r.id, label: r.name + ' (' + r.origin + ' → ' + r.destination + ')' }));
  const vehicleOpts = data.vehicles.filter(v => v.status === 'Disponible').map(v => ({ value: v.id, label: v.plate + ' · ' + v.model }));
  const driverOpts = data.drivers.filter(d => d.status === 'Disponible').map(d => ({ value: d.id, label: d.name + ' · ' + d.code }));

  const rows = data.services.map(s => {
    const r = data.routes.find(x => x.id === s.routeId),
          v = data.vehicles.find(x => x.id === s.vehicleId),
          d = data.drivers.find(x => x.id === s.driverId);
    return `<tr>
      <td>${esc(s.date)} ${esc(s.time)}</td>
      <td>${esc(r?.name || 'Ruta eliminada')}</td>
      <td>${esc(v?.plate || 'Vehículo eliminado')}</td>
      <td>${esc(d?.name || 'Conductor eliminado')}</td>
      <td>${labelStatus(s.status)}</td>
      <td><select class="field status-change" data-id="${s.id}">${['Programado', 'En curso', 'Finalizado', 'Cancelado'].map(x => `<option ${s.status === x ? 'selected' : ''}>${x}</option>`).join('')}</select></td>
      <td>${actions('services', s)}</td>
    </tr>`;
  }).join('');

  setPage(`
    <p class="intro">Programa servicios turísticos asignando una ruta, un vehículo y un conductor disponibles.</p>
    <div class="notice">Para crear un servicio, primero registra al menos una ruta, un vehículo disponible y un conductor disponible.</div>
    <section class="form-panel">
      <h2>Programar servicio</h2>
      <form id="service-form">
        <div class="form-grid">
          ${formField('Fecha', 'date', 'date')}
          ${formField('Hora', 'time', 'time')}
          ${formField('Ruta', 'routeId', 'text', true, routeOpts)}
          ${formField('Vehículo disponible', 'vehicleId', 'text', true, vehicleOpts)}
          ${formField('Conductor disponible', 'driverId', 'text', true, driverOpts)}
          ${formField('Descripción', 'description', 'textarea', false, null, true)}
        </div>
        <div class="form-actions"><button class="btn" type="submit">Guardar servicio</button></div>
      </form>
    </section>
    <section class="panel">
      <div class="panel-head"><h2>Servicios programados</h2></div>
      ${table(['Fecha y hora', 'Ruta', 'Vehículo', 'Conductor', 'Estado', 'Cambiar estado', 'Acciones'], rows, 'No hay servicios programados.')}
    </section>
  `);

  const form = $('#service-form');
  form.onsubmit = e => {
    e.preventDefault();

    const o = Object.fromEntries(new FormData(form).entries());

    if (!o.routeId || !o.vehicleId || !o.driverId) {
      alert('Debes registrar y seleccionar ruta, vehículo y conductor.');
      return;
    }

    const selectedDateTime = new Date(`${o.date}T${o.time}`);
    const now = new Date();

    if (!o.date || !o.time || Number.isNaN(selectedDateTime.getTime())) {
      alert('Debes ingresar una fecha y hora válidas.');
      return;
    }

    if (selectedDateTime <= now) {
      alert('No es posible programar un servicio en una fecha u hora que ya haya pasado.');
      return;
    }

    o.id = id();
    o.status = 'Programado';

    data.services.push(o);
    save(KEYS.services, data.services);

    const v = data.vehicles.find(x => x.id === o.vehicleId);
    const d = data.drivers.find(x => x.id === o.driverId);

    if (v) v.status = 'En servicio';
    if (d) d.status = 'En servicio';

    save(KEYS.vehicles, data.vehicles);
    save(KEYS.drivers, data.drivers);

    render();
  };

  $$('.status-change').forEach(sel => sel.onchange = () => {
    const s = data.services.find(x => x.id === sel.dataset.id);
    if (!s) return;
    s.status = sel.value;
    save(KEYS.services, data.services);
    const assignedV = data.vehicles.find(x => x.id === s.vehicleId),
          assignedD = data.drivers.find(x => x.id === s.driverId);
    if (s.status === 'Finalizado' || s.status === 'Cancelado') {
      if (assignedV && assignedV.status === 'En servicio') assignedV.status = 'Disponible';
      if (assignedD && assignedD.status === 'En servicio') assignedD.status = 'Disponible';
    } else {
      if (assignedV) assignedV.status = 'En servicio';
      if (assignedD) assignedD.status = 'En servicio';
    }
    save(KEYS.vehicles, data.vehicles);
    save(KEYS.drivers, data.drivers);
    render();
  });

  bindTable();
}

function renderReports(){
    setPage(`
        <p class="intro">Consulta los servicios registrados y filtra la información por estado y fechas.</p>

        <section class="panel">
            <div class="toolbar">
                <select class="field" id="report-filter">
                    <option value="Todos">Todos los estados</option>
                    ${['Programado','En curso','Finalizado','Cancelado'].map(x=>`<option>${x}</option>`).join('')}
                </select>

                <input class="field" type="date" id="start-date" aria-label="Fecha inicial">
                <input class="field" type="date" id="end-date" aria-label="Fecha final">

                <button class="btn" id="apply-filters">Aplicar filtros</button>
                <button class="btn secondary" id="clear-filters">Limpiar filtros</button>
                <button class="btn" id="export">Exportar CSV</button>
            </div>

            <p id="filter-message" class="hint"></p>

            <div id="report-table">
                ${table(['Fecha','Hora','Ruta','Vehículo','Conductor','Estado'],'','No hay datos para reportar. Programa servicios para generar información.')}
            </div>
        </section>
    `);

    const statusFilter=$('#report-filter');
    const startDate=$('#start-date');
    const endDate=$('#end-date');
    const message=$('#filter-message');

    let filteredServices=[...data.services];

    function applyFilters(){
        const start=startDate.value;
        const end=endDate.value;
        const status=statusFilter.value;

        if(start&&end&&start>end){
            message.textContent='La fecha inicial no puede ser posterior a la fecha final.';
            filteredServices=[];
            renderRows();
            return false;
        }

        message.textContent='';

        filteredServices=data.services.filter(s=>{
            const matchesStatus=status==='Todos'||s.status===status;
            const matchesStart=!start||s.date>=start;
            const matchesEnd=!end||s.date<=end;

            return matchesStatus&&matchesStart&&matchesEnd;
        });

        renderRows();
        return true;
    }

    function renderRows(){
        const rows=filteredServices.map(s=>{
            const r=data.routes.find(x=>x.id===s.routeId);
            const v=data.vehicles.find(x=>x.id===s.vehicleId);
            const d=data.drivers.find(x=>x.id===s.driverId);

            return `<tr>
                <td>${esc(s.date)}</td>
                <td>${esc(s.time)}</td>
                <td>${esc(r?.name||'—')}</td>
                <td>${esc(v?.plate||'—')}</td>
                <td>${esc(d?.name||'—')}</td>
                <td>${labelStatus(s.status)}</td>
            </tr>`;
        }).join('');

        $('#report-table').innerHTML=table(
            ['Fecha','Hora','Ruta','Vehículo','Conductor','Estado'],
            rows,
            'No hay servicios que coincidan con los filtros seleccionados.'
        );
    }

    $('#apply-filters').onclick=applyFilters;

    $('#clear-filters').onclick=()=>{
        statusFilter.value='Todos';
        startDate.value='';
        endDate.value='';
        applyFilters();
    };

    $('#export').onclick=()=>{
        if(!applyFilters())return;

        const list=filteredServices.map(s=>{
            const r=data.routes.find(x=>x.id===s.routeId);
            const v=data.vehicles.find(x=>x.id===s.vehicleId);
            const d=data.drivers.find(x=>x.id===s.driverId);

            return [
                s.date,
                s.time,
                r?.name||'',
                v?.plate||'',
                d?.name||'',
                s.status
            ];
        });

        const csv=[
            ['Fecha','Hora','Ruta','Vehiculo','Conductor','Estado'],
            ...list
        ].map(row=>
            row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')
        ).join('\n');

        const a=document.createElement('a');
        a.href=URL.createObjectURL(
            new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'})
        );
        a.download='reporte_fleetcontrol.csv';
        a.click();
        URL.revokeObjectURL(a.href);
    };

    renderRows();
}

function renderDashboard(){
  const counts=[
    ['Vehículos registrados',data.vehicles.length],
    ['Vehículos disponibles',data.vehicles.filter(x=>x.status==='Disponible').length],
    ['Conductores disponibles',data.drivers.filter(x=>x.status==='Disponible').length],
    ['Servicios programados',data.services.filter(x=>x.status==='Programado').length],
    ['Servicios en curso',data.services.filter(x=>x.status==='En curso').length],
    ['Servicios finalizados',data.services.filter(x=>x.status==='Finalizado').length],
    ['Servicios cancelados',data.services.filter(x=>x.status==='Cancelado').length]
  ];

  const rows=data.services.slice()
    .sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
    .slice(0,8)
    .map(s=>{
      const r=data.routes.find(x=>x.id===s.routeId);
      const v=data.vehicles.find(x=>x.id===s.vehicleId);
      const d=data.drivers.find(x=>x.id===s.driverId);
      return `<tr>
        <td>${esc(s.date)} ${esc(s.time)}</td>
        <td>${esc(r?.name||'—')}</td>
        <td>${esc(v?.plate||'—')}</td>
        <td>${esc(d?.name||'—')}</td>
        <td>${labelStatus(s.status)}</td>
      </tr>`;
    }).join('');

  setPage(`
    <p class="intro">Resumen general de la operación. Las cifras se actualizan con los registros almacenados.</p>
    <section class="stats">
      ${counts.map(([t,n])=>`<article class="stat"><small>${t}</small><strong>${n}</strong></article>`).join('')}
    </section>
    <section class="panel">
      <div class="panel-head">
        <h2>Servicios recientes</h2>
        <a href="servicios.html">Ver servicios →</a>
      </div>
      ${table(['Fecha y hora','Ruta','Vehículo','Conductor','Estado'],rows,'Aún no hay servicios. Registra datos para ver el resumen.')}
    </section>
    <section class="panel">
      <div class="panel-head"><h2>Datos de demostración</h2></div>
      <p class="hint">Carga registros ficticios para probar las funciones. No representan información real de una empresa.</p>
      <div class="form-actions">
        <button class="btn secondary" id="seed">Cargar datos de ejemplo</button>
        <button class="btn danger" id="clear">Eliminar todos los datos</button>
      </div>
    </section>
  `);

  $('#seed').onclick=()=>{
    if(data.vehicles.length||data.drivers.length||data.routes.length||data.services.length){
      alert('Para evitar duplicados, carga los datos de ejemplo en una base vacía.');
      return;
    }

    const v={id:id(),plate:'ABC123',model:'Renault Logan 2022',type:'Automóvil',capacity:4,mileage:32500,status:'Disponible'};
    const d={id:id(),code:'CON-001',name:'Carlos Ramírez',license:'C1',zone:'Centro',status:'Disponible'};
    const r={id:id(),name:'Recorrido Centro Histórico',origin:'Parque principal',destination:'Mirador municipal',duration:90,description:'Recorrido turístico de demostración'};

    data.vehicles=[v];
    data.drivers=[d];
    data.routes=[r];

    save(KEYS.vehicles,data.vehicles);
    save(KEYS.drivers,data.drivers);
    save(KEYS.routes,data.routes);
    render();
  };

  $('#clear').onclick=()=>{
    if(confirm('Esto eliminará todos los vehículos, conductores, rutas y servicios guardados en este navegador. ¿Continuar?')){
      Object.values(KEYS).forEach(k=>localStorage.removeItem(k));
      Object.keys(data).forEach(k=>data[k]=[]);
      render();
    }
  };
}

function render(){data.vehicles=read(KEYS.vehicles);data.drivers=read(KEYS.drivers);data.routes=read(KEYS.routes);data.services=read(KEYS.services);switch(page){case'vehiculos':renderVehicles();break;case'conductores':renderDrivers();break;case'rutas':renderRoutes();break;case'servicios':renderServices();break;case'reportes':renderReports();break;default:renderDashboard();}}
render();
