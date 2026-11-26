// ═══════════════════════════════════════════════════════════════
// Colecciones & Documentos CRUD — Firestore version
// Soporte genérico para subcolecciones
// ═══════════════════════════════════════════════════════════════

let collections = {};
let documents = {};
let currentView = 'dashboard';
let editingCollectionId = null;
let editingDocumentId = null;
let editorFields = [];
let currentParentDoc = null; // Documento padre actual al ver subcolecciones

// ── Init ──
async function init() {
  await loadData();
  await ensureClientesCollection();
  await ensurePedidosCollection();
  await ensureDetallePedidoCollection();
  bindNav();
  switchView('dashboard');
}

async function ensureClientesCollection() {
  if (collections['clientes'] && (documents['clientes']||[]).length > 0) return;

  const clientesCollection = {
    id: 'clientes',
    name: 'Clientes',
    icon: '👤',
    description: 'Clientes del negocio',
    complexity: 'simple',
    coleccion_padre: null,
    campo_referencia: null,
    campos_calculo_total: null,
    fields: [
      {name:'nombre',type:'text',label:'Nombre',required:true},
      {name:'email',type:'text',label:'Email',required:true},
      {name:'telefono',type:'text',label:'Teléfono',required:false},
      {name:'direccion',type:'text',label:'Dirección',required:false},
      {name:'ciudad',type:'text',label:'Ciudad',required:false},
      {name:'fecha_registro',type:'date',label:'Fecha Registro',required:true},
      {name:'activo',type:'boolean',label:'Activo',required:false}
    ]
  };

  const clientesDocs = [
    { id:'seed_cliente_1', nombre:'Juan Pérez', email:'juan.perez@email.com', telefono:'123456789', direccion:'Calle Mayor 123', ciudad:'Buenos Aires', fecha_registro:'2026-01-15', activo:true },
    { id:'seed_cliente_2', nombre:'María García', email:'maria.garcia@email.com', telefono:'987654321', direccion:'Av. Libertador 456', ciudad:'Córdoba', fecha_registro:'2026-02-20', activo:true },
    { id:'seed_cliente_3', nombre:'Carlos López', email:'carlos.lopez@email.com', telefono:'555123456', direccion:'Calle San Martín 789', ciudad:'Rosario', fecha_registro:'2026-03-10', activo:true },
    { id:'seed_cliente_4', nombre:'Ana Martínez', email:'ana.martinez@email.com', telefono:'555987654', direccion:'Boulevard Oroño 321', ciudad:'Santa Fe', fecha_registro:'2026-04-05', activo:false },
    { id:'seed_cliente_5', nombre:'Roberto Sánchez', email:'roberto.sanchez@email.com', telefono:'555555123', direccion:'Calle Belgrano 654', ciudad:'Mendoza', fecha_registro:'2026-05-12', activo:true },
    { id:'seed_cliente_6', nombre:'Laura Fernández', email:'laura.fernandez@email.com', telefono:'555456789', direccion:'Av. Argentina 987', ciudad:'Tucumán', fecha_registro:'2026-06-01', activo:true },
    { id:'seed_cliente_7', nombre:'Pedro Álvarez', email:'pedro.alvarez@email.com', telefono:'555321654', direccion:'Calle Mitre 147', ciudad:'Salta', fecha_registro:'2026-06-15', activo:true },
    { id:'seed_cliente_8', nombre:'Sofía Romero', email:'sofia.romero@email.com', telefono:'555654321', direccion:'San Juan 258', ciudad:'Entre Ríos', fecha_registro:'2026-07-01', activo:false },
    { id:'seed_cliente_9', nombre:'Diego Torres', email:'diego.torres@email.com', telefono:'555789123', direccion:'Calle Urquiza 369', ciudad:'Chaco', fecha_registro:'2026-07-10', activo:true },
    { id:'seed_cliente_10', nombre:'Valentina Díaz', email:'valentina.diaz@email.com', telefono:'555147258', direccion:'Av. Sarmiento 741', ciudad:'Neuquén', fecha_registro:'2026-07-12', activo:true }
  ];

  try {
    if (!collections['clientes']) {
      await db.collection('schemas').doc('clientes').set({
        name: clientesCollection.name,
        icon: clientesCollection.icon,
        description: clientesCollection.description,
        complexity: clientesCollection.complexity,
        fields: clientesCollection.fields,
        coleccion_padre: clientesCollection.coleccion_padre,
        campo_referencia: clientesCollection.campo_referencia,
        campos_calculo_total: clientesCollection.campos_calculo_total
      });
      collections['clientes'] = clientesCollection;
    }

    if (!documents['clientes']) documents['clientes'] = [];
    const existingIds = new Set(documents['clientes'].map(d => d.id));
    for (const doc of clientesDocs) {
      if (!existingIds.has(doc.id)) {
        await db.collection('articles').doc(doc.id).set({
          schemaId: 'clientes',
          ...doc
        });
        documents['clientes'].push(doc);
      }
    }
  } catch (e) {
    console.error('Error creating Clientes collection:', e);
  }
}

async function ensurePedidosCollection() {
  const pedidosCollection = {
    id: 'pedidos',
    name: 'Pedidos',
    icon: '📦',
    description: 'Pedidos de clientes',
    complexity: 'medium',
    coleccion_padre: null,
    campo_referencia: null,
    campos_calculo_total: null,
    fields: [
      {name:'numero_pedido',type:'text',label:'N° Pedido',required:true},
      {name:'cliente_id',type:'reference',label:'Cliente',required:true,references:'clientes'},
      {name:'fecha',type:'date',label:'Fecha',required:true},
      {name:'total',type:'number',label:'Total',required:true,min:0,step:0.01},
      {name:'estado',type:'select',label:'Estado',required:true,options:['Pendiente','En proceso','Completado','Cancelado']},
      {name:'metodo_pago',type:'select',label:'Método de pago',required:false,options:['Efectivo','Tarjeta crédito','Tarjeta débito','Transferencia']},
      {name:'observaciones',type:'textarea',label:'Observaciones',required:false}
    ]
  };

  const pedidosDocs = [
    { id:'seed_pedido_1', numero_pedido:'PED-001', cliente_id:'seed_cliente_1', fecha:'2026-07-01', total:15000, estado:'Completado', metodo_pago:'Efectivo', observaciones:'Entrega rapida' },
    { id:'seed_pedido_2', numero_pedido:'PED-002', cliente_id:'seed_cliente_2', fecha:'2026-07-05', total:8500, estado:'En proceso', metodo_pago:'Tarjeta crédito', observaciones:'' },
    { id:'seed_pedido_3', numero_pedido:'PED-003', cliente_id:'seed_cliente_3', fecha:'2026-07-10', total:23000, estado:'Pendiente', metodo_pago:'Transferencia', observaciones:'Llamar antes de entregar' },
    { id:'seed_pedido_4', numero_pedido:'PED-004', cliente_id:'seed_cliente_1', fecha:'2026-07-12', total:4200, estado:'Completado', metodo_pago:'Tarjeta débito', observaciones:'' },
    { id:'seed_pedido_5', numero_pedido:'PED-005', cliente_id:'seed_cliente_5', fecha:'2026-07-14', total:31500, estado:'Pendiente', metodo_pago:'Efectivo', observaciones:'Pedido grande' }
  ];

  try {
    if (!collections['pedidos']) {
      await db.collection('schemas').doc('pedidos').set({
        name: pedidosCollection.name,
        icon: pedidosCollection.icon,
        description: pedidosCollection.description,
        complexity: pedidosCollection.complexity,
        fields: pedidosCollection.fields,
        coleccion_padre: pedidosCollection.coleccion_padre,
        campo_referencia: pedidosCollection.campo_referencia,
        campos_calculo_total: pedidosCollection.campos_calculo_total
      });
      collections['pedidos'] = pedidosCollection;
    }

    if (!documents['pedidos']) documents['pedidos'] = [];
    const existingIds = new Set(documents['pedidos'].map(d => d.id));
    for (const doc of pedidosDocs) {
      if (!existingIds.has(doc.id)) {
        await db.collection('articles').doc(doc.id).set({
          schemaId: 'pedidos',
          ...doc
        });
        documents['pedidos'].push(doc);
      }
    }
  } catch (e) {
    console.error('Error creating Pedidos collection:', e);
  }
}

