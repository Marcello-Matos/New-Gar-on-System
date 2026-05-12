import React from 'react';
import { createRoot } from 'react-dom/client';
import { QRCodeCanvas } from 'qrcode.react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Bike, CheckCircle2, ChefHat, Clock, Copy, CreditCard, Edit3, Gift, Home, MapPin, MessageCircle, PackageCheck, Plus, QrCode, Search, Settings, ShoppingCart, Star, Store, Trash2, Users, Wallet } from 'lucide-react';
import { api } from './api';
import { categories, defaultProducts, getStoredProducts, saveStoredProducts } from './catalogData';
import './styles.css';

const money = (value) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const tenant = {
  name: 'Burger House Premium',
  subdomain: 'burgerhouse.systemgarcom.com',
  plan: 'Plano Pro',
  open: true,
  hours: '18:00 às 23:45',
  deliveryFee: 7.9,
  whatsapp: '5599999999999',
  table: new URLSearchParams(window.location.search).get('mesa') || 'Delivery',
};

const ordersSeed = [
  { id: '#1028', customer: 'Mesa 03', status: 'Novo', total: 87.7, channel: 'QR Mesa', time: 'Agora' },
  { id: '#1027', customer: 'Ana Paula', status: 'Em preparo', total: 134.5, channel: 'Delivery', time: '8 min' },
  { id: '#1026', customer: 'Mesa 01', status: 'Aceito', total: 52.8, channel: 'QR Mesa', time: '12 min' },
  { id: '#1025', customer: 'Rafael Lima', status: 'Saiu entrega', total: 99.9, channel: 'WhatsApp', time: '21 min' },
];

function App() {
  const [view, setView] = React.useState('menu');
  const [activeCategory, setActiveCategory] = React.useState('almoco');
  const [query, setQuery] = React.useState('');
  const [products, setProducts] = React.useState(getStoredProducts);
  const [apiStatus, setApiStatus] = React.useState('Conectando ao backend...');
  const [cart, setCart] = React.useState(() => JSON.parse(localStorage.getItem('system-garcom-cart') || '[]'));
  const [coupon, setCoupon] = React.useState('');
  const [checkout, setCheckout] = React.useState({ name: '', phone: '', cep: '', address: '', payment: 'Pix', note: '', type: tenant.table !== 'Delivery' ? 'Mesa' : 'Delivery' });

  React.useEffect(() => saveStoredProducts(products), [products]);
  React.useEffect(() => localStorage.setItem('system-garcom-cart', JSON.stringify(cart)), [cart]);
  React.useEffect(() => {
    api.listPublicProducts()
      .then((remoteProducts) => {
        setProducts(remoteProducts.length ? remoteProducts : defaultProducts);
        setApiStatus('Cardápio conectado ao backend Java.');
      })
      .catch(() => setApiStatus('Backend offline: cardápio usando dados locais.'));
  }, []);

  const filteredProducts = products.filter((product) => product.active !== false && product.category === activeCategory && `${product.name} ${product.description}`.toLowerCase().includes(query.toLowerCase()));
  const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
  const discount = coupon.toUpperCase() === 'PERFEITO10' ? subtotal * 0.1 : 0;
  const delivery = checkout.type === 'Delivery' ? tenant.deliveryFee : 0;
  const total = Math.max(0, subtotal - discount + delivery);

  const addToCart = (product) => setCart((current) => [...current, { uid: crypto.randomUUID(), productId: product.id, name: product.name, size: product.sizes[0], extras: product.extras.slice(0, 1), quantity: 1, unitPrice: product.price + 4, total: product.price + 4 }]);
  const removeItem = (uid) => setCart((items) => items.filter((item) => item.uid !== uid));
  const sendWhatsApp = async () => {
    try {
      await api.createOrder({
        customerName: checkout.name || tenant.table,
        phone: checkout.phone,
        cep: checkout.cep,
        address: checkout.address,
        tableName: tenant.table,
        channel: checkout.type,
        payment: checkout.payment,
        note: checkout.note,
        discount,
        deliveryFee: delivery,
        items: cart.map((item) => ({
          productId: item.productId,
          name: item.name,
          size: item.size,
          quantity: item.quantity,
          unitPrice: item.unitPrice || item.total,
          extras: item.extras,
        })),
      });
      setApiStatus('Pedido enviado para o backend Java.');
    } catch (error) {
      setApiStatus('Backend offline: pedido enviado apenas pelo WhatsApp.');
    }
    const lines = cart.map((item) => `- ${item.quantity}x ${item.name} (${item.size}) + ${item.extras.join(', ')} = ${money(item.total)}`).join('%0A');
    const text = `Novo pedido ${tenant.name}%0ACliente: ${checkout.name || tenant.table}%0ATipo: ${checkout.type}%0AMesa: ${tenant.table}%0A${lines}%0ATotal: ${money(total)}%0APagamento: ${checkout.payment}%0AObs: ${checkout.note || 'Sem observações'}`;
    window.open(`https://wa.me/${tenant.whatsapp}?text=${text}`, '_blank');
  };

  return <div className="app"><Sidebar view={view} setView={setView} /><main className="main"><Header /><div className="apiStatus">{apiStatus}</div>{view === 'menu' && <MenuView activeCategory={activeCategory} setActiveCategory={setActiveCategory} query={query} setQuery={setQuery} products={filteredProducts} addToCart={addToCart} />}{view === 'cart' && <CartView cart={cart} removeItem={removeItem} subtotal={subtotal} discount={discount} delivery={delivery} total={total} coupon={coupon} setCoupon={setCoupon} checkout={checkout} setCheckout={setCheckout} sendWhatsApp={sendWhatsApp} />}{view === 'qr' && <QrView />}{view === 'delivery' && <DeliveryView />}{view === 'admin' && <AdminView products={products} setProducts={setProducts} />}</main>{cart.length > 0 && <button className="dock" onClick={() => setView('cart')}><ShoppingCart /> {cart.length} itens • {money(total)}</button>}</div>;
}

