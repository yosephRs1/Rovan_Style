/* ==========================================================================
   ROVAN STYLE · DATOS DE LA TIENDA
   --------------------------------------------------------------------------
   Este es el archivo que más vas a editar al principio:
     1) CONFIG      → WhatsApp, redes sociales, envío gratis, descuento…
     2) IMAGES      → imágenes grandes de la portada (puedes usar img/tu-foto.jpg)
     3) PRODUCTS    → los 60 productos (15 por categoría)
   ========================================================================== */

/* ---------- 1) CONFIGURACIÓN GENERAL ---------- */
const CONFIG = {
  storeName: 'ROVAN STYLE',
  currency: 'S/',                    // símbolo de moneda
  freeShippingFrom: 240,             // envío gratis desde este monto (S/)
  welcomeDiscount: 0.10,             // 10 % de descuento de bienvenida

  // WhatsApp: número con código de país y SIN "+" ni espacios (Perú = 51)
  whatsappNumber: '51938193065',
  whatsappMessage: 'Hola ROVAN STYLE, quiero información sobre la tienda y sus productos...',

  // Redes sociales: reemplaza por tus enlaces reales
  social: {
    tiktok: 'https://www.tiktok.com/@rovanstyle',
    facebook: 'https://www.facebook.com/rovanstyle'
  },

  // Dónde guardarás las fotos de los productos
  imageFolder: 'img/productos/',
  imageExt: 'jpg'
};

/* ---------- 2) IMÁGENES DE LA PORTADA ----------
   Ahora usan fotos de ejemplo en internet (Pexels).
   Para usar las tuyas: guárdalas en la carpeta img/ y cambia la ruta,
   por ejemplo:  hero: 'img/hero.jpg'                                      */
const IMAGES = {
  hero:      'img/hero1.jpg',
  prendas:   'https://images.pexels.com/photos/11158639/pexels-photo-11158639.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800',
  calzados:  'https://images.pexels.com/photos/35903994/pexels-photo-35903994.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800',
  accesorios:'https://images.pexels.com/photos/32427341/pexels-photo-32427341.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800',
  abrigos:   'https://images.pexels.com/photos/19113851/pexels-photo-19113851.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800',
  editorial: 'https://images.pexels.com/photos/6626406/pexels-photo-6626406.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600',
  member:    'https://images.pexels.com/photos/32222729/pexels-photo-32222729.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800'
};

/* ---------- COLORES DISPONIBLES (paleta beige / negro / tierra) ----------
   La clave (ej: "negro") se usa en los nombres de las imágenes:
   img/productos/PRE-01-negro.jpg                                           */
const PALETTE = {
  negro:     { name: 'Negro',         hex: '#1b1815' },
  blanco:    { name: 'Blanco hueso',  hex: '#f3efe6' },
  crema:     { name: 'Crema',         hex: '#e9dfc9' },
  beige:     { name: 'Beige',         hex: '#d6c4a2' },
  arena:     { name: 'Arena',         hex: '#c2a97e' },
  camel:     { name: 'Camel',         hex: '#a67c47' },
  tierra:    { name: 'Tierra',        hex: '#8a5a3b' },
  chocolate: { name: 'Chocolate',     hex: '#4a3326' },
  oliva:     { name: 'Oliva',         hex: '#6b6b43' },
  bosque:    { name: 'Verde bosque',  hex: '#2f4a3a' },
  gris:      { name: 'Gris piedra',   hex: '#9a958c' },
  grafito:   { name: 'Grafito',       hex: '#3a3836' },
  marino:    { name: 'Azul marino',   hex: '#1f2b44' },
  denim:     { name: 'Azul denim',    hex: '#4f6f94' },
  burdeos:   { name: 'Burdeos',       hex: '#5b2230' },
  terracota: { name: 'Terracota',     hex: '#b0603f' }
};