async function ensureDetallePedidoCollection() {
  const PRODUCT_COLLECTIONS = ['fruta','lacteo','electronica'];

  const detalleCollection = {
    id: 'detalle_pedido',
    name: 'Detalle Pedido',
    icon: '📋',
    description: 'Detalles/ítems de cada pedido',
    complexity: 'simple',
    coleccion_padre: 'pedidos',
    campo_referencia: 'pedido_id',
    campos_calculo_total: 'subtotal',
    fields: [
      {name:'pedido_id',type:'text',label:'Pedido',required:true},
      {name:'coleccion_producto',type:'select',label:'Categoría',required:true,options:['Frutas y Verduras','Lácteos','Electrónica']},
      {name:'producto_id',type:'text',label:'Producto',required:true},
      {name:'articulo',type:'text',label:'Artículo',required:true},
      {name:'cantidad',type:'number',label:'Cantidad',required:true,min:1},
      {name:'precio_unitario',type:'number',label:'Precio Unitario',required:true,min:0,step:0.01},
      {name:'subtotal',type:'number',label:'Subtotal',required:false,min:0,step:0.01}
    ]
  };

  const detalleDocs = [
    { id:'seed_detalle_1', pedido_id:'seed_pedido_1', coleccion_producto:'Frutas y Verduras', producto_id:'seed_fruta_1', articulo:'Manzana Roja', cantidad:10, precio_unitario:350, subtotal:3500 },
    { id:'seed_detalle_2', pedido_id:'seed_pedido_1', coleccion_producto:'Lácteos', producto_id:'seed_lacteo_1', articulo:'Leche La Serenísima', cantidad:5, precio_unitario:890, subtotal:4450 },
    { id:'seed_detalle_3', pedido_id:'seed_pedido_1', coleccion_producto:'Lácteos', producto_id:'seed_lacteo_3', articulo:'Queso Cremoso', cantidad:2, precio_unitario:1450, subtotal:2900 },
    { id:'seed_detalle_4', pedido_id:'seed_pedido_2', coleccion_producto:'Electrónica', producto_id:'seed_elec_1', articulo:'Auriculares BT', cantidad:1, precio_unitario:189999, subtotal:189999 },
    { id:'seed_detalle_5', pedido_id:'seed_pedido_3', coleccion_producto:'Electrónica', producto_id:'seed_elec_2', articulo:'Monitor 27"', cantidad:1, precio_unitario:349999, subtotal:349999 },
    { id:'seed_detalle_6', pedido_id:'seed_pedido_3', coleccion_producto:'Electrónica', producto_id:'seed_elec_3', articulo:'Teclado Mecánico', cantidad:2, precio_unitario:45999, subtotal:91998 },
    { id:'seed_detalle_7', pedido_id:'seed_pedido_5', coleccion_producto:'Frutas y Verduras', producto_id:'seed_fruta_3', articulo:'Banana', cantidad:20, precio_unitario:580, subtotal:11600 },
    { id:'seed_detalle_8', pedido_id:'seed_pedido_5', coleccion_producto:'Lácteos', producto_id:'seed_lacteo_2', articulo:'Yogur Griego', cantidad:10, precio_unitario:650, subtotal:6500 }
  ];

  try {
    if (!collections['detalle_pedido']) {
      await db.collection('schemas').doc('detalle_pedido').set({
        name: detalleCollection.name,
        icon: detalleCollection.icon,
        description: detalleCollection.description,
        complexity: detalleCollection.complexity,
        fields: detalleCollection.fields,
        coleccion_padre: detalleCollection.coleccion_padre,
        campo_referencia: detalleCollection.campo_referencia,
        campos_calculo_total: detalleCollection.campos_calculo_total
      });
      collections['detalle_pedido'] = detalleCollection;
    }

    if (!documents['detalle_pedido']) documents['detalle_pedido'] = [];
    const existingIds = new Set(documents['detalle_pedido'].map(d => d.id));
    for (const doc of detalleDocs) {
      if (!existingIds.has(doc.id)) {
        await db.collection('articles').doc(doc.id).set({
          schemaId: 'detalle_pedido',
          ...doc
        });
        documents['detalle_pedido'].push(doc);
      }
    }
  } catch (e) {
    console.error('Error creating Detalle Pedido collection:', e);
  }
}

// ══════════════════════════════════════════
// FIRESTORE STORAGE
// ══════════════════════════════════════════
async function loadData() {
  // Reset de los maps en memoria: evita duplicados si se llama varias veces (Refrescar)
  for (const k of Object.keys(documents)) delete documents[k];
  for (const k of Object.keys(collections)) delete collections[k];
  try {
    const collectionsSnap = await db.collection('schemas').get();
    collectionsSnap.forEach(doc => {
      collections[doc.id] = { id: doc.id, ...doc.data() };
    });

    const documentsSnap = await db.collection('articles').get();
    documentsSnap.forEach(doc => {
      const data = doc.data();
      const collectionId = data.schemaId;
      if (!collectionId) return;
      if (!documents[collectionId]) documents[collectionId] = [];
      documents[collectionId].push({ id: doc.id, ...data });
    });
  } catch (e) {
    console.error('Error loading from Firestore:', e);
  }

  if (Object.keys(collections).length === 0) await seedDefaults();
}

async function saveCollectionToFirestore(collection) {
  await db.collection('schemas').doc(collection.id).set({
    name: collection.name,
    icon: collection.icon,
    description: collection.description,
    complexity: collection.complexity,
    fields: collection.fields,
    coleccion_padre: collection.coleccion_padre || null,
    campo_referencia: collection.campo_referencia || null,
    campos_calculo_total: collection.campos_calculo_total || null
  });
}

async function deleteCollectionFromFirestore(id) {
  await db.collection('schemas').doc(id).delete();
}

async function saveDocumentToFirestore(collectionId, document) {
  await db.collection('articles').doc(document.id).set({
    schemaId: collectionId,
    ...document
  });
}

async function deleteDocumentFromFirestore(documentId) {
  await db.collection('articles').doc(documentId).delete();
}

async function seedDefaults() {
  const defaults = {
    fruta: {
      id:'fruta', name:'Frutas y Verduras', icon:'🍎', description:'Productos frescos con peso y origen', complexity:'simple',
      coleccion_padre: null, campo_referencia: null, campos_calculo_total: null,
      fields:[
        {name:'nombre',type:'text',label:'Nombre',required:true},
        {name:'precio_kg',type:'number',label:'Precio por kg',required:true,min:0,step:0.01},
        {name:'stock_kg',type:'number',label:'Stock (kg)',required:true,min:0,step:0.1},
        {name:'origen',type:'text',label:'Origen',required:false},
        {name:'organico',type:'boolean',label:'Orgánico',required:false},
        {name:'vencimiento',type:'date',label:'Vencimiento',required:true}
      ]
    },
    lacteo: {
      id:'lacteo', name:'Lácteos', icon:'🧀', description:'Leches, quesos y yogures', complexity:'medium',
      coleccion_padre: null, campo_referencia: null, campos_calculo_total: null,
      fields:[
        {name:'nombre',type:'text',label:'Nombre',required:true},
        {name:'marca',type:'text',label:'Marca',required:true},
        {name:'precio',type:'number',label:'Precio',required:true,min:0,step:0.01},
        {name:'stock',type:'number',label:'Unidades',required:true,min:0},
        {name:'tipo_leche',type:'select',label:'Tipo de leche',required:true,options:['Entera','Descremada','Semidescremada','Sin lactosa']},
        {name:'temperatura',type:'text',label:'Temp. conservación',required:false},
        {name:'vencimiento',type:'date',label:'Vencimiento',required:true},
        {name:'peso_gr',type:'number',label:'Peso (g)',required:false,min:0},
        {name:'sin_lactosa',type:'boolean',label:'Sin lactosa',required:false}
      ]
    },
    electronica: {
      id:'electronica', name:'Electrónica', icon:'📱', description:'Productos tecnológicos', complexity:'complex',
      coleccion_padre: null, campo_referencia: null, campos_calculo_total: null,
      fields:[
        {name:'nombre',type:'text',label:'Nombre',required:true},
        {name:'marca',type:'text',label:'Marca',required:true},
        {name:'modelo',type:'text',label:'Modelo',required:true},
        {name:'precio',type:'number',label:'Precio',required:true,min:0,step:0.01},
        {name:'stock',type:'number',label:'Unidades',required:true,min:0},
        {name:'categoria',type:'select',label:'Categoría',required:true,options:['Audio','Video','Computación','Celulares','Accesorios','Cocina']},
        {name:'voltaje',type:'text',label:'Voltaje',required:false},
        {name:'garantia_meses',type:'number',label:'Garantía (meses)',required:false,min:0},
        {name:'es_refurbished',type:'boolean',label:'Reacondicionado',required:false},
        {name:'tiene_bateria',type:'boolean',label:'Tiene batería',required:false},
        {name:'color',type:'text',label:'Color',required:false},
        {name:'peso_kg',type:'number',label:'Peso (kg)',required:false,min:0,step:0.01},
        {name:'descripcion',type:'textarea',label:'Descripción',required:false}
      ]
    },
    clientes: {
      id:'clientes', name:'Clientes', icon:'👤', description:'Clientes del negocio', complexity:'simple',
      coleccion_padre: null, campo_referencia: null, campos_calculo_total: null,
      fields:[
        {name:'nombre',type:'text',label:'Nombre',required:true},
        {name:'email',type:'text',label:'Email',required:true},
        {name:'telefono',type:'text',label:'Teléfono',required:false},
        {name:'direccion',type:'text',label:'Dirección',required:false},
        {name:'ciudad',type:'text',label:'Ciudad',required:false},
        {name:'fecha_registro',type:'date',label:'Fecha Registro',required:true},
        {name:'activo',type:'boolean',label:'Activo',required:false}
      ]
    }
  };

  const seedDocuments = [
    { schemaId:'fruta', id:'seed_fruta_1', nombre:'Manzana Roja',precio_kg:350,stock_kg:25,origen:'Mendoza',organico:true,vencimiento:'2026-07-20' },
    { schemaId:'fruta', id:'seed_fruta_2', nombre:'Tomate Perita',precio_kg:420,stock_kg:40,origen:'Salta',organico:false,vencimiento:'2026-07-15' },
    { schemaId:'fruta', id:'seed_fruta_3', nombre:'Banana',precio_kg:580,stock_kg:60,origen:'Ecuador',organico:false,vencimiento:'2026-07-18' },
    { schemaId:'lacteo', id:'seed_lacteo_1', nombre:'Leche La Serenísima',marca:'La Serenísima',precio:890,stock:120,tipo_leche:'Entera',temperatura:'2-8°C',vencimiento:'2026-07-25',peso_gr:1000,sin_lactosa:false },
    { schemaId:'lacteo', id:'seed_lacteo_2', nombre:'Yogur Griego',marca:'SanCor',precio:650,stock:48,tipo_leche:'Entera',temperatura:'2-6°C',vencimiento:'2026-07-18',peso_gr:200,sin_lactosa:false },
    { schemaId:'lacteo', id:'seed_lacteo_3', nombre:'Queso Cremoso',marca:'Mendicrim',precio:1450,stock:30,tipo_leche:'Entera',temperatura:'2-8°C',vencimiento:'2026-08-01',peso_gr:500,sin_lactosa:false },
    { schemaId:'electronica', id:'seed_elec_1', nombre:'Auriculares BT',marca:'Sony',modelo:'WH-1000XM5',precio:189999,stock:15,categoria:'Audio',voltaje:'5V',garantia_meses:12,es_refurbished:false,tiene_bateria:true,color:'Negro',peso_kg:0.25,descripcion:'Cancelación de ruido' },
    { schemaId:'electronica', id:'seed_elec_2', nombre:'Monitor 27"',marca:'Samsung',modelo:'LU27',precio:349999,stock:8,categoria:'Video',voltaje:'220V',garantia_meses:24,es_refurbished:false,tiene_bateria:false,color:'Gris',peso_kg:5.2,descripcion:'LED 4K UHD' },
    { schemaId:'electronica', id:'seed_elec_3', nombre:'Teclado Mecánico',marca:'Redragon',modelo:'K552',precio:45999,stock:25,categoria:'Computación',voltaje:'USB 5V',garantia_meses:12,es_refurbished:false,tiene_bateria:false,color:'Rojo',peso_kg:0.8,descripcion:'Switches rojos' },
    { schemaId:'clientes', id:'seed_cliente_1', nombre:'Juan Pérez',email:'juan.perez@email.com',telefono:'123456789',direccion:'Calle Mayor 123',ciudad:'Buenos Aires',fecha_registro:'2026-01-15',activo:true },
    { schemaId:'clientes', id:'seed_cliente_2', nombre:'María García',email:'maria.garcia@email.com',telefono:'987654321',direccion:'Av. Libertador 456',ciudad:'Córdoba',fecha_registro:'2026-02-20',activo:true },
    { schemaId:'clientes', id:'seed_cliente_3', nombre:'Carlos López',email:'carlos.lopez@email.com',telefono:'555123456',direccion:'Calle San Martín 789',ciudad:'Rosario',fecha_registro:'2026-03-10',activo:true },
    { schemaId:'clientes', id:'seed_cliente_4', nombre:'Ana Martínez',email:'ana.martinez@email.com',telefono:'555987654',direccion:'Boulevard Oroño 321',ciudad:'Santa Fe',fecha_registro:'2026-04-05',activo:false },
    { schemaId:'clientes', id:'seed_cliente_5', nombre:'Roberto Sánchez',email:'roberto.sanchez@email.com',telefono:'555555123',direccion:'Calle Belgrano 654',ciudad:'Mendoza',fecha_registro:'2026-05-12',activo:true },
    { schemaId:'clientes', id:'seed_cliente_6', nombre:'Laura Fernández',email:'laura.fernandez@email.com',telefono:'555456789',direccion:'Av. Argentina 987',ciudad:'Tucumán',fecha_registro:'2026-06-01',activo:true },
    { schemaId:'clientes', id:'seed_cliente_7', nombre:'Pedro Álvarez',email:'pedro.alvarez@email.com',telefono:'555321654',direccion:'Calle Mitre 147',ciudad:'Salta',fecha_registro:'2026-06-15',activo:true },
    { schemaId:'clientes', id:'seed_cliente_8', nombre:'Sofía Romero',email:'sofia.romero@email.com',telefono:'555654321',direccion:'San Juan 258',ciudad:'Entre Ríos',fecha_registro:'2026-07-01',activo:false },
    { schemaId:'clientes', id:'seed_cliente_9', nombre:'Diego Torres',email:'diego.torres@email.com',telefono:'555789123',direccion:'Calle Urquiza 369',ciudad:'Chaco',fecha_registro:'2026-07-10',activo:true },
    { schemaId:'clientes', id:'seed_cliente_10', nombre:'Valentina Díaz',email:'valentina.diaz@email.com',telefono:'555147258',direccion:'Av. Sarmiento 741',ciudad:'Neuquén',fecha_registro:'2026-07-12',activo:true }
  ];

  const batch = db.batch();

  for (const c of Object.values(defaults)) {
    batch.set(db.collection('schemas').doc(c.id), {
      name: c.name, icon: c.icon, description: c.description, complexity: c.complexity, fields: c.fields,
      coleccion_padre: c.coleccion_padre, campo_referencia: c.campo_referencia, campos_calculo_total: c.campos_calculo_total
    });
    collections[c.id] = c;
  }

  for (const d of seedDocuments) {
    const { schemaId, ...data } = d;
    batch.set(db.collection('articles').doc(d.id), { schemaId, ...data });
    if (!documents[schemaId]) documents[schemaId] = [];
    documents[schemaId].push(d);
  }

  await batch.commit();
}