function Sidebar({ view, setView }) {
  const items = [['menu', ChefHat, 'Cardápio'], ['cart', ShoppingCart, 'Checkout'], ['qr', QrCode, 'QR Mesas'], ['delivery', Bike, 'Delivery'], ['admin', Settings, 'Admin SaaS']];
  return <aside className="sidebar"><div className="brand"><Store /><span>System Garcom</span></div>{items.map(([id, Icon, label]) => <button key={id} className={view === id ? 'active' : ''} onClick={() => setView(id)}><Icon size={19} />{label}</button>)}</aside>;
}

function Header() {
  return <section className="hero"><div><span className="pill"><Clock size={15} /> {tenant.open ? 'Loja aberta' : 'Loja fechada'} • {tenant.hours}</span><h1>{tenant.name}</h1><p>Cardápio digital multi-tenant com QR Code por mesa, delivery, checkout, WhatsApp e painel administrativo.</p></div><div className="heroCard"><strong>{tenant.plan}</strong><small>{tenant.subdomain}</small><small>Pedido identificado: {tenant.table}</small><small>Porta deste projeto: 5188</small></div></section>;
}

function MenuView({ activeCategory, setActiveCategory, query, setQuery, products, addToCart }) {
  return <><section className="promo"><div><Gift /><strong>Banner promocional</strong><span>Use o cupom PERFEITO10 e ganhe 10% de desconto.</span></div></section><div className="toolbar"><div className="search"><Search size={18} /><input placeholder="Busca inteligente por produto, ingrediente ou descrição..." value={query} onChange={(e) => setQuery(e.target.value)} /></div></div><div className="categories">{categories.map((category) => <button key={category.id} className={activeCategory === category.id ? 'selected' : ''} style={{ '--accent': category.color }} onClick={() => setActiveCategory(category.id)}><span>{category.icon}</span>{category.name}</button>)}</div><div className="grid">{products.map((product) => <article className="product" key={product.id}><img src={product.image} alt={product.name} /><div className="productBody"><div className="badges">{product.promo && <span>Promoção</span>}{product.best && <span><Star size={13} /> Mais vendido</span>}</div><h3>{product.name}</h3><p>{product.description}</p><small>Tamanhos: {product.sizes.join(', ')}</small><small>Adicionais: {product.extras.join(', ')}</small><div className="price"><strong>{money(product.price)}</strong>{product.oldPrice && <del>{money(product.oldPrice)}</del>}<button onClick={() => addToCart(product)}><Plus size={17} /> Adicionar</button></div></div></article>)}</div></>;
}