/* ---------- TALLAS SEGÚN EL TIPO DE PRODUCTO ---------- */
const SIZE_SETS = {
  ropa:     ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  pantalon: ['28', '30', '32', '34', '36', '38'],
  calzado:  ['39', '40', '41', '42', '43', '44', '45'],
  cinturon: ['85', '90', '95', '100', '105'],
  calcetin: ['39-42', '43-46'],
  unica:    ['Única']
};

/* ---------- CATEGORÍAS ---------- */
const CATEGORIES = [
  { id: 'prendas',    name: 'Prendas de vestir', short: 'Prendas',    blurb: 'Polos, camisas, hoodies, jeans y pantalones para tu día a día urbano.' },
  { id: 'calzados',   name: 'Calzados',          short: 'Calzados',   blurb: 'Zapatillas, botines y mocasines con la comodidad que necesitas para caminar la ciudad.' },
  { id: 'accesorios', name: 'Accesorios',        short: 'Accesorios', blurb: 'Gorras, mochilas, cinturones y detalles que terminan de definir tu look.' },
  { id: 'abrigos',    name: 'Abrigos',           short: 'Abrigos',    blurb: 'Bombers, parkas, casacas y abrigos para enfrentar el frío con estilo.' }
];

/* ---------- 3) PRODUCTOS ----------
   Cada línea es un producto:
   P( código, categoría, nombre, precio, precioAnterior, etiqueta, [colores], tipoDeTalla, descripción, material )
   - precioAnterior: pon un número para mostrar precio tachado (oferta) o null.
   - etiqueta: 'nuevo' | 'top' | null  (si hay precioAnterior se muestra automáticamente "Oferta").
   - Las fotos se nombran:  CÓDIGO-color.jpg   →  PRE-01-negro.jpg  (ver README.md)
   ------------------------------------------------------------------------ */
function P(id, cat, name, price, oldPrice, tag, colors, sizeType, desc, mat) {
  return { id, cat, name, price, oldPrice, tag, colors, sizeType, desc, mat };
}