function gId() { return Date.now().toString(36)+Math.random().toString(36).substr(2,6); }

// ══════════════════════════════════════════
// UTILIDADES DE SUBCOLECCIONES
// ══════════════════════════════════════════
function getPrimaryCollections() {
  return Object.values(collections).filter(c => !c.coleccion_padre);
}

function getSubcollections(parentId) {
  return Object.values(collections).filter(c => c.coleccion_padre === parentId);
}

function getDocumentsByParent(collectionId, parentDocId) {
  const col = collections[collectionId];
  if (!col || !col.campo_referencia) return [];
  return (documents[collectionId] || []).filter(d => d[col.campo_referencia] === parentDocId);
}

async function calculateParentTotal(parentCollectionId, parentDocId) {
  const parentCol = collections[parentCollectionId];
  if (!parentCol || !parentCol.campos_calculo_total) return;

  const subcollections = getSubcollections(parentCollectionId);
  let total = 0;

  for (const subCol of subcollections) {
    const subDocs = getDocumentsByParent(subCol.id, parentDocId);
    for (const subDoc of subDocs) {
      total += parseFloat(subDoc[subCol.campos_calculo_total]) || 0;
    }
  }

  const parentDoc = (documents[parentCollectionId] || []).find(d => d.id === parentDocId);
  if (parentDoc) {
    parentDoc[parentCol.campos_calculo_total] = total;
    await saveDocumentToFirestore(parentCollectionId, parentDoc);
  }
}

function isSubcollection(collectionId) {
  return !!collections[collectionId]?.coleccion_padre;
}

function getParentCollection(collectionId) {
  const col = collections[collectionId];
  return col?.coleccion_padre ? collections[col.coleccion_padre] : null;
}

// ══════════════════════════════════════════
// NAVEGACIÓN
// ══════════════════════════════════════════
function bindNav() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      // Reset all nav items
      document.querySelectorAll('.nav-item').forEach(n => {
        n.classList.remove('active');
        n.classList.remove('bg-surface-200', 'text-accent', 'border-l-accent');
        n.classList.add('text-slate-400', 'border-l-transparent');
      });
      // Activate clicked
      item.classList.add('active');
      item.classList.add('bg-surface-200', 'text-accent', 'border-l-accent');
      item.classList.remove('text-slate-400', 'border-l-transparent');
      switchView(item.dataset.view);
    });
  });

  // Delegación para links de colecciones de la sidebar (se regeneran dinámicamente)
  document.addEventListener('click', function(e) {
    const colLink = e.target.closest('.nav-col[data-col]');
    if (!colLink) return;
    e.preventDefault();
    const col = colLink.dataset.col;
    const sel = document.getElementById('document-collection-filter');
    if (sel) sel.value = col;
    switchView('documents');
    const sb = document.getElementById('sidebar');
    if (sb) sb.classList.remove('active');
  });
}

function switchView(view) {
  currentView = view;
  currentParentDoc = null;
  // Cerrar sidebar en móvil al navegar
  const sb = document.getElementById('sidebar');
  if (sb) sb.classList.remove('active');
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.remove('active');
    n.classList.remove('bg-surface-200', 'text-accent', 'border-l-accent');
    n.classList.add('text-slate-400', 'border-l-transparent');
  });

  const viewEl = document.getElementById('view-'+view);
  const navEl = document.querySelector(`[data-view="${view}"]`);
  if (viewEl) viewEl.classList.add('active');
  if (navEl) {
    navEl.classList.add('active');
    navEl.classList.add('bg-surface-200', 'text-accent', 'border-l-accent');
    navEl.classList.remove('text-slate-400', 'border-l-transparent');
  }

  if (view === 'dashboard') renderDashboard();
  else if (view === 'collections') renderCollectionsList();
  else if (view === 'documents') renderDocumentsList();

  updateNavBadges();
}

function updateNavBadges() {
  const cc = getPrimaryCollections().length;
  let dc = 0;
  Object.values(documents).forEach(arr => dc += arr.length);
  const ccEl = document.getElementById('nav-collection-count');
  const dcEl = document.getElementById('nav-document-count');
  if (ccEl) {
    ccEl.textContent = cc;
    ccEl.className = 'ml-auto text-xs px-2 py-0.5 rounded-full';
  }
  if (dcEl) {
    dcEl.textContent = dc;
    dcEl.className = 'ml-auto text-xs px-2 py-0.5 rounded-full';
  }
  renderSidebarCollections();
}

// Sidebar: links dinámicos por colección primaria con contador
function renderSidebarCollections() {
  const container = document.getElementById('sidebar-cols');
  if (!container) return;
  const primaries = getPrimaryCollections();
  container.innerHTML = primaries.map(c => {
    const count = (documents[c.id] || []).length;
    return `<a href="#" data-col="${c.id}" class="nav-col flex items-center gap-3 px-4 py-2.5 text-slate-400 text-sm font-medium transition-all duration-200 hover:bg-surface-200 hover:text-slate-200">
      <span class="text-base">${c.icon || '📦'}</span> ${esc(c.name)}
      <span class="badge ml-auto bg-surface-300 text-slate-500 text-xs px-2 py-0.5 rounded-full">${count}</span>
    </a>`;
  }).join('');
}