function CartView({ cart, removeItem, subtotal, discount, delivery, total, coupon, setCoupon, checkout, setCheckout, sendWhatsApp }) {
  return <div className="checkout"><section className="panel"><h2>Carrinho persistente</h2>{cart.length === 0 && <p>Seu carrinho está vazio.</p>}{cart.map((item) => <div className="cartItem" key={item.uid}><div><strong>{item.name}</strong><small>{item.size} • {item.extras.join(', ')}</small></div><span>{money(item.total)}</span><button onClick={() => removeItem(item.uid)}><Trash2 size={16} /></button></div>)}<label>Cupom<input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="PERFEITO10" /></label><div className="totals"><span>Subtotal {money(subtotal)}</span><span>Desconto -{money(discount)}</span><span>Frete {money(delivery)}</span><strong>Total {money(total)}</strong></div></section><section className="panel"><h2>Endereço e pagamento</h2><div className="switch"><button className={checkout.type === 'Delivery' ? 'selected' : ''} onClick={() => setCheckout({ ...checkout, type: 'Delivery' })}>Delivery</button><button className={checkout.type === 'Mesa' ? 'selected' : ''} onClick={() => setCheckout({ ...checkout, type: 'Mesa' })}>Mesa {tenant.table}</button></div>{['name', 'phone', 'cep', 'address'].map((field) => <label key={field}>{({ name: 'Nome', phone: 'WhatsApp', cep: 'CEP', address: 'Endereço' })[field]}<input value={checkout[field]} onChange={(e) => setCheckout({ ...checkout, [field]: e.target.value })} /></label>)}<label>Pagamento<select value={checkout.payment} onChange={(e) => setCheckout({ ...checkout, payment: e.target.value })}><option>Pix</option><option>Cartão online</option><option>Cartão na entrega</option><option>Dinheiro</option></select></label><label>Observações<textarea value={checkout.note} onChange={(e) => setCheckout({ ...checkout, note: e.target.value })} /></label><button className="primary" onClick={sendWhatsApp}><MessageCircle /> Enviar pedido no WhatsApp</button><div className="status"><CheckCircle2 /> Pedido recebido → Em preparo → Saiu entrega → Finalizado</div></section></div>;
}

function QrView() {
  return <section className="panel"><h2>QR Code por mesa</h2><div className="qrGrid">{['Mesa 01', 'Mesa 02', 'Mesa 03', 'Mesa 04', 'Mesa 05', 'Mesa 06'].map((table) => { const url = `${window.location.origin}?mesa=${encodeURIComponent(table)}`; return <div className="qrCard" key={table}><QRCodeCanvas value={url} size={130} /><strong>{table}</strong><small>{url}</small><button><Copy size={16} /> QR personalizado</button></div>; })}</div></section>;
}

function DeliveryView() {
  return <section className="panel"><h2>Delivery inteligente</h2><div className="mapMock"><MapPin /> Google Maps integrado • CEP • bairro • KM • rastreamento</div><div className="table">{[{ area: 'Centro', type: 'Bairro', fee: 6.9, eta: '25-35 min' }, { area: 'Jardins', type: 'KM', fee: 9.9, eta: '35-45 min' }, { area: 'Zona Sul', type: 'CEP atendido', fee: 12.9, eta: '45-60 min' }].map((zone) => <div className="row" key={zone.area}><strong>{zone.area}</strong><span>{zone.type}</span><span>{money(zone.fee)}</span><span>{zone.eta}</span></div>)}</div></section>;
}