const PRODUCTS = [
  /* ===== PRENDAS DE VESTIR (15) ===== */
  P('PRE-01','prendas','Polo Essential Puma',59.90,null,'nuevo',['negro','blanco','crema','oliva','marino'],'ropa','Polo de corte regular en algodón pima de tacto suave. La base perfecta para cualquier look urbano.','100% algodón'),
  P('PRE-02','prendas','Camiseta Oversize Urban Fit',69.90,89.90,null,['negro','beige','gris','chocolate'],'ropa','Silueta amplia con hombros caídos y gramaje pesado que mantiene la forma lavado tras lavado.','100% algodón 220 g/m²'),
  P('PRE-03','prendas','Camisa Lino Manga Corta',99.90,null,'nuevo',['blanco','arena','oliva','marino'],'ropa','Camisa fresca de lino con cuello camp y botones de acabado mate. Ideal para días cálidos.','55% lino, 45% algodón'),
  P('PRE-04','prendas','Camisa Oxford Slim Fit',119.90,null,null,['blanco','denim','beige'],'ropa','Clásica camisa oxford de corte entallado. Se luce abierta sobre un polo o abotonada con chinos.','100% algodón oxford'),
  P('PRE-05','prendas','Polo Piqué Clásico',79.90,null,null,['negro','marino','crema','bosque','burdeos'],'ropa','Polo de piqué con cuello estructurado y botones, un básico elegante para el trabajo o el fin de semana.','100% algodón piqué'),
  P('PRE-06','prendas','Hoodie Canguro Heavyweight',149.90,179.90,null,['negro','gris','tierra','crema'],'ropa','Hoodie de felpa gruesa con capucha forrada y bolsillo canguro. Calidez y presencia.','80% algodón, 20% poliéster'),
  P('PRE-07','prendas','Sudadera Crewneck Básica',109.90,null,null,['grafito','beige','bosque','burdeos'],'ropa','Sudadera de cuello redondo con interior suave y puños acanalados. Un esencial atemporal.','80% algodón, 20% poliéster'),
  P('PRE-08','prendas','Jogger Cargo Utility',129.90,null,'nuevo',['negro','oliva','arena','grafito'],'ropa','Jogger con bolsillos cargo laterales, cintura elástica con cordón y tobillo ajustado.','98% algodón, 2% elastano'),
  P('PRE-09','prendas','Pantalón Chino Slim',139.90,null,null,['beige','marino','oliva','negro'],'pantalon','Chino de corte slim en sarga elástica. Se adapta a tu movimiento sin perder la forma.','98% algodón, 2% elastano'),
  P('PRE-10','prendas','Jean Straight Washed',159.90,199.90,null,['denim','negro','gris'],'pantalon','Jean de corte recto con lavado suave y costuras reforzadas. Un clásico que combina con todo.','99% algodón, 1% elastano'),
  P('PRE-11','prendas','Short Cargo Urbano',89.90,null,'nuevo',['arena','oliva','negro'],'ropa','Short largo hasta la rodilla con bolsillos cargo y tela ligera resistente.','100% algodón ripstop'),
  P('PRE-12','prendas','Pantalón Wide Leg Tailored',169.90,null,'nuevo',['chocolate','negro','crema'],'pantalon','Pierna ancha con pinzas y caída fluida. Elegancia relajada con espíritu streetwear.','65% poliéster, 33% viscosa, 2% elastano'),
  P('PRE-13','prendas','Suéter Punto Texturizado',139.90,null,null,['crema','camel','marino','bosque'],'ropa','Suéter de punto con textura en relieve y cuello redondo. Suave y abrigador.','60% algodón, 40% acrílico'),
  P('PRE-14','prendas','Camiseta Manga Larga Henley',74.90,null,null,['blanco','negro','oliva','terracota'],'ropa','Henley de manga larga con tapeta de botones. Perfecta sola o como capa interior.','100% algodón peinado'),
  P('PRE-15','prendas','Polo Tejido Retro Stripes',94.90,119.90,null,['crema','marino','tierra'],'ropa','Polo tejido con rayas de inspiración retro y cuello polo suave. Un guiño vintage moderno.','70% algodón, 30% poliéster'),

  /* ===== CALZADOS (15) ===== */
  P('CAL-01','calzados','Zapatilla Urban Runner',229.90,null,'nuevo',['blanco','negro','arena'],'calzado','Zapatilla ligera de malla transpirable con suela amortiguada para caminar todo el día.','Malla textil y sintético'),
  P('CAL-02','calzados','Sneaker Cuero Minimal',279.90,null,'top',['blanco','negro','beige'],'calzado','Sneaker minimalista de cuero liso con suela de goma cosida. Sobrio y versátil.','Cuero vacuno, suela de goma'),
  P('CAL-03','calzados','Zapatilla Chunky Street',259.90,319.90,null,['crema','grafito','tierra'],'calzado','Suela voluminosa y paneles superpuestos para un look urbano con personalidad.','Sintético y malla, suela EVA'),
  P('CAL-04','calzados','Botín Chelsea Cuero',329.90,null,null,['negro','chocolate','camel'],'calzado','Botín chelsea de cuero con elásticos laterales y suela con tacón bajo.','Cuero vacuno'),
  P('CAL-05','calzados','Mocasín Suede Casual',249.90,null,null,['camel','chocolate','marino'],'calzado','Mocasín de ante suave con plantilla acolchada. Casual y elegante a la vez.','Ante vacuno, forro textil'),
  P('CAL-06','calzados','Zapatilla High-Top Canvas',159.90,null,null,['negro','blanco','oliva'],'calzado','Clásica caña alta de lona con puntera de goma. Un ícono del estilo urbano.','Lona de algodón, suela vulcanizada'),
  P('CAL-07','calzados','Bota Work Utility',349.90,null,'nuevo',['camel','chocolate','negro'],'calzado','Bota robusta de inspiración workwear con suela dentada de gran agarre.','Cuero nobuck, suela de goma'),
  P('CAL-08','calzados','Zapatilla Slip-On Knit',189.90,null,null,['gris','negro','beige'],'calzado','Zapatilla sin cordones de tejido elástico tipo calcetín. Se ajusta como un guante.','Tejido knit, suela EVA'),
  P('CAL-09','calzados','Sandalia Slide Comfort',79.90,null,null,['negro','arena','oliva'],'calzado','Slide de espuma moldeada con plantilla anatómica. Comodidad inmediata.','EVA inyectado'),
  P('CAL-10','calzados','Zapato Derby Casual',299.90,349.90,null,['negro','chocolate'],'calzado','Derby de cuero con cordones y suela ligera. Para quienes combinan oficina y calle.','Cuero vacuno'),
  P('CAL-11','calzados','Zapatilla Retro Court',219.90,null,null,['blanco','bosque','marino'],'calzado','Inspirada en las canchas de los 80, con paneles perforados y detalles en contraste.','Sintético y cuero, suela de goma'),
  P('CAL-12','calzados','Bota Desert Ante',289.90,null,'nuevo',['arena','tierra','gris'],'calzado','Bota desert de ante con cordones y suela de crepé natural. Un clásico renovado.','Ante vacuno, suela de crepé'),
  P('CAL-13','calzados','Zapatilla Trail Urbano',269.90,null,null,['oliva','grafito','terracota'],'calzado','Perfil técnico para ciudad y senderos suaves, con suela de tacos y malla resistente.','Malla técnica, suela de goma'),
  P('CAL-14','calzados','Náutico Cuero Casual',239.90,null,null,['camel','marino','chocolate'],'calzado','Náutico de cuero con cordón perimetral y suela antideslizante. Look relajado de verano.','Cuero vacuno'),
  P('CAL-15','calzados','Zapatilla Platform Classic',199.90,null,null,['blanco','negro','crema'],'calzado','Silueta clásica con plataforma sutil que suma altura y estilo.','Sintético, suela de goma'),

  /* ===== ACCESORIOS (15) ===== */
  P('ACC-01','accesorios','Gorra Dad Hat Bordada',49.90,null,'nuevo',['negro','beige','oliva','marino'],'unica','Gorra de visera curva con logo bordado y cierre ajustable metálico.','100% algodón twill'),
  P('ACC-02','accesorios','Cinturón Cuero Clásico',89.90,null,null,['negro','chocolate','camel'],'cinturon','Cinturón de cuero genuino con hebilla metálica mate. Atemporal y resistente.','Cuero vacuno, hebilla de acero'),
  P('ACC-03','accesorios','Mochila Urban Commuter',189.90,null,'top',['negro','grafito','oliva'],'unica','Mochila con compartimento acolchado para laptop de 15", bolsillos ocultos y tela repelente al agua.','Poliéster 600D reciclado'),
  P('ACC-04','accesorios','Riñonera Crossbody Tech',99.90,129.90,null,['negro','arena','oliva'],'unica','Riñonera cruzada con cierres resistentes y correa regulable. Ligera y funcional.','Nylon ripstop'),
  P('ACC-05','accesorios','Billetera Cuero Slim',79.90,null,null,['negro','chocolate','camel'],'unica','Billetera compacta con 6 ranuras para tarjetas y compartimento para billetes.','Cuero vacuno'),
  P('ACC-06','accesorios','Lentes de Sol Aviator Mate',129.90,null,'nuevo',['negro','camel','grafito'],'unica','Montura aviador en acabado mate con lentes polarizados y protección UV400.','Montura de metal, lentes policarbonato'),
  P('ACC-07','accesorios','Beanie Tejido Rib',39.90,null,null,['negro','crema','burdeos','oliva'],'unica','Gorro de punto acanalado con puño doblado. Suave, cálido y combinable.','100% acrílico'),
  P('ACC-08','accesorios','Bufanda Lana Merino',119.90,null,null,['gris','camel','marino'],'unica','Bufanda larga en mezcla de lana merino con flecos sutiles. Calidez sin peso.','70% lana merino, 30% poliamida'),
  P('ACC-09','accesorios','Reloj Minimal Mesh',199.90,249.90,null,['negro','gris'],'unica','Reloj de cuarzo de esfera limpia con correa de malla milanesa ajustable.','Caja de acero inoxidable'),
  P('ACC-10','accesorios','Pulsera Cuero Trenzada',34.90,null,null,['negro','camel','chocolate'],'unica','Pulsera trenzada a mano con cierre magnético de acero.','Cuero vacuno, cierre de acero'),
  P('ACC-11','accesorios','Bucket Hat Nylon',59.90,null,'nuevo',['negro','beige','bosque'],'unica','Sombrero bucket ligero y plegable con ojales de ventilación. Tendencia urbana pura.','100% nylon'),
  P('ACC-12','accesorios','Tote Bag Canvas',69.90,null,null,['crema','negro','arena'],'unica','Bolso tote de lona gruesa con asas largas y bolsillo interior con cierre.','100% algodón canvas'),
  P('ACC-13','accesorios','Pack x3 Calcetines Essential',44.90,null,null,['negro','blanco','gris'],'calcetin','Tres pares de calcetines de caña media con talón reforzado y puntera sin costuras.','78% algodón, 20% poliamida, 2% elastano'),
  P('ACC-14','accesorios','Collar Cadena Acero',54.90,null,null,['grafito','gris'],'unica','Cadena de eslabones en acero inoxidable con cierre de mosquetón. No se oxida.','Acero inoxidable 316L'),
  P('ACC-15','accesorios','Gafas Wayfarer Carey',109.90,null,null,['tierra','negro'],'unica','Montura wayfarer en acetato efecto carey con protección UV400.','Acetato, lentes UV400'),

  /* ===== ABRIGOS (15) ===== */
  P('ABR-01','abrigos','Chaqueta Bomber Satinada',229.90,null,'nuevo',['negro','oliva','tierra'],'ropa','Bomber de acabado satinado con puños y cuello acanalados. Un clásico del streetwear.','100% poliéster satinado'),
  P('ABR-02','abrigos','Casaca Denim Trucker',199.90,null,null,['denim','negro','crema'],'ropa','Trucker de mezclilla con botones metálicos y bolsillos en el pecho. Va con todo.','100% algodón denim'),
  P('ABR-03','abrigos','Parka Impermeable Urban',349.90,429.90,null,['oliva','negro','marino'],'ropa','Parka con capucha ajustable, costuras selladas y forro interior abrigador.','Poliéster impermeable, forro acolchado'),
  P('ABR-04','abrigos','Chaleco Puffer Ligero',189.90,null,null,['negro','beige','bosque'],'ropa','Chaleco acolchado muy ligero, ideal para llevar solo o como capa extra.','Poliéster, relleno reciclado'),
  P('ABR-05','abrigos','Abrigo Lana Largo',449.90,null,'top',['camel','grafito','negro'],'ropa','Abrigo largo en mezcla de lana con solapa clásica y botonadura sencilla. Elegancia atemporal.','60% lana, 40% poliéster'),
  P('ABR-06','abrigos','Chaqueta Cuero Biker',429.90,null,null,['negro','chocolate'],'ropa','Biker de cuero con cierres diagonales y forro interior. Actitud en estado puro.','Cuero vacuno, forro de poliéster'),
  P('ABR-07','abrigos','Cortaviento Tech Shell',179.90,null,'nuevo',['negro','arena','marino'],'ropa','Cortaviento ultraligero y repelente al agua con capucha enrollable.','100% nylon técnico'),
  P('ABR-08','abrigos','Overshirt Cotelé',159.90,null,null,['tierra','oliva','crema','negro'],'ropa','Sobrecamisa de pana cotelé con bolsillos de parche. Perfecta para entretiempo.','100% algodón cotelé'),
  P('ABR-09','abrigos','Casaca Harrington',209.90,null,null,['beige','marino','negro'],'ropa','Casaca de cuello alto con forro tartán y cierre frontal. Clásica y versátil.','65% poliéster, 35% algodón'),
  P('ABR-10','abrigos','Puffer Jacket Oversize',339.90,399.90,null,['negro','tierra','gris'],'ropa','Puffer de corte amplio con cuello alto y relleno térmico. Máximo abrigo.','Poliéster, relleno térmico'),
  P('ABR-11','abrigos','Blazer Casual Estructurado',279.90,null,null,['negro','marino','camel'],'ropa','Blazer de hombros definidos y forro interior, pensado para vestirse sobre un polo.','65% poliéster, 33% viscosa, 2% elastano'),
  P('ABR-12','abrigos','Chaqueta Coach Nylon',169.90,null,null,['negro','beige','bosque'],'ropa','Chaqueta coach con botones de presión y cuello clásico. Ligera y práctica.','100% nylon'),
  P('ABR-13','abrigos','Cárdigan Chunky Knit',199.90,null,'nuevo',['crema','chocolate','grafito'],'ropa','Cárdigan de punto grueso con botones de madera y bolsillos laterales.','50% algodón, 50% acrílico'),
  P('ABR-14','abrigos','Trench Corto Algodón',319.90,null,null,['beige','arena','negro'],'ropa','Trench de largo medio con cinturón, solapas anchas y tela resistente a la lluvia ligera.','100% algodón gabardina'),
  P('ABR-15','abrigos','Casaca Sherpa Reversible',289.90,null,null,['crema','tierra','negro'],'ropa','Casaca con interior de sherpa y exterior liso: dos looks en una sola prenda.','Poliéster y sherpa')
];