// ══════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════
function renderDashboard() {
  const primaryCount = getPrimaryCollections().length;
  const subCount = Object.values(collections).filter(c => c.coleccion_padre).length;
  let documentCount = 0;
  Object.values(documents).forEach(arr => documentCount += arr.length);
  const fieldCount = Object.values(collections).reduce((sum, c) => sum + c.fields.length, 0);

  document.getElementById('dashboard-stats').innerHTML = `
    <div class="bg-surface-50 border border-surface-300 rounded-2xl p-5 text-center transition-all duration-300 hover:border-accent/30 hover:shadow-lg hover:shadow-accent/5">
      <div class="text-4xl font-bold text-accent mb-1">${primaryCount}</div>
      <div class="text-xs text-slate-500 uppercase tracking-wider font-medium">Colecciones Primarias</div>
    </div>
    <div class="bg-surface-50 border border-surface-300 rounded-2xl p-5 text-center transition-all duration-300 hover:border-accent/30 hover:shadow-lg hover:shadow-accent/5">
      <div class="text-4xl font-bold text-accent mb-1">${subCount}</div>
      <div class="text-xs text-slate-500 uppercase tracking-wider font-medium">Subcolecciones</div>
    </div>
    <div class="bg-surface-50 border border-surface-300 rounded-2xl p-5 text-center transition-all duration-300 hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/5">
      <div class="text-4xl font-bold text-emerald-400 mb-1">${documentCount}</div>
      <div class="text-xs text-slate-500 uppercase tracking-wider font-medium">Documentos Totales</div>
    </div>
    <div class="bg-surface-50 border border-surface-300 rounded-2xl p-5 text-center transition-all duration-300 hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/5">
      <div class="text-4xl font-bold text-purple-400 mb-1">${fieldCount}</div>
      <div class="text-xs text-slate-500 uppercase tracking-wider font-medium">Campos Definidos</div>
    </div>
  `;

  const grid = document.getElementById('dashboard-collections');
  const primaries = getPrimaryCollections();

  if (primaries.length === 0) {
    grid.innerHTML = '<div class="text-center py-16 text-slate-500"><div class="text-5xl mb-3">📭</div><p>No hay colecciones. Creá una desde "Colecciones".</p></div>';
    return;
  }

  grid.innerHTML = primaries.map(c => {
    const count = (documents[c.id]||[]).length;
    const subs = getSubcollections(c.id);
    const subsInfo = subs.length > 0 ? `<span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-accent/10 text-accent">${subs.length} subcolecciones</span>` : '';
    return `
      <div class="bg-surface-50 border border-surface-300 rounded-2xl p-5 cursor-pointer transition-all duration-300 hover:border-accent hover:-translate-y-1 hover:shadow-xl hover:shadow-accent/10 group" onclick="switchView('documents');document.getElementById('document-collection-filter').value='${c.id}';filterDocumentsByCollection();">
        <div class="flex items-center gap-3 mb-3">
          <span class="text-3xl group-hover:scale-110 transition-transform duration-300">${c.icon||'📦'}</span>
          <div>
            <h4 class="text-white font-semibold text-base">${c.name}</h4>
            <p class="text-slate-500 text-xs">${c.description||''}</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${c.complexity === 'simple' ? 'bg-emerald-900/30 text-emerald-400' : c.complexity === 'medium' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-red-900/30 text-red-400'}">${c.complexity}</span>
          <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-800 text-slate-400">${c.fields.length} campos</span>
          <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-800 text-slate-400">${count} docs</span>
          ${subsInfo}
        </div>
      </div>`;
  }).join('');
}

// ══════════════════════════════════════════
// COLLECTIONS CRUD
// ══════════════════════════════════════════
function renderCollectionsList() {
  const list = document.getElementById('collection-list');
  const primaries = getPrimaryCollections();
  const subs = Object.values(collections).filter(c => c.coleccion_padre);

  if (primaries.length === 0 && subs.length === 0) {
    list.innerHTML = '<div class="text-center py-16 text-slate-500"><div class="text-5xl mb-3">📂</div><p>No hay colecciones. Creá la primera.</p></div>';
    return;
  }

  let html = '';

  if (primaries.length > 0) {
    html += '<h3 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Colecciones Primarias</h3>';
    html += primaries.map(c => {
      const count = (documents[c.id]||[]).length;
      const subsOfThis = getSubcollections(c.id);
      const subsInfo = subsOfThis.map(s => `<span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-accent/10 text-accent">${s.icon||'📦'} ${s.name}</span>`).join('');
      return `
        <div class="bg-surface-50 border border-surface-300 rounded-2xl p-4 flex items-center gap-4 transition-all duration-300 hover:border-surface-400">
          <div class="text-4xl flex-shrink-0">${c.icon||'📦'}</div>
          <div class="flex-1 min-w-0">
            <h4 class="text-white font-semibold text-sm mb-1 flex items-center gap-2 flex-wrap">
              ${c.name}
              <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${c.complexity === 'simple' ? 'bg-emerald-900/30 text-emerald-400' : c.complexity === 'medium' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-red-900/30 text-red-400'}">${c.complexity}</span>
              <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400">${c.fields.length} campos · ${count} docs</span>
            </h4>
            <p class="text-slate-500 text-xs mb-2">${c.description||'Sin descripción'}</p>
            ${subsInfo ? `<div class="mb-2 text-xs"><span class="font-semibold text-slate-400">Sub:</span> ${subsInfo}</div>` : ''}
            <div class="flex flex-wrap gap-1">
              ${c.fields.map(f => `<span class="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-800 text-slate-400">${f.label||f.name}</span>`).join('')}
            </div>
          </div>
          <div class="flex gap-2 flex-shrink-0">
            <button class="bg-accent hover:bg-accent-hover text-white font-medium px-3 py-1.5 rounded-lg transition-all duration-200 text-xs" onclick="openCollectionModal('${c.id}')">Editar</button>
            <button class="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white font-medium px-3 py-1.5 rounded-lg transition-all duration-200 text-xs" onclick="deleteCollection('${c.id}')">Eliminar</button>
          </div>
        </div>`;
    }).join('');
  }

  if (subs.length > 0) {
    html += '<h3 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 mt-6">Subcolecciones</h3>';
    html += subs.map(c => {
      const count = (documents[c.id]||[]).length;
      const parent = collections[c.coleccion_padre];
      return `
        <div class="bg-surface-50 border border-surface-300 border-l-4 border-l-accent rounded-2xl p-4 flex items-center gap-4 transition-all duration-300 hover:border-surface-400">
          <div class="text-4xl flex-shrink-0">${c.icon||'📦'}</div>
          <div class="flex-1 min-w-0">
            <h4 class="text-white font-semibold text-sm mb-1 flex items-center gap-2 flex-wrap">
              ${c.name}
              <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent/10 text-accent">subcolección</span>
              <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400">${c.fields.length} campos · ${count} docs</span>
            </h4>
            <p class="text-slate-500 text-xs mb-1">${c.description||'Sin descripción'}</p>
            <p class="text-xs text-slate-400 mb-2">Padre: ${parent?.icon||'📦'} ${parent?.name||c.coleccion_padre} | Ref: ${c.campo_referencia}</p>
            <div class="flex flex-wrap gap-1">
              ${c.fields.map(f => `<span class="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-800 text-slate-400">${f.label||f.name}</span>`).join('')}
            </div>
          </div>
          <div class="flex gap-2 flex-shrink-0">
            <button class="bg-accent hover:bg-accent-hover text-white font-medium px-3 py-1.5 rounded-lg transition-all duration-200 text-xs" onclick="openCollectionModal('${c.id}')">Editar</button>
            <button class="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white font-medium px-3 py-1.5 rounded-lg transition-all duration-200 text-xs" onclick="deleteCollection('${c.id}')">Eliminar</button>
          </div>
        </div>`;
    }).join('');
  }

  list.innerHTML = html;
}

function openCollectionModal(collectionId) {
  editingCollectionId = collectionId || null;
  const modal = document.getElementById('modal-collection');
  document.getElementById('modal-collection-title').textContent = collectionId ? 'Editar Colección' : 'Nueva Colección';

  // Poblar select de colección padre
  const parentSelect = document.getElementById('collection-parent');
  parentSelect.innerHTML = '<option value="">Ninguna (Primaria)</option>' +
    getPrimaryCollections().map(c => `<option value="${c.id}">${c.icon||'📦'} ${c.name}</option>`).join('');

  if (collectionId && collections[collectionId]) {
    const c = collections[collectionId];
    document.getElementById('collection-name').value = c.name;
    document.getElementById('collection-icon').value = c.icon || '';
    document.getElementById('collection-desc').value = c.description || '';
    document.getElementById('collection-complexity').value = c.complexity;
    parentSelect.value = c.coleccion_padre || '';
    document.getElementById('collection-ref-field').value = c.campo_referencia || '';
    document.getElementById('collection-total-field').value = c.campos_calculo_total || '';
    editorFields = JSON.parse(JSON.stringify(c.fields));
    toggleSubcollectionFields(!!c.coleccion_padre);
  } else {
    document.getElementById('collection-name').value = '';
    document.getElementById('collection-icon').value = '';
    document.getElementById('collection-desc').value = '';
    document.getElementById('collection-complexity').value = 'simple';
    parentSelect.value = '';
    document.getElementById('collection-ref-field').value = '';
    document.getElementById('collection-total-field').value = '';
    editorFields = [];
    toggleSubcollectionFields(false);
  }

  renderFieldsEditor();
  modal.classList.remove('hidden');
}

function toggleSubcollectionFields(isSub) {
  document.getElementById('subcollection-fields').style.display = isSub ? 'block' : 'none';
}