function AdminView({ products, setProducts }) {
  const [logged, setLogged] = React.useState(() => localStorage.getItem('system-garcom-admin') === 'true');
  const [login, setLogin] = React.useState({ user: '', password: '', error: '' });
  const emptyProduct = { category: 'almoco', name: '', description: '', image: '', price: 0, oldPrice: '', promo: false, best: false, active: true, sizesText: '', extrasText: '' };
  const [form, setForm] = React.useState(emptyProduct);
  const [editingId, setEditingId] = React.useState(null);
  const chart = [{ day: 'Seg', vendas: 1200 }, { day: 'Ter', vendas: 1840 }, { day: 'Qua', vendas: 1420 }, { day: 'Qui', vendas: 2200 }, { day: 'Sex', vendas: 3190 }, { day: 'S?b', vendas: 4800 }];

  const submitLogin = (event) => {
    event.preventDefault();
    if (login.user === 'admin' && login.password === 'admin123') {
      localStorage.setItem('system-garcom-admin', 'true');
      setLogged(true);
      setLogin({ user: '', password: '', error: '' });
      return;
    }
    setLogin({ ...login, error: 'Usu?rio ou senha inv?lidos.' });
  };

  const logout = () => {
    localStorage.removeItem('system-garcom-admin');
    setLogged(false);
  };

  const normalizeProduct = () => ({
    id: editingId || Date.now(),
    category: form.category,
    name: form.name,
    description: form.description,
    image: form.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
    price: Number(form.price) || 0,
    oldPrice: Number(form.oldPrice) || undefined,
    promo: Boolean(form.promo),
    best: Boolean(form.best),
    active: form.active !== false,
    sizes: form.sizesText.split(',').map((item) => item.trim()).filter(Boolean),
    extras: form.extrasText.split(',').map((item) => item.trim()).filter(Boolean),
  });

  const saveProduct = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    const product = normalizeProduct();
    setProducts((current) => editingId ? current.map((item) => item.id === editingId ? product : item) : [product, ...current]);
    setEditingId(null);
    setForm(emptyProduct);
  };

  const editProduct = (product) => {
    setEditingId(product.id);
    setForm({ ...product, oldPrice: product.oldPrice || '', active: product.active !== false, sizesText: product.sizes.join(', '), extrasText: product.extras.join(', ') });
  };

  const duplicateProduct = (product) => setProducts((current) => [{ ...product, id: Date.now(), name: `${product.name} c?pia` }, ...current]);
  const toggleProduct = (id) => setProducts((current) => current.map((product) => product.id === id ? { ...product, active: product.active === false } : product));
  const deleteProduct = (id) => setProducts((current) => current.filter((product) => product.id !== id));

  if (!logged) {
    return <section className="panel adminLogin"><h2>Acesso administrativo</h2><p>Entre para cadastrar pratos, lanches, bebidas e sobremesas.</p><form onSubmit={submitLogin}><label>Usu?rio<input value={login.user} onChange={(event) => setLogin({ ...login, user: event.target.value })} placeholder="admin" /></label><label>Senha<input type="password" value={login.password} onChange={(event) => setLogin({ ...login, password: event.target.value })} placeholder="admin123" /></label>{login.error && <strong className="errorText">{login.error}</strong>}<button className="primary">Entrar no painel</button></form></section>;
  }

  return <div><div className="adminTop"><div><h2>Painel administrativo</h2><p>Cadastre e gerencie todos os itens do card?pio.</p></div><button onClick={logout}>Sair</button></div><div className="kpis"><Kpi icon={Wallet} title="Vendas do dia" value="R$ 4.820" /><Kpi icon={PackageCheck} title="Pedidos ativos" value="18" /><Kpi icon={CreditCard} title="Produtos" value={String(products.length)} /><Kpi icon={Users} title="Clientes novos" value="34" /></div><section className="panel"><h2>Dashboard</h2><ResponsiveContainer width="100%" height={220}><AreaChart data={chart}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="day" /><YAxis /><Tooltip /><Area dataKey="vendas" stroke="#ff6b35" fill="#ff6b3533" /></AreaChart></ResponsiveContainer></section><section className="adminProducts"><form className="panel productForm" onSubmit={saveProduct}><h2>{editingId ? 'Editar produto' : 'Cadastrar produto'}</h2><label>Categoria<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label>Nome<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Nome do prato, lanche, bebida ou sobremesa" /></label><label>Descri??o<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label><div className="formGrid"><label>Pre?o<input type="number" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} /></label><label>Pre?o promocional antigo<input type="number" step="0.01" value={form.oldPrice} onChange={(event) => setForm({ ...form, oldPrice: event.target.value })} /></label></div><label>Imagem URL<input value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} placeholder="https://..." /></label><label>Tamanhos separados por v?rgula<input value={form.sizesText} onChange={(event) => setForm({ ...form, sizesText: event.target.value })} placeholder="Individual, Grande" /></label><label>Adicionais separados por v?rgula<input value={form.extrasText} onChange={(event) => setForm({ ...form, extrasText: event.target.value })} placeholder="Bacon, Queijo extra" /></label><div className="checks"><label><input type="checkbox" checked={form.promo} onChange={(event) => setForm({ ...form, promo: event.target.checked })} /> Promo??o</label><label><input type="checkbox" checked={form.best} onChange={(event) => setForm({ ...form, best: event.target.checked })} /> Mais vendido</label><label><input type="checkbox" checked={form.active !== false} onChange={(event) => setForm({ ...form, active: event.target.checked })} /> Ativo</label></div><button className="primary"><Plus /> {editingId ? 'Salvar altera??es' : 'Cadastrar produto'}</button>{editingId && <button type="button" onClick={() => { setEditingId(null); setForm(emptyProduct); }}>Cancelar edi??o</button>}</form><div className="panel"><h2>Produtos cadastrados</h2>{categories.map((category) => <div className="categoryBlock" key={category.id}><h3>{category.icon} {category.name}</h3>{products.filter((product) => product.category === category.id).map((product) => <div className={`adminProduct ${product.active === false ? 'disabled' : ''}`} key={product.id}><img src={product.image} alt={product.name} /><div><strong>{product.name}</strong><small>{money(product.price)} ? {product.active === false ? 'Inativo' : 'Ativo'}</small></div><button onClick={() => editProduct(product)}><Edit3 size={15} /></button><button onClick={() => duplicateProduct(product)}><Copy size={15} /></button><button onClick={() => toggleProduct(product.id)}>{product.active === false ? 'Ativar' : 'Desativar'}</button><button onClick={() => deleteProduct(product.id)}><Trash2 size={15} /></button></div>)}</div>)}</div></section><section className="adminGrid"><div className="panel"><h2>Gest?o de pedidos</h2>{ordersSeed.map((order) => <div className="order" key={order.id}><strong>{order.id} ? {order.customer}</strong><span>{order.channel} ? {order.time}</span><select defaultValue={order.status}><option>Novo</option><option>Aceito</option><option>Em preparo</option><option>Saiu entrega</option><option>Finalizado</option><option>Cancelado</option></select><b>{money(order.total)}</b></div>)}</div><div className="panel"><h2>Mais vendidos</h2><ResponsiveContainer width="100%" height={220}><BarChart data={[{ name: 'Almo?o', qtd: products.filter((p) => p.category === 'almoco').length }, { name: 'Jantar', qtd: products.filter((p) => p.category === 'jantar').length }, { name: 'Lanches', qtd: products.filter((p) => p.category === 'lanches').length }]}><XAxis dataKey="name" /><Tooltip /><Bar dataKey="qtd" fill="#111827" /></BarChart></ResponsiveContainer></div></section></div>;
}

function Kpi({ icon: Icon, title, value }) {
  return <div className="kpi"><Icon /><span>{title}</span><strong>{value}</strong></div>;
}

createRoot(document.getElementById('root')).render(<App />);