/* Mapa rápido para buscar un producto por su código */
const PRODUCT_MAP = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));

/* ---------- CUPONES ADICIONALES ----------
   Agrega tus propios códigos aquí. percent: 0.05 = 5 %                      */
const COUPONS = {
  URBAN5: { percent: 0.05 }
};

/* ---------- RESEÑAS INICIALES (de ejemplo) ---------- */
const REVIEWS_SEED = [
  { name: 'Diego M.',   city: 'Lima',       rating: 5, title: 'Calidad que se nota',           text: 'El polo pima es suavísimo y mantiene la forma después de varios lavados. Llegó en 2 días. Ya estoy pidiendo otro color.', date: '2025-09-14' },
  { name: 'Andrés A.',  city: 'Cajamarca',  rating: 5, title: 'Muy buena atención',            text: 'Tuve dudas con la talla y me ayudaron por WhatsApp en minutos. La casaca bomber me quedó perfecta.', date: '2025-09-02' },
  { name: 'Luis P.',    city: 'Trujillo',   rating: 4, title: 'Buen estilo y buen precio',     text: 'Las zapatillas son cómodas y se ven premium. El empaque muy cuidado. Solo le quito una estrella porque tardó un día más de lo previsto.', date: '2025-08-27' },
  { name: 'Renzo C.',   city: 'Arequipa',   rating: 5, title: 'El jean straight es lo máximo', text: 'El lavado es justo como en la foto y la tela es resistente. Me hice miembro y el 10% de descuento se aplicó automático.', date: '2025-08-19' },
  { name: 'Marco T.',   city: 'Lima',       rating: 5, title: 'Experiencia de compra fluida',  text: 'La página es rápida y el proceso de pago es muy claro. Me gustó poder elegir entre varios colores y ver las tallas disponibles.', date: '2025-08-11' },
  { name: 'Sebastián R.',city: 'Piura',     rating: 4, title: 'Excelente abrigo',              text: 'La parka es abrigadora sin ser pesada. El color oliva es tal cual lo esperaba. Recomendado.', date: '2025-07-30' }
];