function closeCollectionModal() {
  document.getElementById('modal-collection').classList.add('hidden');
  editingCollectionId = null;
  editorFields = [];
}

function renderFieldsEditor() {
  const container = document.getElementById('collection-fields-editor');
  if (editorFields.length === 0) {
    container.innerHTML = '<div class="text-center py-8 text-slate-600"><p class="text-sm">Agregá campos a la colección</p></div>';
    return;
  }

  container.innerHTML = editorFields.map((f, i) => `
    <div class="field-editor-item">
      <div class="field-editor-row">
        <div class="form-group" style="flex:2">
          <label>Nombre del campo</label>
          <input type="text" value="${esc(f.name)}" onchange="editorFields[${i}].name=this.value" placeholder="campo_slug">
        </div>
        <div class="form-group" style="flex:2">
          <label>Etiqueta</label>
          <input type="text" value="${esc(f.label)}" onchange="editorFields[${i}].label=this.value" placeholder="Nombre visible">
        </div>
        <div class="form-group" style="flex:1.5">
          <label>Tipo</label>
          <select onchange="editorFields[${i}].type=this.value;renderFieldsEditor()">
            <option value="text" ${f.type==='text'?'selected':''}>Texto</option>
            <option value="number" ${f.type==='number'?'selected':''}>Número</option>
            <option value="boolean" ${f.type==='boolean'?'selected':''}>Booleano</option>
            <option value="date" ${f.type==='date'?'selected':''}>Fecha</option>
            <option value="select" ${f.type==='select'?'selected':''}>Selección</option>
            <option value="textarea" ${f.type==='textarea'?'selected':''}>Texto largo</option>
            <option value="reference" ${f.type==='reference'?'selected':''}>Referencia (FK)</option>
          </select>
        </div>
        <div class="form-group" style="flex:0.5;display:flex;align-items:flex-end">
          <button class="btn-remove-field" onclick="editorFields.splice(${i},1);renderFieldsEditor()" title="Eliminar campo">✕</button>
        </div>
      </div>
      <div class="field-editor-opts">
        <label><input type="checkbox" ${f.required?'checked':''} onchange="editorFields[${i}].required=this.checked"> Requerido</label>
        ${f.type==='number'?`
          <label>Min <input type="number" value="${f.min??''}" onchange="editorFields[${i}].min=Number(this.value)"></label>
          <label>Max <input type="number" value="${f.max??''}" onchange="editorFields[${i}].max=Number(this.value)"></label>
          <label>Paso <input type="number" value="${f.step||''}" onchange="editorFields[${i}].step=Number(this.value)" placeholder="1"></label>
        `:''}
        ${f.type==='select'?`
          <label>Opciones (separadas por coma)</label>
          <input type="text" style="width:200px" value="${esc((f.options||[]).join(', '))}" onchange="editorFields[${i}].options=this.value.split(',').map(s=>s.trim()).filter(Boolean)" placeholder="Opción 1, Opción 2">
        `:''}
        ${f.type==='reference'?`
          <label>Colección referenciada</label>
          <select onchange="editorFields[${i}].references=this.value">
            <option value="">-- Seleccionar colección --</option>
            ${getPrimaryCollections().map(c => `<option value="${c.id}" ${f.references===c.id?'selected':''}>${c.icon||'📦'} ${c.name}</option>`).join('')}
          </select>
        `:''}
        <label>Placeholder <input type="text" value="${esc(f.placeholder||'')}" onchange="editorFields[${i}].placeholder=this.value" placeholder="texto sugerido"></label>
      </div>
    </div>
  `).join('');
}

function addFieldToEditor() {
  editorFields.push({name:'nuevo_campo',type:'text',label:'Nuevo Campo',required:false});
  renderFieldsEditor();
}

async function saveCollection() {
  const name = document.getElementById('collection-name').value.trim();
  const icon = document.getElementById('collection-icon').value.trim();
  const desc = document.getElementById('collection-desc').value.trim();
  const complexity = document.getElementById('collection-complexity').value;
  const parentCollection = document.getElementById('collection-parent').value || null;
  const refField = document.getElementById('collection-ref-field').value.trim() || null;
  const totalField = document.getElementById('collection-total-field').value.trim() || null;

  if (!name) { toast('Ingresá un nombre', 'error'); return; }

  for (let i = 0; i < editorFields.length; i++) {
    const f = editorFields[i];
    if (!f.name || !f.name.trim()) { toast(`Campo ${i+1}: nombre vacío`, 'error'); return; }
    if (!f.label || !f.label.trim()) { toast(`Campo ${i+1}: etiqueta vacía`, 'error'); return; }
    f.name = f.name.trim().toLowerCase().replace(/\s+/g,'_').replace(/[^a-z0-9_]/g,'');
    f.label = f.label.trim();
    if (f.min !== undefined && f.min === '') delete f.min;
    if (f.max !== undefined && f.max === '') delete f.max;
  }

  const fCount = editorFields.length;
  let autoComplexity = complexity;
  if (complexity === 'auto') {
    if (fCount <= 5) autoComplexity = 'simple';
    else if (fCount <= 10) autoComplexity = 'medium';
    else autoComplexity = 'complex';
  }

  const id = editingCollectionId || name.toLowerCase().replace(/\s+/g,'_').replace(/[^a-z0-9_]/g,'');

  const collection = {
    id,
    name,
    icon: icon || '📦',
    description: desc,
    complexity: autoComplexity,
    fields: editorFields,
    coleccion_padre: parentCollection,
    campo_referencia: parentCollection ? refField : null,
    campos_calculo_total: totalField
  };

  collections[id] = collection;
  if (!documents[id]) documents[id] = [];

  try {
    await saveCollectionToFirestore(collection);
    closeCollectionModal();
    renderCollectionsList();
    updateNavBadges();
    toast(editingCollectionId ? 'Colección actualizada' : 'Colección creada', 'success');
  } catch (e) {
    console.error('Error saving collection:', e);
    toast('Error al guardar en Firestore', 'error');
  }
}

async function deleteCollection(id) {
  const c = collections[id];
  const count = (documents[id]||[]).length;

  // Verificar si tiene subcolecciones
  const subs = getSubcollections(id);
  if (subs.length > 0) {
    toast('No podés eliminar una colección con subcolecciones', 'error');
    return;
  }

  const msg = count > 0
    ? `¿Eliminar "${c.name}" y sus ${count} documentos?`
    : `¿Eliminar "${c.name}"?`;
  if (!confirm(msg)) return;

  try {
    const batch = db.batch();
    batch.delete(db.collection('schemas').doc(id));
    (documents[id]||[]).forEach(d => batch.delete(db.collection('articles').doc(d.id)));
    await batch.commit();

    delete collections[id];
    delete documents[id];
    renderCollectionsList();
    updateNavBadges();
    toast('Colección eliminada', 'success');
  } catch (e) {
    console.error('Error deleting collection:', e);
    toast('Error al eliminar de Firestore', 'error');
  }
}

// ══════════════════════════════════════════
// DOCUMENTS CRUD
// ══════════════════════════════════════════
function populateCollectionFilter() {
  const sel = document.getElementById('document-collection-filter');
  const current = sel.value;
  const primaries = getPrimaryCollections();
  sel.innerHTML = '<option value="">Todas las colecciones</option>' +
    primaries.map(c => `<option value="${c.id}" ${current===c.id?'selected':''}>${c.icon||'📦'} ${c.name}</option>`).join('');
}

function filterDocumentsByCollection() {
  renderDocumentsList();
}

function buildDocumentTableHtml(c, items, isSub) {
  const fields = c.fields.filter(f => f.name !== c.campo_referencia);
  const head = `<thead class="text-[10px] uppercase tracking-tighter text-accent"><tr>
    <th class="py-2 pr-3">ID</th>
    ${fields.map(f => `<th class="py-2 pr-3">${esc(f.label || f.name)}</th>`).join('')}
    <th class="py-2 text-right">Acciones</th>
  </tr></thead>`;
  const rows = items.map(item => buildDocumentRowHtml(c, item, isSub)).join('');
  return `<table class="w-full text-left border-collapse min-w-[480px]">${head}<tbody class="divide-y divide-surface-300 text-sm">${rows}</tbody></table>`;
}

function buildDocumentRowHtml(c, item, isSub) {
  const fields = c.fields.filter(f => f.name !== c.campo_referencia);
  const rowClass = item.estado === 'Completado' ? 'bg-completado' : (item.estado === 'Cancelado' ? 'bg-cancelado' : '');

  const celdas = fields.map(f => {
    let v = item[f.name];
    if (v === undefined || v === null || v === '') return `<td class="py-2 pr-3 text-slate-500">-</td>`;
    if (f.type === 'boolean') v = v ? '✓' : '✗';
    else if (f.type === 'number') {
      const n = Number(v);
      if (!isNaN(n)) {
        // cantidad se muestra en números planos; el resto (precios/totales/subtotal) con $
        v = f.name === 'cantidad' ? String(n) : '$' + n.toLocaleString('es-AR');
      }
    }
    else if (f.type === 'reference' && f.references) {
      const refDoc = (documents[f.references] || []).find(d => d.id === v);
      v = refDoc ? (refDoc.nombre || refDoc.numero_pedido || refDoc.id) : v;
    }
    else v = String(v).substring(0, 40);
    const strong = (f.name === c.campos_calculo_total || f.type === 'number') ? 'font-semibold' : '';
    return `<td class="py-2 pr-3 ${strong}">${esc(v)}</td>`;
  }).join('');

  // Botón ver/cerrar detalle si es primaria con subcolecciones
  const hasSubs = getSubcollections(c.id).length > 0;
  const isOpen = currentParentDoc && currentParentDoc.id === item.id && currentParentDoc.schemaId === c.id;
  const viewSubsBtn = hasSubs && !isSub ?
    `<button class="${isOpen ? 'text-emerald-400' : 'text-slate-400'} hover:text-emerald-400 mr-2 transition-colors" title="${isOpen ? 'Cerrar Detalle' : 'Ver Detalle'}" onclick="viewDocumentWithSubs('${c.id}','${item.id}')">👁</button>` : '';

  return `<tr data-row class="${rowClass} border-b border-surface-300 hover:bg-surface-100/50">
    <td class="py-2 pr-3 font-mono text-[10px] text-slate-500">${esc(item.id)}</td>${celdas}
    <td class="py-2 text-right whitespace-nowrap">
      ${viewSubsBtn}
      <button class="text-slate-400 hover:text-accent mr-2 transition-colors" title="Editar" onclick="openDocumentModal('${c.id}','${item.id}')">✏️</button>
      <button class="text-slate-400 hover:text-red-400 transition-colors" title="Eliminar" onclick="deleteDocument('${c.id}','${item.id}')">🗑️</button>
    </td>
  </tr>${isOpen && hasSubs && !isSub ? buildInlineDetailRow(c, item) : ''}`;
}

