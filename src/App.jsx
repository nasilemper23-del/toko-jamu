import { useState,useMemo, useEffect } from 'react';  
import { motion,AnimatePresence } from 'framer-motion';

const formatIDR = (n) => new Intl.NumberFormat("id-ID", {style: "currency", currency: "IDR"}).format(n);

const CATEGORIES = ["semua", "jamu", "madu","herbal"];
const PRODUCTS = [
  { id: "p1", name: "jamu beras kencur",price: 15000, category: "jamu", img: 'public/images/jamu-beras-kencur.png'},
  { id: "p2", name: "jamu kunyit asam",price: 15000, category: "jamu", img: 'public/images/jamu-kunyit-asam.png'},
  { id: "p3", name: "jamu temulawak",price: 15000, category: "jamu", img: 'public/images/jamu-temulawak.png'},
  { id: "p4", name: "madu sialang",price: 110000, category: "madu", img: 'public/images/madu-sialang.png'},
  { id: "p5", name: "madu randu",price: 115000, category: "madu", img: 'public/images/madu-randu.png'},
  { id: "p6", name: "madu klanceng",price: 130000, category: "madu", img: 'public/images/madu-klanceng.png'},
  { id: "p7", name: "habattussauda",price: 25000, category: "herbal", img: ''},
  { id: "p8", name: "himalaya salt",price: 75000, category: "herbal", img: ''},
  { id: "p9", name: "gold G",price: 130000, category: "herbal", img: ''},
];

const LS_CART = "simple-shop-cart";
const LS_ORDERS = "simple-shop-orders";
const readLS = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
 } 
  catch {
    return fallback;
  }
};

const writeLS = (key, value) => localStorage.setItem(key, JSON.stringify(value));

function Header({ onOpenCart, count }) {
  return (
    <div className="sticky top-0 z-40 backdrop-blur bg-white/70 border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-2xl bg-black text-white grid place-content-center text-sm font-bold">
            TH
          </div>
          <div>
            <h1 className="text-lg font-semibold">TokoHasna</h1>
            <p className="text-xs text-gray-500 -mt-1">
              toko e-commerce sederhana
            </p>
          </div>
        </div>

        <button
          onClick={onOpenCart}
          className="relative px-4 rounded-2xl shadow-sm border hover:shadow transition text-sm"
        >
          keranjang 🛒
          <span className="ml-2 inline-flex items-center justify-center min-w-6 h-6 px-1 text-xs rounded-full bg-black text-white">
            {count}
          </span>
        </button>
      </div>
    </div>
  );
}