/* ---------- DEPARTAMENTOS / PROVINCIAS / DISTRITOS (Perú, muestra) ---------- */
const UBIGEO = {
  'Lima': {
    'Lima': ['Miraflores','San Isidro','Santiago de Surco','San Borja','La Molina','Barranco','Jesús María','Lince','Magdalena del Mar','San Miguel','Los Olivos','San Juan de Lurigancho','Ate','Comas','Villa El Salvador'],
    'Huaral': ['Huaral','Chancay'],
    'Cañete': ['San Vicente de Cañete','Mala']
  },
  'Callao': { 'Callao': ['Callao','Bellavista','La Perla','La Punta','Ventanilla'] },
  'Cajamarca': { 'Cajamarca': ['Cajamarca','Los Baños del Inca','Llacanora'], 'Jaén': ['Jaén','Bellavista'], 'Chota': ['Chota'] },
  'La Libertad': { 'Trujillo': ['Trujillo','Víctor Larco Herrera','La Esperanza','El Porvenir'], 'Ascope': ['Ascope','Chocope'] },
  'Arequipa': { 'Arequipa': ['Arequipa','Cayma','Yanahuara','Cerro Colorado','Socabaya'], 'Camaná': ['Camaná'] },
  'Cusco': { 'Cusco': ['Cusco','San Sebastián','Wanchaq','Santiago'], 'Urubamba': ['Urubamba','Ollantaytambo'] },
  'Piura': { 'Piura': ['Piura','Castilla','Veintiséis de Octubre'], 'Sullana': ['Sullana'] },
  'Lambayeque': { 'Chiclayo': ['Chiclayo','José Leonardo Ortiz','La Victoria'], 'Lambayeque': ['Lambayeque'] },
  'Ica': { 'Ica': ['Ica','La Tinguiña','Subtanjalla'], 'Pisco': ['Pisco','San Andrés'] },
  'Junín': { 'Huancayo': ['Huancayo','El Tambo','Chilca'] }
};