// Detalle inline directamente DEBAJO DE LA FILA del pedido abierto
function buildInlineDetailRow(c, item) {
  const subs = getSubcollections(c.id);
  if (!subs.length) return '';
  const colspan = (c.fields.filter(f => f.name !== c.campo_referencia).length) + 2;
  const parentLabel = `${item.numero_pedido || item.nombre || item.id}`;
  const blocks = subs.map(sub => {
    const subItems = (documents[sub.id] || []).filter(d => d[sub.campo_referencia] === item.id);
    const totalSub = subItems.reduce((acc, d) => acc + (Number(d[sub.campos_calculo_total]) || 0), 0);
    const fieldSubtotal = sub.campos_calculo_total ? `Total ítems: <span class="text-accent font-bold">$${totalSub.toLocaleString('es-AR')}</span>` : '';
    return `<div class="my-3 rounded-xl border border-surface-300 bg-surface-100/40 p-4">
      <div class="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h4 class="font-bold text-white">${sub.icon||'📋'} ${sub.name} <span class="text-accent font-mono">(${esc(parentLabel)})</span></h4>
        <button onclick="openDocumentModalFromButton()" class="bg-accent hover:bg-accent-hover text-black font-bold px-3 py-1.5 rounded-lg text-xs transition-colors min-h-[44px] sm:min-h-0">＋ Agregar Item</button>
      </div>
      ${subItems.length > 0
        ? `<div class="overflow-x-auto">${buildDocumentTableHtml(sub, subItems, true)}</div>`
        : `<div class="text-center py-6 text-slate-500 bg-surface-200/40 rounded-xl border border-dashed border-surface-300">Sin ítems todavía — agregá el primero.</div>`}
      ${fieldSubtotal ? `<p class="text-right text-sm mt-3 text-slate-300">${fieldSubtotal}</p>` : ''}
    </div>`;
  }).join('');
  return `<tr class="border-b border-surface-300 bg-surface-100/30">
    <td colspan="${colspan}" class="py-0">${blocks}</td>
  </tr>`;
}

function renderDocumentsList() {
  populateCollectionFilter();
  const filter = document.getElementById('document-collection-filter').value;
  const wrap = document.getElementById('document-table-wrap');

  // Si hay filtro, mostrar solo esa colección y sus subcolecciones
  // Si no, mostrar solo primarias
  let collectionsToShow = [];
  if (filter) {
    const col = collections[filter];
    if (col) {
      collectionsToShow.push(col);
      // Agregar subcolecciones
      const subs = getSubcollections(filter);
      collectionsToShow = collectionsToShow.concat(subs);
    }
  } else {
    collectionsToShow = getPrimaryCollections();
  }

  let html = '';
  let total = 0;

  collectionsToShow.forEach(c => {
    if (!c) return;
    const isSub = !!c.coleccion_padre;

    // Si hay un padre abierto, la subcolección se renderiza inline debajo del padre (no acá)
    if (isSub && currentParentDoc) return;

    const items = (documents[c.id] || []).filter(d => {
      // Si es subcolección sin parentDoc, no mostrar
      if (c.coleccion_padre && !currentParentDoc) {
        return false;
      }
      return true;
    });
    total += items.length;

    // Título de la colección
    const parentLabel = isSub && currentParentDoc ?
      ` (${collections[c.coleccion_padre]?.icon||''} ${currentParentDoc.numero_pedido || currentParentDoc.nombre || currentParentDoc.id})` : '';

    if (items.length > 0 || !isSub) {
      html += `<h4 class="mt-4 mb-2 text-sm font-semibold text-slate-400 uppercase tracking-wider">${c.icon||'📦'} ${c.name}${parentLabel}</h4>`;
    }

    if (items.length > 0) {
      html += `<div class="mb-4 overflow-x-auto">${buildDocumentTableHtml(c, items, isSub)}</div>`;
    }
  });

  if (total === 0) {
    html = '<div class="text-center py-16 text-slate-500"><div class="text-5xl mb-3">📭</div><p>No hay documentos. Creá uno nuevo.</p></div>';
  }

  wrap.innerHTML = html;

  // Mostrar/ocultar botón de clonar según contexto
  const btnClone = document.getElementById('btn-clone-detail');
  if (btnClone) {
    const isDetailView = currentParentDoc && currentParentDoc.schemaId === 'pedidos';
    btnClone.style.display = isDetailView ? 'inline-block' : 'none';
  }
}

function viewDocumentWithSubs(collectionId, documentId) {
  // Toggle: si ya está abierto este documento, colapsar; si no, abrir
  if (currentParentDoc && currentParentDoc.id === documentId && currentParentDoc.schemaId === collectionId) {
    currentParentDoc = null;
    renderDocumentsList();
    return;
  }
  const doc = (documents[collectionId] || []).find(d => d.id === documentId);
  if (!doc) return;
  currentParentDoc = { ...doc, schemaId: collectionId };
  renderDocumentsList();
}

function backToParentList() {
  currentParentDoc = null;
  const btnClone = document.getElementById('btn-clone-detail');
  if (btnClone) btnClone.style.display = 'none';
  renderDocumentsList();
}

// ══════════════════════════════════════════
// CASCADA: Selección de Producto
// ══════════════════════════════════════════
const PRODUCT_COLLECTIONS_MAP = {
  'Frutas y Verduras': 'fruta',
  'Lácteos': 'lacteo',
  'Electrónica': 'electronica'
};

function getProductName(collectionId) {
  const names = { fruta:'Frutas y Verduras', lacteo:'Lácteos', electronica:'Electrónica' };
  return names[collectionId] || collectionId;
}

function getProductPriceField(collectionId) {
  return collectionId === 'fruta' ? 'precio_kg' : 'precio';
}

function getProductsByCategory(categoryName) {
  const collectionId = PRODUCT_COLLECTIONS_MAP[categoryName];
  if (!collectionId) return [];
  return documents[collectionId] || [];
}

