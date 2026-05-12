import React from 'react';
import { createRoot } from 'react-dom/client';
import { Copy, Edit3, Eye, EyeOff, Lock, Plus, Save, Search, Trash2 } from 'lucide-react';
import { api } from './api';
import { categories as fallbackCategories, getStoredProducts, saveStoredProducts } from './catalogData';
import './styles.css';
import './admin.css';

const money = (value) => Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const emptyProduct = {
  category: 'almoco',
  name: '',
  description: '',
  image: '',
  price: '',
  oldPrice: '',
  promo: false,
  best: false,
  active: true,
  sizesText: '',
  extrasText: '',
};

function AdminPage() {
  const [logged, setLogged] = React.useState(() => localStorage.getItem('system-garcom-admin') === 'true');
  const [login, setLogin] = React.useState({ user: '', password: '', error: '' });
  const [categories, setCategories] = React.useState(fallbackCategories);
  const [products, setProducts] = React.useState(getStoredProducts);
  const [apiStatus, setApiStatus] = React.useState('Conectando ao backend...');
  const [form, setForm] = React.useState(emptyProduct);
  const [editingId, setEditingId] = React.useState(null);
  const [filter, setFilter] = React.useState('todos');
  const [query, setQuery] = React.useState('');

  const loadData = React.useCallback(async () => {
    try {
      const [remoteCategories, remoteProducts] = await Promise.all([api.listCategories(), api.listProducts()]);
      setCategories(remoteCategories.length ? remoteCategories : fallbackCategories);
      setProducts(remoteProducts);
      saveStoredProducts(remoteProducts);
      setApiStatus('Backend conectado em http://localhost:8088');
    } catch (error) {
      setApiStatus('Backend offline: usando dados locais temporariamente.');
    }
  }, []);

  React.useEffect(() => {
    if (logged) {
      loadData();
    }
  }, [logged, loadData]);

  React.useEffect(() => saveStoredProducts(products), [products]);

  const filteredProducts = products.filter((product) => {
    const matchesCategory = filter === 'todos' || product.category === filter;
    const matchesQuery = `${product.name} ${product.description}`.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  const loginSubmit = async (event) => {
    event.preventDefault();
    try {
      const result = await api.login(login.user, login.password);
      if (!result.authenticated) {
        setLogin({ ...login, error: 'Usuário ou senha inválidos.' });
        return;
      }
      localStorage.setItem('system-garcom-admin', 'true');
      setLogged(true);
      setLogin({ user: '', password: '', error: '' });
      return;
    } catch (error) {
      if (login.user === 'admin' && login.password === 'admin123') {
        localStorage.setItem('system-garcom-admin', 'true');
        setLogged(true);
        setLogin({ user: '', password: '', error: '' });
        return;
      }
    }
    setLogin({ ...login, error: 'Usuário ou senha inválidos.' });
  };

  const logout = () => {
    localStorage.removeItem('system-garcom-admin');
    setLogged(false);
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;

    const product = {
      id: editingId || Date.now(),
      category: form.category,
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image.trim() || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
      price: Number(form.price) || 0,
      oldPrice: Number(form.oldPrice) || undefined,
      promo: Boolean(form.promo),
      best: Boolean(form.best),
      active: form.active !== false,
      sizes: form.sizesText.split(',').map((item) => item.trim()).filter(Boolean),
      extras: form.extrasText.split(',').map((item) => item.trim()).filter(Boolean),
    };

    try {
      const saved = editingId ? await api.updateProduct(editingId, product) : await api.createProduct(product);
      setProducts((current) => editingId ? current.map((item) => item.id === editingId ? saved : item) : [saved, ...current]);
      setApiStatus('Produto salvo no backend.');
    } catch (error) {
      setProducts((current) => editingId ? current.map((item) => item.id === editingId ? product : item) : [product, ...current]);
      setApiStatus('Backend offline: produto salvo apenas no navegador.');
    }
    setEditingId(null);
    setForm(emptyProduct);
  };

  const editProduct = (product) => {
    setEditingId(product.id);
    setForm({
      ...product,
      oldPrice: product.oldPrice || '',
      active: product.active !== false,
      sizesText: product.sizes?.join(', ') || '',
      extrasText: product.extras?.join(', ') || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const duplicateProduct = async (product) => {
    try {
      const copy = await api.duplicateProduct(product.id);
      setProducts((current) => [copy, ...current]);
    } catch (error) {
      setProducts((current) => [{ ...product, id: Date.now(), name: `${product.name} cópia` }, ...current]);
    }
  };

  const toggleProduct = async (id) => {
    try {
      const updated = await api.toggleProduct(id);
      setProducts((current) => current.map((product) => product.id === id ? updated : product));
    } catch (error) {
      setProducts((current) => current.map((product) => product.id === id ? { ...product, active: product.active === false } : product));
    }
  };

  const deleteProduct = async (id) => {
    try {
      await api.deleteProduct(id);
    } catch (error) {
      setApiStatus('Backend offline: removido apenas no navegador.');
    }
    setProducts((current) => current.filter((product) => product.id !== id));
  };

  if (!logged) {
    return <main className="adminStandalone loginScreen"><form className="loginCard" onSubmit={loginSubmit}><div className="loginIcon"><Lock /></div><h1>Admin System Garcom</h1><p>Acesse para cadastrar todos os produtos do cardápio.</p><label>Usuário<input value={login.user} onChange={(event) => setLogin({ ...login, user: event.target.value })} placeholder="admin" autoFocus /></label><label>Senha<input type="password" value={login.password} onChange={(event) => setLogin({ ...login, password: event.target.value })} placeholder="admin123" /></label>{login.error && <strong className="errorText">{login.error}</strong>}<button className="primary">Entrar</button></form></main>;
  }

  return <main className="adminStandalone"><header className="adminHeader"><div><span>ADMIN.HTML</span><h1>Cadastro de produtos do cardápio</h1><p>Cadastre almoço, jantar, lanches, combos, bebidas e sobremesas em uma tela separada.</p></div><div className="adminHeaderActions"><a href="/">Ver cardápio</a><button onClick={logout}>Sair</button></div></header><div className="apiStatus">{apiStatus}</div><section className="adminStats"><div><strong>{products.length}</strong><span>Produtos cadastrados</span></div><div><strong>{products.filter((p) => p.active !== false).length}</strong><span>Produtos ativos</span></div><div><strong>{products.filter((p) => p.promo).length}</strong><span>Promoções</span></div><div><strong>{categories.length}</strong><span>Categorias</span></div></section><section className="adminWorkArea"><form className="productRegister" onSubmit={saveProduct}><h2>{editingId ? 'Editar produto' : 'Cadastrar novo produto'}</h2><label>Categoria<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.map((category) => <option key={category.id} value={category.id}>{category.icon} {category.name}</option>)}</select></label><label>Nome do produto<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Ex: Prato executivo, X-Bacon, Coca-Cola, Pudim" /></label><label>Descrição<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Descreva ingredientes, acompanhamentos e detalhes." /></label><div className="twoCols"><label>Preço<input type="number" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="0,00" /></label><label>Preço antigo<input type="number" step="0.01" value={form.oldPrice} onChange={(event) => setForm({ ...form, oldPrice: event.target.value })} placeholder="Opcional" /></label></div><label>Imagem do produto<input value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} placeholder="Cole a URL da imagem" /></label><label>Tamanhos/variações<input value={form.sizesText} onChange={(event) => setForm({ ...form, sizesText: event.target.value })} placeholder="Pequeno, Médio, Grande" /></label><label>Adicionais<input value={form.extrasText} onChange={(event) => setForm({ ...form, extrasText: event.target.value })} placeholder="Bacon, Queijo extra, Molho, Ovo" /></label><div className="adminChecks"><label><input type="checkbox" checked={form.promo} onChange={(event) => setForm({ ...form, promo: event.target.checked })} /> Promoção</label><label><input type="checkbox" checked={form.best} onChange={(event) => setForm({ ...form, best: event.target.checked })} /> Mais vendido</label><label><input type="checkbox" checked={form.active !== false} onChange={(event) => setForm({ ...form, active: event.target.checked })} /> Produto ativo</label></div><button className="primary"><Save /> {editingId ? 'Salvar alterações' : 'Cadastrar produto'}</button>{editingId && <button className="cancelButton" type="button" onClick={() => { setEditingId(null); setForm(emptyProduct); }}>Cancelar edição</button>}</form><section className="productsManager"><div className="managerTop"><h2>Todos os produtos</h2><div className="managerSearch"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar produto..." /></div></div><div className="categoryFilters"><button className={filter === 'todos' ? 'selected' : ''} onClick={() => setFilter('todos')}>Todos</button>{categories.map((category) => <button key={category.id} className={filter === category.id ? 'selected' : ''} onClick={() => setFilter(category.id)}>{category.icon} {category.name}</button>)}</div><div className="adminProductList">{filteredProducts.map((product) => <article className={product.active === false ? 'adminProductCard inactive' : 'adminProductCard'} key={product.id}><img src={product.image} alt={product.name} /><div><strong>{product.name}</strong><small>{categories.find((category) => category.id === product.category)?.name} • {money(product.price)} • {product.active === false ? 'Inativo' : 'Ativo'}</small><p>{product.description}</p></div><div className="productActions"><button onClick={() => editProduct(product)}><Edit3 size={16} /> Editar</button><button onClick={() => duplicateProduct(product)}><Copy size={16} /> Duplicar</button><button onClick={() => toggleProduct(product.id)}>{product.active === false ? <Eye size={16} /> : <EyeOff size={16} />} {product.active === false ? 'Ativar' : 'Desativar'}</button><button className="danger" onClick={() => deleteProduct(product.id)}><Trash2 size={16} /> Excluir</button></div></article>)}</div></section></section></main>;
}

createRoot(document.getElementById('admin-root')).render(<AdminPage />);