/* Puntos de recojo (ejemplos: cámbialos por tus tiendas reales) */
const PICKUP_POINTS = [
  { id: 'pk1', name: 'Tienda ROVAN · Miraflores',  address: 'Av. Larco 000, Miraflores, Lima' },
  { id: 'pk2', name: 'Punto de recojo · Cajamarca', address: 'Jr. del Comercio 000, Cajamarca' },
  { id: 'pk3', name: 'Punto de recojo · Trujillo',  address: 'Av. España 000, Trujillo' }
];

/* ---------- PÁGINAS DE INFORMACIÓN (footer) ---------- */
const INFO_PAGES = {
  envios: {
    title: 'Envíos y entregas',
    body: [
      'Realizamos envíos a todo el Perú. En Lima y Callao el envío estándar demora de 2 a 4 días hábiles; en provincias, de 4 a 7 días hábiles.',
      'El envío es gratis en compras desde S/ 240. Si compras antes de las 12:00 h en Lima, puedes elegir el envío exprés y recibir tu pedido el siguiente día hábil.',
      'También puedes recoger tu pedido sin costo en uno de nuestros puntos de recojo.'
    ]
  },
  cambios: {
    title: 'Cambios y devoluciones',
    body: [
    `En Rovan Style buscamos garantizar una experiencia de compra satisfactoria. Somos una tienda exclusivamente virtual, por lo que todas las solicitudes de cambios y devoluciones deberán realizarse mediante nuestros canales oficiales de atención. Los clientes podrán solicitar cambios de talla o modelo, sujetos a disponibilidad, siempre que el producto no presente señales de uso y conserve sus etiquetas, accesorios y empaque original cuando corresponda. Si el producto llega defectuoso, dañado o es diferente al solicitado, el clientebuscar garantizar una experiencia de compra satisfactoria. Somos una tienda exclusivamente virtual, por lo que todas las solicitudes de cambios y devoluciones deberán realizarse mediante nuestros canales oficiales de atención. Los clientes podrán solicitar cambios de talla o modelo, sujetos a disponibilidad, siempre que el producto no presente señales de uso y conserve sus etiquetas, accesorios y empaque original cuando corresponda. Si el producto llega defectuoso, dañado o es diferente al solicitado, el cliente   podrá comunicarse con nosotros para recibir una solución conforme a la legislación peruana. Para iniciar una solicitud, deberá indicar su nombre, número de pedido y motivo; también podremos solicitar fotografías del producto. Los costos de envío por cambios solicitados por preferencia personal serán comunicados previamente. Cuando el inconveniente sea responsabilidad de Rovan Style, no se trasladarán indebidamente esos gastos al consumidor. Los reembolsos, cuando correspondan, se coordinarán considerando el medio de pago y los derechos legales del cliente. Estas condiciones no limitan los derechos del consumidor reconocidos por la legislación vigente. Para consultas o solicitudes, puedes contactarnos mediante nuestros canales oficiales. Correo de atención: atencion@rovastyle.com. En Rovan Style trabajamos para ofrecer una experiencia de compra transparente y confiable.`
    ]
  },
  contacto: {
    title: 'Contacto',
    body: [
      'Estamos para ayudarte con tallas, disponibilidad y el estado de tu pedido.',
      'Atención por WhatsApp de lunes a sábado de 9:00 a 20:00 h. Usa el botón verde flotante en la esquina de la pantalla.'
    ]
  },
  terminos: {
    title: 'Términos y condiciones',
    body: [
      `Bienvenido a Rovan Style. En Rovan Style nos comprometemos a ofrecer una experiencia de compra virtual segura, transparente y satisfactoria. Somos una tienda exclusivamente online dedicada a la comercialización de calzado y productos relacionados con la moda, por lo que no contamos con una tienda física ni un establecimiento de atención presencial. Al ingresar a nuestro sitio web, registrarte o realizar una compra, aceptas los presentes términos y condiciones. Registro y cuenta de usuario: Para registrarte en Rovan Style únicamente solicitamos una dirección de correo electrónico válida. El usuario es responsable de proporcionar información correcta y mantener la confidencialidad de sus credenciales de acceso, así como de las actividades realizadas desde su cuenta. Productos y disponibilidad: Los productos publicados en nuestro sitio web están sujetos a disponibilidad de stock. Las imágenes son referenciales y pueden existir pequeñas variaciones de tonalidad o apariencia debido a la iluminación, la pantalla o la configuración del dispositivo utilizado. Precios y pagos: Los precios de los productos se muestran en soles peruanos, salvo que se indique expresamente otra moneda. Los medios de pago disponibles serán informados durante el proceso de compra. Antes de confirmar el pedido, el cliente deberá revisar el precio, los costos adicionales y el importe total de su compra. Proceso de compra y datos del cliente: Para gestionar una compra, Rovan Style podrá solicitar información como nombres y apellidos, número de teléfono y dirección de entrega. Estos datos serán utilizados para identificar al comprador, procesar el pedido y coordinar la entrega del producto.`
    ]
  },
  privacidad: {
    title: 'Aviso de privacidad',
    body: [
      `En Rovan Style respetamos la privacidad de nuestros usuarios y protegemos sus datos personales conforme a la Ley N.º 29733 y su reglamento vigente en el Perú. Al crear una cuenta recopilamos únicamente el correo electrónico del usuario. Al realizar una compra, solicitamos además su nombre, número de teléfono y dirección de entrega para identificar al comprador, gestionar el pedido y coordinar el envío. Esta información también puede utilizarse para atender consultas, cambios, devoluciones y otros asuntos relacionados con la compra. Adoptamos medidas razonables para proteger los datos personales y mantener su confidencialidad. Rovan Style no vende ni comercializa esta información; únicamente podrá compartirla con empresas de transporte, proveedores de pago cuando corresponda o autoridades competentes cuando exista una obligación legal. Los datos serán conservados durante el tiempo necesario para cumplir las finalidades informadas y las obligaciones legales aplicables. Los usuarios pueden solicitar el acceso, rectificación, cancelación u oposición al tratamiento de sus datos conforme a la legislación vigente. Para consultas o solicitudes relacionadas con la privacidad, puedes escribirnos a atencion@rovanstyle.com o comunicarte mediante nuestros canales oficiales de atención.`
    ]
  }
};