function buildCascadeForDetallePedido(form, docData) {
  const isEditing = !!docData;

  // Grupo: Categoría del producto
  const catGroup = document.createElement('div');
  catGroup.className = 'form-group';
  catGroup.innerHTML = `
    <label>Categoría <span class="req">*</span></label>
    <select name="coleccion_producto" id="cascade-category">
      <option value="">-- Seleccionar categoría --</option>
      <option value="Frutas y Verduras" ${isEditing && docData.coleccion_producto==='Frutas y Verduras'?'selected':''}>🍎 Frutas y Verduras</option>
      <option value="Lácteos" ${isEditing && docData.coleccion_producto==='Lácteos'?'selected':''}>🧀 Lácteos</option>
      <option value="Electrónica" ${isEditing && docData.coleccion_producto==='Electrónica'?'selected':''}>📱 Electrónica</option>
    </select>
    <div class="field-error" id="err-coleccion_producto"></div>
  `;
  form.appendChild(catGroup);

  // Grupo: Producto
  const prodGroup = document.createElement('div');
  prodGroup.className = 'form-group';
  prodGroup.innerHTML = `
    <label>Producto <span class="req">*</span></label>
    <select name="producto_id" id="cascade-product" disabled>
      <option value="">-- Elegí una categoría primero --</option>
    </select>
    <div class="field-error" id="err-producto_id"></div>
  `;
  form.appendChild(prodGroup);

  // Grupo: Artículo (nombre del producto, auto-fill)
  const artGroup = document.createElement('div');
  artGroup.className = 'form-group';
  artGroup.innerHTML = `
    <label>Artículo <span class="req">*</span></label>
    <input type="text" name="articulo" id="cascade-articulo" value="${isEditing ? esc(docData.articulo||'') : ''}" readonly style="background:#f0f0f0;cursor:not-allowed">
    <div class="field-error" id="err-articulo"></div>
  `;
  form.appendChild(artGroup);

  // Grupo: Cantidad
  const cantGroup = document.createElement('div');
  cantGroup.className = 'form-group';
  cantGroup.innerHTML = `
    <label>Cantidad <span class="req">*</span></label>
    <input type="number" name="cantidad" id="cascade-cantidad" min="1" value="${isEditing ? (docData.cantidad||'') : ''}">
    <div class="field-error" id="err-cantidad"></div>
  `;
  form.appendChild(cantGroup);

  // Grupo: Precio Unitario (auto-fill)
  const precioGroup = document.createElement('div');
  precioGroup.className = 'form-group';
  precioGroup.innerHTML = `
    <label>Precio Unitario <span class="req">*</span></label>
    <input type="number" name="precio_unitario" id="cascade-precio" min="0" step="0.01" value="${isEditing ? (docData.precio_unitario||'') : ''}">
    <div class="field-error" id="err-precio_unitario"></div>
  `;
  form.appendChild(precioGroup);

  // Grupo: Subtotal (calculado)
  const subGroup = document.createElement('div');
  subGroup.className = 'form-group';
  subGroup.innerHTML = `
    <label>Subtotal</label>
    <input type="number" name="subtotal" id="cascade-subtotal" readonly style="background:#f0f0f0;cursor:not-allowed" value="${isEditing ? (docData.subtotal||'') : ''}">
  `;
  form.appendChild(subGroup);

  // ── Event Listeners para la cascada ──
  const categorySelect = document.getElementById('cascade-category');
  const productSelect = document.getElementById('cascade-product');
  const articuloInput = document.getElementById('cascade-articulo');
  const precioInput = document.getElementById('cascade-precio');
  const cantidadInput = document.getElementById('cascade-cantidad');
  const subtotalInput = document.getElementById('cascade-subtotal');

  // Cuando cambia la categoría → cargar productos
  categorySelect.addEventListener('change', () => {
    const cat = categorySelect.value;
    productSelect.innerHTML = '<option value="">-- Seleccionar producto --</option>';
    articuloInput.value = '';
    precioInput.value = '';

    if (!cat) {
      productSelect.disabled = true;
      productSelect.innerHTML = '<option value="">-- Elegí una categoría primero --</option>';
      return;
    }

    const products = getProductsByCategory(cat);
    products.forEach(p => {
      const label = p.nombre || p.id;
      productSelect.innerHTML += `<option value="${p.id}">${label}</option>`;
    });
    productSelect.disabled = false;
  });

  // Cuando cambia el producto → autocompletar nombre y precio
  productSelect.addEventListener('change', () => {
    const cat = categorySelect.value;
    const prodId = productSelect.value;
    articuloInput.value = '';
    precioInput.value = '';

    if (!prodId) return;

    const collectionId = PRODUCT_COLLECTIONS_MAP[cat];
    const product = (documents[collectionId] || []).find(d => d.id === prodId);
    if (!product) return;

    articuloInput.value = product.nombre || '';
    const priceField = getProductPriceField(collectionId);
    precioInput.value = product[priceField] || '';

    // Recalcular subtotal
    calcCascadeSubtotal();
  });

  // Calcular subtotal en tiempo real
  function calcCascadeSubtotal() {
    const cant = parseFloat(cantidadInput.value) || 0;
    const precio = parseFloat(precioInput.value) || 0;
    subtotalInput.value = cant * precio || '';
  }

  cantidadInput.addEventListener('input', calcCascadeSubtotal);
  precioInput.addEventListener('input', calcCascadeSubtotal);

  // Si estamos editando, seleccionar categoría y producto
  if (isEditing && docData.coleccion_producto) {
    categorySelect.value = docData.coleccion_producto;
    categorySelect.dispatchEvent(new Event('change'));
    // Esperar a que se carguen los productos
    setTimeout(() => {
      if (docData.producto_id) {
        productSelect.value = docData.producto_id;
      }
    }, 50);
  }
}

function cloneLastDetail() {
  if (!currentParentDoc) return;
  const lastDoc = (documents['detalle_pedido'] || [])
    .filter(d => d.pedido_id === currentParentDoc.id)
    .pop();
  if (!lastDoc) {
    toast('No hay detalles anteriores para clonar', 'error');
    return;
  }
  openDocumentModal('detalle_pedido', null, currentParentDoc.id);
  // Esperar a que se renderice el form
  setTimeout(() => {
    const form = document.getElementById('document-form');
    const catSelect = document.getElementById('cascade-category');
    if (catSelect && lastDoc.coleccion_producto) {
      catSelect.value = lastDoc.coleccion_producto;
      catSelect.dispatchEvent(new Event('change'));
      setTimeout(() => {
        const prodSelect = document.getElementById('cascade-product');
        if (prodSelect && lastDoc.producto_id) {
          prodSelect.value = lastDoc.producto_id;
          prodSelect.dispatchEvent(new Event('change'));
        }
        const cantInput = document.getElementById('cascade-cantidad');
        if (cantInput) cantInput.value = lastDoc.cantidad || '';
        const subInput = document.getElementById('cascade-subtotal');
        if (subInput) subInput.value = lastDoc.subtotal || '';
      }, 50);
    }
    toast('Último detalle clonado — modifiqué cantidad si es necesario', 'success');
  }, 100);
}

function openDocumentModalFromButton() {
  // Si estamos viendo detalles de un documento, abrir modal para esa subcolección
  if (currentParentDoc) {
    const subs = getSubcollections(currentParentDoc.schemaId);
    if (subs.length > 0) {
      openDocumentModal(subs[0].id, null, currentParentDoc.id);
      return;
    }
  }
  openDocumentModal();
}

function openDocumentModal(collectionId, documentId, parentId) {
  if (!collectionId) {
    const filter = document.getElementById('document-collection-filter').value;
    if (filter) {
      collectionId = filter;
    } else {
      const collectionIds = getPrimaryCollections().map(c => c.id);
      if (collectionIds.length === 0) { toast('Creá una colección primero', 'error'); return; }
      collectionId = collectionIds[0];
    }
  }

  const collection = collections[collectionId];
  if (!collection) { toast('Colección no encontrada', 'error'); return; }

  // Si se pasó parentId, establecer currentParentDoc temporalmente
  if (parentId && collection.coleccion_padre) {
    const parentDoc = (documents[collection.coleccion_padre] || []).find(d => d.id === parentId);
    if (parentDoc) {
      currentParentDoc = { ...parentDoc, schemaId: collection.coleccion_padre };
    }
  }

  editingDocumentId = documentId || null;
  const docData = documentId ? (documents[collectionId]||[]).find(d => d.id === documentId) : null;

  document.getElementById('modal-document-title').textContent =
    (documentId ? 'Editar' : 'Nuevo') + ' — ' + collection.name;

  const form = document.getElementById('document-form');
  form.innerHTML = '';

  // Si es subcolección, agregar selector de padre primero
  if (collection.coleccion_padre) {
    const parentCol = collections[collection.coleccion_padre];
    const parentGroup = document.createElement('div');
    parentGroup.className = 'form-group';
    parentGroup.innerHTML = `
      <label>${parentCol?.name||'Padre'} <span class="req">*</span></label>
      <select name="${collection.campo_referencia}" id="parent-doc-select">
        <option value="">-- Seleccionar ${parentCol?.name||'padre'} --</option>
      </select>
      <div class="field-error" id="err-parent"></div>
    `;
    form.appendChild(parentGroup);

    // Poblar select de padre
    const parentSelect = document.getElementById('parent-doc-select');
    const parentDocs = documents[collection.coleccion_padre] || [];
    parentDocs.forEach(pd => {
      const label = pd.numero_pedido || pd.nombre || pd.id;
      const selected = docData && docData[collection.campo_referencia] === pd.id ? 'selected' : '';
      // Pre-seleccionar si hay currentParentDoc
      const autoSelected = !docData && currentParentDoc && currentParentDoc.id === pd.id ? 'selected' : '';
      parentSelect.innerHTML += `<option value="${pd.id}" ${selected || autoSelected}>${label}</option>`;
    });
  }

  // ── DETALLE PEDIDO: Usar cascada de selección ──
  if (collectionId === 'detalle_pedido') {
    buildCascadeForDetallePedido(form, docData);
  } else {
  // ── CAMPOS GENÉRICOS para otras colecciones ──
  collection.fields.forEach(f => {
    // Saltar el campo de referencia si es subcolección (ya se agregó arriba)
    if (collection.coleccion_padre && f.name === collection.campo_referencia) return;

    const group = document.createElement('div');
    group.className = 'form-group';

    const label = document.createElement('label');
    label.innerHTML = f.label + (f.required ? ' <span class="req">*</span>' : '');
    group.appendChild(label);

    const val = docData ? docData[f.name] : '';

    switch(f.type) {
      case 'textarea': {
        const ta = document.createElement('textarea');
        ta.name = f.name; ta.rows = 3; ta.value = val || '';
        if (f.placeholder) ta.placeholder = f.placeholder;
        group.appendChild(ta); break;
      }
      case 'select': {
        const sel = document.createElement('select');
        sel.name = f.name;
        sel.innerHTML = '<option value="">-- Seleccionar --</option>' +
          (f.options||[]).map(o => `<option value="${o}" ${val===o?'selected':''}>${o}</option>`).join('');
        group.appendChild(sel); break;
      }
      case 'boolean': {
        const wrap = document.createElement('div');
        wrap.style.cssText = 'display:flex;align-items:center;gap:.5rem';
        const cb = document.createElement('input');
        cb.type='checkbox'; cb.name=f.name; cb.checked=!!val;
        wrap.appendChild(cb);
        const lbl = document.createElement('span');
        lbl.textContent = val ? 'Sí' : 'No'; lbl.style.cssText='color:#aaa;font-size:.85rem';
        cb.addEventListener('change', () => lbl.textContent = cb.checked ? 'Sí' : 'No');
        wrap.appendChild(lbl);
        group.appendChild(wrap); break;
      }
      case 'number': {
        const inp = document.createElement('input');
        inp.type='number'; inp.name=f.name;
        inp.value = (val !== undefined && val !== null) ? val : '';
        if (f.min !== undefined) inp.min = f.min;
        if (f.max !== undefined) inp.max = f.max;
        if (f.step) inp.step = f.step;
        if (f.placeholder) inp.placeholder = f.placeholder;
        // Campo de subtotal/cálculo: solo lectura
        if (collection.campos_calculo_total === f.name) {
          inp.readOnly = true;
          inp.style.cssText = 'background:#f0f0f0;cursor:not-allowed';
        }
        group.appendChild(inp); break;
      }
      case 'date': {
        const inp = document.createElement('input');
        inp.type='date'; inp.name=f.name; inp.value = val || '';
        group.appendChild(inp); break;
      }
      case 'reference': {
        const sel = document.createElement('select');
        sel.name = f.name;
        sel.innerHTML = '<option value="">-- Seleccionar --</option>';
        const refCollection = collections[f.references];
        if (refCollection) {
          const refDocs = documents[f.references] || [];
          refDocs.forEach(rd => {
            const label = rd.nombre || rd.numero_pedido || rd.id;
            sel.innerHTML += `<option value="${rd.id}" ${val===rd.id?'selected':''}>${label}</option>`;
          });
        }
        group.appendChild(sel); break;
      }
      default: {
        const inp = document.createElement('input');
        inp.type='text'; inp.name=f.name; inp.value = val || '';
        if (f.placeholder) inp.placeholder = f.placeholder;
        group.appendChild(inp);
      }
    }

    const err = document.createElement('div');
    err.className='field-error'; err.id='err-'+f.name;
    group.appendChild(err);
    form.appendChild(group);
  });
  } // fin else campos genéricos

  form.dataset.collectionId = collectionId;
  document.getElementById('modal-document').classList.remove('hidden');

  // Calcular subtotal en tiempo real para subcolecciones (excepto detalle_pedido que ya lo tiene)
  if (collection.campo_referencia && collectionId !== 'detalle_pedido') {
    const calcSubtotal = () => {
      const cant = parseFloat(form.elements['cantidad']?.value) || 0;
      const precio = parseFloat(form.elements['precio_unitario']?.value) || 0;
      const sub = form.elements[collection.campos_calculo_total || 'subtotal'];
      if (sub) sub.value = cant * precio || '';
    };
    if (form.elements['cantidad']) form.elements['cantidad'].addEventListener('input', calcSubtotal);
    if (form.elements['precio_unitario']) form.elements['precio_unitario'].addEventListener('input', calcSubtotal);
  }
}