function Filters({ q, setQ, category, setCategory, sort, setSort }) {
  return (
    <div className='max-w-6xl mx-auto px-4 mt-6'>
      <div className='flex flex-col md:flex-row md:items-center gap-3 md:gap-4'>
        
        {/* Input Search */}
        <input 
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder='cari produk...'
          className='flex-1 rounded-2xl border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black/10'
        />

        {/* Tombol kategori */}
        <div className='flex flex-wrap gap-2'>
          {CATEGORIES.map((c) => (
            <button 
              key={c}
              onClick={() => setCategory(c)}
              className={`px-4 py-2 rounded-2xl border text-sm ${category === c ? "bg-black text-white" : "hover:bg-gray-50"}`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Dropdown urutan */}
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className='rounded-2xl border px-3 py-2 text-sm'
        >
          <option value="new">Terbaru</option>
          <option value="cheap">Harga terendah</option>
          <option value="exp">Harga tertinggi</option>
          <option value="az">A → Z</option>
        </select>
      </div>
    </div>
  );
}

function ProductCard({ p, onAdd }) {
return (
<div className="rounded-2xl border bg-white overflow-hidden shadow-sm hover:shadow transition">
<div className="aspect-[4/3] bg-gray-100 overflow-hidden">
<img src={p.img} alt={p.name} className="w-full h-64 object-cover rounded-xl shadow-md"  />
</div>
<div className="rounded-2xl p-4 bg-white card-shadow">
<h3 className="text-lg font-semibold" title={p.name}>{p.name}</h3>
<p className="text-sm text-gray-500">{p.category}</p>
<div className="flex items-center justify-between mt-3">
<span className="font-semibold">{formatIDR(p.price)}</span>
<button onClick={() => onAdd(p.id)} className="btn-primary">+ Keranjang</button>
</div>
</div>
</div>
);
}

function CartDrawer({ open, onClose, cart, setCart }) {
  const itemWithData = cart.map((ci) => ({
    ...ci,
    product: PRODUCTS.find((p) => p.id === ci.id),
  }));
  const subTotal = itemWithData.reduce(
    (s, it) => s + (it.product?.price ?? 0) * it.qty,
    0
  );

  const inc = (id) =>
    setCart((old) =>
      old.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i))
    );

  const dec = (id) =>
    setCart((old) =>
      old.map((i) =>
        i.id === id ? { ...i, qty: Math.max(1, i.qty - 1) } : i
      )
    );

  const remove = (id) => setCart((old) => old.filter((i) => i.id !== id));

  useEffect(() => {
    writeLS(LS_CART, cart);
  }, [cart]);

  const [showCheckOut, setShowCheckOut] = useState(false);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex-col"
            initial={{ x: 500 }}
            animate={{ x: 0 }}
            exit={{ x: 500 }}
            transition={{ type: "spring", stiffness: 260, damping: 25 }}
          >
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="text-lg font-semibold">Keranjang</h2>
              <button
                onClick={onClose}
                className="rounded-xl border px-3 py-1 text-sm"
              >
                Tutup
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4 space-y-3">
              {itemWithData.length === 0 ? (
                <p className="text-sm text-gray-500">Keranjang masih kosong.</p>
              ) : (
                itemWithData.map((it) => (
                  <div key={it.id} className="flex gap-3">
                    <img
                      src={it.product?.img}
                      alt={it.product?.name}
                      className="w-20 h-20 rounded-xl object-cover border"
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium leading-tight">
                            {it.product?.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {it.product?.category}
                          </p>
                        </div>
                        <button
                          onClick={() => remove(it.id)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => dec(it.id)}
                            className="w-8 h-8 rounded-lg border"
                          >
                            -
                          </button>
                          <span className="w-8 text-center">{it.qty}</span>
                          <button
                            onClick={() => inc(it.id)}
                            className="w-8 h-8 rounded-lg border"
                          >
                            +
                          </button>
                        </div>
                        <div className="font-semibold">
                          {formatIDR((it.product?.price ?? 0) * it.qty)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span>Subtotal</span>
                <span className="font-semibold">{formatIDR(subTotal)}</span>
              </div>
              <button
                disabled={itemWithData.length === 0}
                onClick={() => setShowCheckOut(true)}
                className="w-full py-3 rounded-xl bg-black text-white disabled:opacity-50"
              >
                Lanjutkan Checkout
              </button>
            </div>

            <CheckOutModal
              open={showCheckOut}
              onClose={() => setShowCheckOut(false)}
              subTotal={subTotal}
              items={itemWithData}
              onSuccess={() => {
                setCart([]);
                writeLS(LS_CART, []);
                onClose();
              }}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function CheckOutModal({ open, onClose, subTotal, items, onSucsess }) {
  const [form, setForm] = useState({ name: "", address: "", phone: "" });
  const [done, setDone] = useState(null); // { orderId }

  const submit = (e) => {
    e.preventDefault();
    const orderId = `ORD-${Date.now().toString().slice(-8)}`;
    const orders = readLS(LS_ORDERS, []);
    const newOrder = { id: orderId, at: new Date().toISOString(), subTotal, items, customer: form };
    writeLS(LS_ORDERS, [newOrder, ...orders]);
    setDone({ orderId });
    setTimeout(() => { onSucsess(); onClose(); }, 1200);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
        <motion.div
          className='fixed inset-0 bg-black/30'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1}}
          exit={{ opacity: 0 }}
        />
        <motion.div
          className='fixed inset-0 grid place-items-center p-4'
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
        >
          <div className='w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden'>
            <div className='p-4 border-b flex items-center justify-between'>
              <h3 className='font-semibold'>Checkout</h3>
              <button onClick={onClose} className='rounded-lg border px-3 py-1 text-sm'>Tutup</button>
            </div>

            {done ? (
              <div className='p-6 text-center space-y-2'>
                <p className='text-2xl'>✅</p>
                <p className='font-semibold'>Pesanan berhasil</p>
                <p className='text-sm text-gray-600'>
                  Nomor pesanan: <span className='font-mono'>{done.orderId}</span>
                </p>
                <p className='text-sm'>Total: <span className='font-semibold'>{formatIDR(subTotal)}</span></p>
                <p className='text-xs text-gray-500'>(Simulasi - tidak ada pembayaran asli)</p>
              </div>
            ) : (
              <form onSubmit={submit} className='p-4 space-y-4'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <label className='text-sm text-gray-600'>Nama</label>
                    <input 
                      required 
                      value={form.name} 
                      onChange={(e)=>setForm({...form, name:e.target.value})} 
                      className='w-full mt-1 rounded-xl border px-3 py-2' 
                    />
                  </div>
                  <div>
                    <label className='text-sm text-gray-600'>No. HP</label>
                    <input 
                      required 
                      value={form.phone} 
                      onChange={(e)=>setForm({...form, phone:e.target.value})} 
                      className="w-full mt-1 rounded-xl border px-3 py-2" 
                    />
                  </div>
                  <div className='md:col-span-2'>
                    <label className='text-sm text-gray-600'>Alamat</label>
                    <textarea 
                      required 
                      value={form.address} 
                      onChange={(e)=>setForm({...form, address:e.target.value})} 
                      className="w-full mt-1 rounded-xl border px-3 py-2"
                    />
                  </div>
                </div>

                <div className='flex items-center justify-between'>
                  <div className='text-sm text-gray-600'>Total Bayar</div>
                  <div className='text-lg font-semibold'>{formatIDR(subTotal)}</div>
                </div>

                <button className='w-full py-3 rounded-xl bg-black text-white'>Buat Pesanan</button>
              </form>
            )}
          </div>
        </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default function App() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("semua");
  const [sort, setSort] = useState("new");
  const [cart, setCart] = useState(() => readLS(LS_CART, []));
  const [openCart, setOpenCart] = useState(false);

  useEffect(() => { writeLS(LS_CART, cart); }, [cart]);

  const filtered = useMemo(() => {
    let list = PRODUCTS.filter((p) => 
       (category === "semua" || p.category === category) &&
       (q.trim() === "" || p.name.toLowerCase().includes(q.toLowerCase()))
    );
    if (sort === "cheap") list.sort((a,b)=>a.price-b.price);
    if (sort === "exp") list.sort((a,b)=>b.price-a.price);
    if (sort === "az") list.sort((a,b)=> a.name.localeCompare(b.name));
    return list;
  }, [q, category, sort]);

  const addToCart = (id) => {
    setCart((old) => {
      const found = old.find((i) => i.id === id);
      if (found) return old.map((i)=> i.id===id? { ...i, qty: i.qty + 1} : i);
      return [...old, { id, qty: 1}];
    });
  };

  const count = cart.reduce((s,i) => s + i.qty, 0);

  return (
    <div className='min-h-screen bg-gradient-to-b from-white to-gray-50'>
      <Header onOpenCart={() => setOpenCart(true)} count={count}/>

        <div className='max-w-6xl mx-auto px-4'>
          <div className='mt-6 rounded-3xl p-6 bg-black text-white'>
            <h2 className='text-2xl md:text-3xl font-semibold'>obat tradisional & alami, harga bersahabat</h2>
            <p className='text-white/80 mt-1 text-sm'>pilih produk favorit dan langsung checkout</p>
          </div>
        </div>

        <Filters q={q} setQ={setQ} category={category} setCategory={setCategory} sort={sort} setSort={setSort}/>
    
        <div className='max-w-6xl mx-auto px-4 mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
          {filtered.map((p) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 10}} animate={{ opacity: 1, y: 0}}>
              <ProductCard p={p} onAdd={addToCart} />
            </motion.div>
          ))}
        </div>

        <div className='max-w-6xl mx-auto px-4 py-12 text-center text-sm text-gray-500'>
           dibuat sederhana untuk dipelajari & dimodifikasi. ✨
        </div>

        <CartDrawer open={openCart} onClose={() => setOpenCart(false)} cart={cart} setCart={setCart}/>
    </div>
  );
}
