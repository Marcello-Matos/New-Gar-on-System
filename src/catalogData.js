export const categories = [
  { id: 'almoco', name: 'Almoco', icon: '🍛', color: '#16a34a' },
  { id: 'jantar', name: 'Jantar', icon: '🍽️', color: '#7c3aed' },
  { id: 'lanches', name: 'Lanches', icon: '🍔', color: '#ff6b35' },
  { id: 'combos', name: 'Combos', icon: '🍟', color: '#f59e0b' },
  { id: 'bebidas', name: 'Bebidas', icon: '🥤', color: '#06b6d4' },
  { id: 'sobremesas', name: 'Sobremesas', icon: '🍰', color: '#ec4899' },
];

export const defaultProducts = [
  { id: 7, category: 'almoco', name: 'Prato Executivo', description: 'Arroz, feijão, bife acebolado, batata frita e salada fresca.', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80', price: 34.9, oldPrice: 39.9, promo: true, best: true, active: true, sizes: ['Individual', 'Grande'], extras: ['Ovo frito', 'Feijão extra', 'Batata extra', 'Salada extra'] },
  { id: 8, category: 'almoco', name: 'Parmegiana da Casa', description: 'Filé empanado com molho artesanal, queijo gratinado, arroz e fritas.', image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80', price: 42.9, promo: false, best: true, active: true, sizes: ['Individual', 'Para 2 pessoas'], extras: ['Queijo extra', 'Molho extra', 'Arroz extra'] },
  { id: 9, category: 'jantar', name: 'Risoto Premium', description: 'Risoto cremoso com parmesão, ervas finas e proteína à escolha.', image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=900&q=80', price: 49.9, promo: false, best: true, active: true, sizes: ['Frango', 'Carne', 'Camarão'], extras: ['Parmesão extra', 'Cogumelos', 'Azeite trufado'] },
  { id: 10, category: 'jantar', name: 'Massa Especial', description: 'Massa artesanal com molho da casa, finalizada com queijo e manjericão.', image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80', price: 44.9, oldPrice: 52.9, promo: true, best: false, active: true, sizes: ['Penne', 'Fettuccine', 'Espaguete'], extras: ['Frango', 'Bacon', 'Queijo extra', 'Molho extra'] },
  { id: 1, category: 'lanches', name: 'Smash Supremo', description: 'Blend artesanal, cheddar duplo, cebola caramelizada e molho especial.', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80', price: 32.9, oldPrice: 39.9, promo: true, best: true, active: true, sizes: ['Simples', 'Duplo', 'Triplo'], extras: ['Bacon', 'Cheddar', 'Ovo', 'Molho extra'] },
  { id: 2, category: 'combos', name: 'Combo Casal', description: '2 smash, batata grande, 2 bebidas e 2 sobremesas mini.', image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=900&q=80', price: 89.9, oldPrice: 109.9, promo: true, best: true, active: true, sizes: ['Normal', 'Grande'], extras: ['Batata extra', 'Molho cheddar', 'Onion rings'] },
  { id: 3, category: 'bebidas', name: 'Limonada da Casa', description: 'Limão siciliano, hortelã e gelo premium.', image: 'https://images.unsplash.com/photo-1523371054106-bbf80586c38c?auto=format&fit=crop&w=900&q=80', price: 12.9, promo: false, best: false, active: true, sizes: ['300ml', '500ml', '1L'], extras: ['Sem acucar', 'Gelo extra'] },
  { id: 4, category: 'sobremesas', name: 'Brownie Vulcao', description: 'Brownie quente com calda, sorvete e farofa crocante.', image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80', price: 24.9, promo: false, best: true, active: true, sizes: ['Individual', 'Compartilhar'], extras: ['Nutella', 'Morango', 'Sorvete extra'] },
  { id: 5, category: 'lanches', name: 'Chicken Crispy', description: 'Frango crocante, maionese verde, alface americana e queijo prato.', image: 'https://images.unsplash.com/photo-1615297928064-24977384d0da?auto=format&fit=crop&w=900&q=80', price: 29.9, promo: false, best: false, active: true, sizes: ['Normal', 'Grande'], extras: ['Bacon', 'Queijo extra', 'Picles'] },
  { id: 6, category: 'combos', name: 'Combo Família', description: '4 lanches, 2 batatas, refrigerante 2L e sobremesa grande.', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80', price: 149.9, oldPrice: 179.9, promo: true, best: false, active: true, sizes: ['4 pessoas', '6 pessoas'], extras: ['Mais 1 lanche', 'Batata extra', 'Bebida extra'] },
];

export const storageKey = 'system-garcom-products';

export function getStoredProducts() {
  return JSON.parse(localStorage.getItem(storageKey) || 'null') || defaultProducts;
}

export function saveStoredProducts(products) {
  localStorage.setItem(storageKey, JSON.stringify(products));
}