function closeDocumentModal() {
  document.getElementById('modal-document').classList.add('hidden');
  editingDocumentId = null;
}

async function saveDocument() {
  const form = document.getElementById('document-form');
  const collectionId = form.dataset.collectionId;
  const collection = collections[collectionId];
  if (!collection) return;

  let valid = true;

  // Validar campo padre si es subcolección
  if (collection.coleccion_padre) {
    const parentSelect = document.getElementById('parent-doc-select');
    const errParent = document.getElementById('err-parent');
    if (!parentSelect.value) {
      errParent.textContent = 'Requerido';
      errParent.style.display = 'block';
      parentSelect.classList.add('invalid');
      valid = false;
    } else {
      errParent.style.display = 'none';
      parentSelect.classList.remove('invalid');
    }
  }

  // ── DETALLE PEDIDO: Validación de cascada ──
  if (collectionId === 'detalle_pedido') {
    const catEl = document.getElementById('cascade-category');
    const prodEl = document.getElementById('cascade-product');
    const artEl = document.getElementById('cascade-articulo');
    const cantEl = document.getElementById('cascade-cantidad');
    const precioEl = document.getElementById('cascade-precio');

    const cascadeFields = [
      { el: catEl, errId: 'err-coleccion_producto', label: 'Categoría' },
      { el: prodEl, errId: 'err-producto_id', label: 'Producto' },
      { el: artEl, errId: 'err-articulo', label: 'Artículo' },
      { el: cantEl, errId: 'err-cantidad', label: 'Cantidad' },
      { el: precioEl, errId: 'err-precio_unitario', label: 'Precio Unitario' }
    ];

    cascadeFields.forEach(f => {
      if (!f.el) return;
      const errEl = document.getElementById(f.errId);
      if (errEl) { errEl.style.display = 'none'; f.el.classList.remove('invalid'); }
      if (!f.el.value || f.el.value.trim() === '') {
        if (errEl) { errEl.textContent = 'Requerido'; errEl.style.display = 'block'; }
        f.el.classList.add('invalid');
        valid = false;
      }
    });

    if (!valid) return;

    const data = {};
    data[collection.campo_referencia] = document.getElementById('parent-doc-select').value;
    data.coleccion_producto = catEl.value;
    data.producto_id = prodEl.value;
    data.articulo = artEl.value;
    data.cantidad = Number(cantEl.value) || 0;
    data.precio_unitario = Number(precioEl.value) || 0;
    data.subtotal = data.cantidad * data.precio_unitario;

    if (!documents[collectionId]) documents[collectionId] = [];

    try {
      if (editingDocumentId) {
        data.id = editingDocumentId;
        await saveDocumentToFirestore(collectionId, data);
        const idx = documents[collectionId].findIndex(d => d.id === editingDocumentId);
        if (idx >= 0) documents[collectionId][idx] = data;
        toast('Detalle actualizado', 'success');
      } else {
        data.id = gId();
        await saveDocumentToFirestore(collectionId, data);
        documents[collectionId].push(data);
        toast('Detalle creado', 'success');
      }

      if (collection.coleccion_padre && collection.campos_calculo_total) {
        await calculateParentTotal(collection.coleccion_padre, data[collection.campo_referencia]);
      }

      closeDocumentModal();
      renderDocumentsList();
      updateNavBadges();
    } catch (e) {
      console.error('Error saving document:', e);
      toast('Error al guardar en Firestore', 'error');
    }
    return;
  }

  // ── CAMPOS GENÉRICOS para otras colecciones ──
  collection.fields.forEach(f => {
    if (collection.coleccion_padre && f.name === collection.campo_referencia) return;
    const el = form.elements[f.name];
    if (!el) return;
    const errEl = document.getElementById('err-'+f.name);
    let val = f.type === 'boolean' ? el.checked : el.value;

    errEl.style.display='none';
    el.classList.remove('invalid');

    if (f.required) {
      if (f.type === 'number' && (val === '' || isNaN(Number(val)))) {
        errEl.textContent='Requerido'; errEl.style.display='block'; el.classList.add('invalid'); valid=false;
      } else if (f.type !== 'boolean' && f.type !== 'number' && (!val || val.trim()==='')) {
        errEl.textContent='Requerido'; errEl.style.display='block'; el.classList.add('invalid'); valid=false;
      }
    }
    if (f.min !== undefined && val !== '' && val !== '' && Number(val) < f.min) {
      errEl.textContent=`Mínimo ${f.min}`; errEl.style.display='block'; el.classList.add('invalid'); valid=false;
    }
  });

  if (!valid) return;

  const data = {};

  // Agregar campo padre si es subcolección
  if (collection.coleccion_padre) {
    data[collection.campo_referencia] = document.getElementById('parent-doc-select').value;
  }

  collection.fields.forEach(f => {
    if (collection.coleccion_padre && f.name === collection.campo_referencia) return;
    const el = form.elements[f.name];
    if (!el) return;
    if (f.type === 'boolean') data[f.name] = el.checked;
    else if (f.type === 'number') data[f.name] = el.value !== '' ? Number(el.value) : null;
    else data[f.name] = el.value;
  });

  // Calcular subtotal si aplica
  if (collection.campos_calculo_total && data.cantidad && data.precio_unitario) {
    data[collection.campos_calculo_total] = data.cantidad * data.precio_unitario;
  }

  if (!documents[collectionId]) documents[collectionId] = [];

  try {
    if (editingDocumentId) {
      data.id = editingDocumentId;
      await saveDocumentToFirestore(collectionId, data);
      const idx = documents[collectionId].findIndex(d => d.id === editingDocumentId);
      if (idx >= 0) documents[collectionId][idx] = data;
      toast('Documento actualizado', 'success');
    } else {
      data.id = gId();
      await saveDocumentToFirestore(collectionId, data);
      documents[collectionId].push(data);
      toast('Documento creado', 'success');
    }

    // Actualizar total del padre si es subcolección
    if (collection.coleccion_padre && collection.campos_calculo_total) {
      await calculateParentTotal(collection.coleccion_padre, data[collection.campo_referencia]);
    }

    closeDocumentModal();
    renderDocumentsList();
    updateNavBadges();
  } catch (e) {
    console.error('Error saving document:', e);
    toast('Error al guardar en Firestore', 'error');
  }
}

async function deleteDocument(collectionId, documentId) {
  if (!confirm('¿Eliminar este documento?')) return;

  const collection = collections[collectionId];
  const target = (documents[collectionId] || []).find(d => d.id === documentId) || {};
  const parentRef = target[collection?.campo_referencia];

  try {
    await deleteDocumentFromFirestore(documentId);
    documents[collectionId] = (documents[collectionId]||[]).filter(d => d.id !== documentId);

    // Actualizar total del padre si es subcolección
    if (collection?.coleccion_padre && collection?.campos_calculo_total && parentRef) {
      await calculateParentTotal(collection.coleccion_padre, parentRef);
    }

    renderDocumentsList();
    updateNavBadges();
    toast('Documento eliminado', 'success');
  } catch (e) {
    console.error('Error deleting document:', e);
    toast('Error al eliminar de Firestore', 'error');
  }
}

// ══════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════
function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function toast(msg, type) {
  const el = document.createElement('div');
  el.className = type === 'success'
    ? 'fixed bottom-6 right-6 px-5 py-3 rounded-xl bg-emerald-600/90 text-white text-sm font-medium z-50 shadow-lg backdrop-blur-sm animate-[slideIn_0.3s_ease-out]'
    : 'fixed bottom-6 right-6 px-5 py-3 rounded-xl bg-red-600/90 text-white text-sm font-medium z-50 shadow-lg backdrop-blur-sm animate-[slideIn_0.3s_ease-out]';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}

// ── Start ──
init();
