import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Barcode, 
  User, 
  Plus, 
  Minus, 
  Trash2, 
  Percent, 
  DollarSign, 
  CreditCard, 
  QrCode, 
  Receipt,
  UserPlus
} from 'lucide-react';
import api from '../services/api';
import { toast } from '../components/Toast';
import { useSettings } from '../context/SettingsContext';
import PrintReceipt from '../components/PrintReceipt';

const POSBilling = () => {
  const { settings } = useSettings();
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeQuery, setBarcodeQuery] = useState('');
  
  // Cart state
  const [cart, setCart] = useState([]);
  const [discountPercent, setDiscountPercent] = useState(0);
  
  // Customer state
  const [customerPhone, setCustomerPhone] = useState('');
  const [activeCustomer, setActiveCustomer] = useState(null);
  
  // Quick registration states
  const [showRegModal, setShowRegModal] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');

  // Checkout states
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [amountPaid, setAmountPaid] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [activeReceiptSale, setActiveReceiptSale] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // References
  const barcodeInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const phoneInputRef = useRef(null);

  // Fetch products
  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      if (res.data.success) {
        setProducts(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load products list:', err);
    }
  };

  useEffect(() => {
    fetchProducts();
    // Focus barcode input on mount
    if (barcodeInputRef.current) barcodeInputRef.current.focus();

    // Keybindings listener
    const handleKeydown = (e) => {
      if (e.key === 'F9') {
        e.preventDefault();
        barcodeInputRef.current?.focus();
      }
      if (e.key === 'F8') {
        e.preventDefault();
        if (cart.length > 0) handleCheckoutTrigger();
      }
      if (e.key === 'F4') {
        e.preventDefault();
        phoneInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [cart]);

  // Barcode Scanning search
  const handleBarcodeSearch = (e) => {
    e.preventDefault();
    if (!barcodeQuery.trim()) return;

    const prod = products.find(p => p.barcode === barcodeQuery.trim());
    if (prod) {
      if (prod.quantity <= 0) {
        toast.warning(`Product "${prod.name}" is out of stock!`);
      } else {
        addToCart(prod);
        toast.success(`Scanned: ${prod.name}`);
      }
    } else {
      toast.error(`Barcode "${barcodeQuery}" not registered!`);
    }
    setBarcodeQuery('');
  };

  // Add to cart
  const addToCart = (product) => {
    const existing = cart.find(item => item.product_id === product.id);
    if (existing) {
      if (existing.quantity >= product.quantity) {
        toast.warning(`Cannot add more. Stock limit of ${product.quantity} reached!`);
        return;
      }
      setCart(cart.map(item => 
        item.product_id === product.id 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
      ));
    } else {
      setCart([...cart, {
        product_id: product.id,
        name: product.name,
        barcode: product.barcode,
        price: parseFloat(product.price),
        size: product.size,
        color: product.color,
        quantity: 1,
        maxStock: product.quantity
      }]);
    }
  };

  // Update item quantities
  const updateQty = (productId, change) => {
    setCart(cart.map(item => {
      if (item.product_id === productId) {
        const newQty = item.quantity + change;
        if (newQty > item.maxStock) {
          toast.warning(`Stock limit is ${item.maxStock}`);
          return item;
        }
        if (newQty <= 0) return null;
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(Boolean));
  };

  // Remove item from cart
  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.product_id !== productId));
    toast.info('Item removed from billing cart.');
  };

  // Customer search by phone
  const handleCustomerLookup = async (e) => {
    e.preventDefault();
    if (!customerPhone.trim()) return;

    try {
      const res = await api.get(`/customers/phone/${customerPhone.trim()}`);
      if (res.data.success) {
        setActiveCustomer(res.data.data);
        toast.success(`Linked customer: ${res.data.data.name}`);
      }
    } catch (err) {
      toast.warning('Phone number not found. Register customer?');
      setNewCustPhone(customerPhone);
      setShowRegModal(true);
    }
  };

  // Register Customer Quick Action
  const handleQuickRegister = async (e) => {
    e.preventDefault();
    if (!newCustName || !newCustPhone) return;

    try {
      const res = await api.post('/customers', {
        name: newCustName,
        phone: newCustPhone,
        email: newCustEmail
      });
      if (res.data.success) {
        setActiveCustomer(res.data.data);
        setCustomerPhone(newCustPhone);
        setShowRegModal(false);
        toast.success('Customer registered and linked successfully!');
        // reset form
        setNewCustName('');
        setNewCustPhone('');
        setNewCustEmail('');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Quick registration failed.');
    }
  };

  // Calculations
  const taxRate = parseFloat(settings.tax_percentage) || 8.00;
  const currency = settings.currency || 'Rs.';

  const subTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = subTotal * (discountPercent / 100);
  const taxAmount = (subTotal - discountAmount) * (taxRate / 100);
  const netAmount = subTotal - discountAmount + taxAmount;

  // Checkout trigger
  const handleCheckoutTrigger = () => {
    setAmountPaid((Math.ceil(netAmount / 100) * 100).toString()); // suggest rounded cash
    setShowCheckout(true);
  };

  // Complete Payment checkout
  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    const cashPaidVal = parseFloat(amountPaid);

    if (isNaN(cashPaidVal) || cashPaidVal < netAmount) {
      toast.error(`Paid amount must be at least ${currency} ${netAmount.toFixed(2)}`);
      return;
    }

    setCheckoutLoading(true);
    try {
      const checkoutPayload = {
        customer_id: activeCustomer?.id || null,
        items: cart.map(({ product_id, price, quantity }) => ({ product_id, price, quantity })),
        total_amount: subTotal,
        discount_amount: discountAmount,
        tax_amount: taxAmount,
        net_amount: netAmount,
        payment_method: paymentMethod,
        amount_paid: cashPaidVal,
        transaction_id: transactionId
      };

      const res = await api.post('/sales/checkout', checkoutPayload);

      if (res.data.success) {
        toast.success('Billing transaction completed!');
        
        // Prepare Receipt
        const saleReceipt = {
          invoice_no: res.data.invoice_no,
          customer_name: activeCustomer?.name || null,
          customer_phone: activeCustomer?.phone || null,
          cashier_name: JSON.parse(localStorage.getItem('user'))?.name || 'Cashier',
          items: cart,
          total_amount: subTotal,
          discount_amount: discountAmount,
          tax_amount: taxAmount,
          net_amount: netAmount,
          payment_method: paymentMethod,
          created_at: new Date(),
          payments: [{
            amount_paid: cashPaidVal,
            change_amount: cashPaidVal - netAmount
          }]
        };
        
        // Open Print
        setActiveReceiptSale(saleReceipt);

        // Reset POS Screen
        setCart([]);
        setDiscountPercent(0);
        setCustomerPhone('');
        setActiveCustomer(null);
        setShowCheckout(false);
        setTransactionId('');
        
        // Refresh catalog quantities in bg
        fetchProducts();
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Checkout connection error.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  // Filter products by query
  const filteredProducts = products.filter(p => {
    const q = searchQuery.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.barcode.includes(q);
  });

  return (
    <div class="h-[calc(100vh-6rem)] grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
      {/* LEFT: Billing Cart Desk (7 Columns) */}
      <div class="lg:col-span-7 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 flex flex-col h-full overflow-hidden shadow-premium">
        {/* Scanners & Customer lookup bar */}
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60 flex-shrink-0">
          {/* Simulated Barcode scanning */}
          <form onSubmit={handleBarcodeSearch} class="relative">
            <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Barcode className="w-4 h-4 text-brand-500" />
            </span>
            <input
              ref={barcodeInputRef}
              type="text"
              value={barcodeQuery}
              onChange={(e) => setBarcodeQuery(e.target.value)}
              placeholder="Barcode scanner scan (F9)"
              class="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none text-xs dark:text-white"
            />
          </form>

          {/* Customer registry link */}
          <form onSubmit={handleCustomerLookup} class="flex items-center space-x-2">
            <div class="relative flex-1">
              <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <User className="w-4 h-4 text-blue-500" />
              </span>
              <input
                ref={phoneInputRef}
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Lookup phone (F4)"
                class="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none text-xs dark:text-white"
              />
            </div>
            {activeCustomer ? (
              <button
                type="button"
                onClick={() => {
                  setActiveCustomer(null);
                  setCustomerPhone('');
                }}
                class="px-3 py-2.5 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl text-[10px] font-bold transition-all active:scale-[0.98]"
              >
                Clear
              </button>
            ) : (
              <div class="flex items-center space-x-1.5">
                <button
                  type="submit"
                  class="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-[10px] font-bold transition-all active:scale-[0.98]"
                  title="Link Existing Customer"
                >
                  Link
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewCustPhone(customerPhone);
                    setShowRegModal(true);
                  }}
                  class="p-2.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 dark:hover:bg-brand-900/30 text-brand-600 dark:text-brand-400 rounded-xl border border-brand-100 dark:border-brand-900/30 transition-all active:scale-[0.98] flex items-center justify-center"
                  title="Quick Register Customer"
                >
                  <UserPlus className="w-4.5 h-4.5" />
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Display Active Linked Customer Details */}
        {activeCustomer && (
          <div class="bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded-xl p-3 my-3 flex items-center justify-between text-xs flex-shrink-0">
            <div>
              <span class="text-blue-700 dark:text-blue-400 font-bold">Member Linked:</span>
              <span class="font-semibold text-slate-800 dark:text-white ml-2">{activeCustomer.name}</span>
            </div>
            <div>
              <span class="text-slate-400 mr-1.5">Loyalty Points:</span>
              <span class="bg-blue-600 text-white font-bold px-2 py-0.5 rounded-full text-[10px]">
                {activeCustomer.loyalty_points} pts
              </span>
            </div>
          </div>
        )}

        {/* Cart Listing */}
        <div class="flex-1 overflow-y-auto my-3 min-h-0 pr-1">
          {cart.length > 0 ? (
            <div class="space-y-3">
              {cart.map((item) => (
                <div 
                  key={item.product_id}
                  class="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl transition-all hover:bg-slate-100/50 dark:hover:bg-slate-900"
                >
                  {/* Item identity info */}
                  <div class="flex flex-col min-w-0 pr-2">
                    <span class="font-bold text-xs text-slate-800 dark:text-white truncate">{item.name}</span>
                    <span class="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">
                      {item.barcode}
                    </span>
                    {(item.size || item.color) && (
                      <div class="flex items-center space-x-2 mt-1 text-[10px] font-medium text-slate-500">
                        {item.size && <span class="bg-slate-200/60 dark:bg-slate-800 px-1.5 py-0.5 rounded">Size: {item.size}</span>}
                        {item.color && <span class="bg-slate-200/60 dark:bg-slate-800 px-1.5 py-0.5 rounded">Color: {item.color}</span>}
                      </div>
                    )}
                  </div>

                  {/* Quantity counters & pricing */}
                  <div class="flex items-center space-x-6 flex-shrink-0">
                    {/* Qty selectors */}
                    <div class="flex items-center border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950 p-1">
                      <button 
                        type="button"
                        onClick={() => updateQty(item.product_id, -1)}
                        class="p-1 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg text-slate-500"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span class="w-8 text-center text-xs font-bold text-slate-800 dark:text-white">
                        {item.quantity}
                      </span>
                      <button 
                        type="button"
                        onClick={() => updateQty(item.product_id, 1)}
                        class="p-1 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg text-slate-500"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Cost */}
                    <div class="text-right w-24">
                      <div class="text-xs font-bold text-slate-800 dark:text-white">
                        {currency} {(item.price * item.quantity).toFixed(2)}
                      </div>
                      <span class="text-[9px] text-slate-400 dark:text-slate-500 font-semibold block mt-0.5">
                        {item.quantity} x {item.price.toFixed(2)}
                      </span>
                    </div>

                    {/* Delete button */}
                    <button 
                      onClick={() => removeFromCart(item.product_id)}
                      class="text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 p-2 rounded-xl border border-transparent hover:border-rose-100 dark:hover:border-rose-900/30 transition-all duration-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div class="h-full flex flex-col items-center justify-center text-slate-400 py-12">
              <Barcode className="w-16 h-16 text-slate-300 dark:text-slate-800 stroke-[1.5]" />
              <p class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mt-4">
                Billing cart is empty
              </p>
              <p class="text-[10px] text-slate-400 mt-1 max-w-[200px] text-center">
                Scan apparel item tags with standard reader or pick from catalog.
              </p>
            </div>
          )}
        </div>

        {/* BOTTOM: Pricing Sums and Checkout button (Fixed-to-bottom panel) */}
        <div class="border-t border-slate-100 dark:border-slate-800/60 pt-4 flex-shrink-0">
          {/* Quick discounts input */}
          <div class="flex items-center justify-between pb-3 text-xs mb-3 border-b border-slate-100 dark:border-slate-800/40">
            <span class="font-bold text-slate-500 flex items-center space-x-1">
              <Percent className="w-3.5 h-3.5" />
              <span>Apply Cart Discount (%)</span>
            </span>
            <div class="flex items-center space-x-2">
              {[0, 5, 10, 15].map((p) => (
                <button
                  key={p}
                  onClick={() => setDiscountPercent(p)}
                  class={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-all
                    ${discountPercent === p 
                      ? 'bg-brand-500 text-white border-brand-500 shadow-md' 
                      : 'border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300 hover:bg-slate-50'
                    }
                  `}
                >
                  {p}%
                </button>
              ))}
              <input
                type="number"
                min="0"
                max="100"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                class="w-12 text-center py-0.5 border border-slate-200 dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-900 font-bold dark:text-white"
              />
            </div>
          </div>

          {/* Aggregated Totals Grid */}
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl mb-4 text-xs font-semibold">
            <div>
              <span class="text-[10px] text-slate-400 dark:text-slate-500 uppercase block">Subtotal</span>
              <span class="text-slate-800 dark:text-slate-200 mt-1 block">{currency} {subTotal.toFixed(2)}</span>
            </div>
            <div>
              <span class="text-[10px] text-slate-400 dark:text-slate-500 uppercase block">Discount</span>
              <span class="text-rose-600 dark:text-rose-400 mt-1 block">- {currency} {discountAmount.toFixed(2)}</span>
            </div>
            <div>
              <span class="text-[10px] text-slate-400 dark:text-slate-500 uppercase block">Tax ({taxRate}%)</span>
              <span class="text-slate-800 dark:text-slate-200 mt-1 block">{currency} {taxAmount.toFixed(2)}</span>
            </div>
            <div class="border-l border-slate-200 dark:border-slate-800 pl-3">
              <span class="text-[10px] text-brand-500 uppercase block font-bold">Net Payable</span>
              <span class="text-base font-black text-slate-800 dark:text-white mt-1 block">
                {currency} {netAmount.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Checkout Triggers */}
          <button
            onClick={handleCheckoutTrigger}
            disabled={cart.length === 0}
            class="w-full py-4 px-4 bg-brand-500 hover:bg-brand-600 disabled:bg-slate-200 disabled:dark:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-sm font-bold rounded-2xl shadow-xl shadow-brand-500/10 active:scale-[0.99] transition-all flex items-center justify-center space-x-2"
          >
            <CreditCard className="w-5 h-5" />
            <span>Process Payment & Print Invoice (F8)</span>
          </button>
        </div>
      </div>

      {/* RIGHT: Quick Catalog Picker (5 Columns) */}
      <div class="lg:col-span-5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 flex flex-col h-full overflow-hidden shadow-premium">
        {/* Search Header */}
        <div class="relative pb-4 border-b border-slate-100 dark:border-slate-800/60 flex-shrink-0">
          <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search catalog items..."
            class="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none text-xs dark:text-white"
          />
        </div>

        {/* Categories / Products List */}
        <div class="flex-1 overflow-y-auto mt-4 min-h-0 pr-1">
          {filteredProducts.length > 0 ? (
            <div class="grid grid-cols-2 gap-4">
              {filteredProducts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  disabled={p.quantity <= 0}
                  class={`p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-2xl text-left hover:bg-brand-50 hover:border-brand-500/30 dark:hover:bg-slate-900 transition-all text-xs relative group flex flex-col h-[130px] justify-between
                    ${p.quantity <= 0 ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  {/* Stock counter */}
                  <span class={`absolute top-2 right-2 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase
                    ${p.quantity <= 5 
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 animate-pulse' 
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }
                  `}>
                    Stock: {p.quantity}
                  </span>

                  {/* Body info */}
                  <div class="min-w-0 pr-6 mt-1 flex-1 flex flex-col justify-start">
                    <span class="font-extrabold text-slate-800 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-brand-500 truncate leading-snug">
                      {p.name}
                    </span>
                    <span class="text-[9px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">
                      {p.barcode}
                    </span>
                    {(p.size || p.color) && (
                      <span class="text-[9px] text-slate-400 dark:text-slate-500 mt-1 block">
                        {p.size ? `S:${p.size}` : ''} {p.color ? `C:${p.color}` : ''}
                      </span>
                    )}
                  </div>

                  {/* Price */}
                  <div class="font-extrabold text-slate-800 dark:text-white text-sm mt-3 pt-2 border-t border-slate-200/30 dark:border-slate-800 flex-shrink-0 flex items-center justify-between">
                    <span>{currency} {parseFloat(p.price).toFixed(2)}</span>
                    <span class="w-6 h-6 rounded-lg bg-brand-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Plus className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p class="text-center text-slate-400 text-xs py-12 font-medium">
              No products found matching "{searchQuery}".
            </p>
          )}
        </div>
      </div>

      {/* MODAL: Customer Quick Registration Form */}
      {showRegModal && (
        <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[32px] p-6 max-w-sm w-full shadow-2xl relative animate-scale-up">
            <h3 class="text-base font-bold text-slate-800 dark:text-white flex items-center space-x-2">
              <UserPlus className="w-5 h-5 text-brand-500" />
              <span>Quick Register Customer</span>
            </h3>
            
            <form onSubmit={handleQuickRegister} class="space-y-4 mt-4 text-xs font-semibold text-slate-500">
              <div>
                <label class="block mb-1.5">Customer Name *</label>
                <input
                  type="text"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  placeholder="Kamal Silva"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                  required
                />
              </div>
              
              <div>
                <label class="block mb-1.5">Phone Number *</label>
                <input
                  type="text"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  placeholder="07XXXXXXXX"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                  required
                />
              </div>

              <div>
                <label class="block mb-1.5">Email Address (Optional)</label>
                <input
                  type="email"
                  value={newCustEmail}
                  onChange={(e) => setNewCustEmail(e.target.value)}
                  placeholder="kamal@gmail.com"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                />
              </div>

              <div class="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowRegModal(false)}
                  class="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="flex-1 py-3 bg-brand-500 text-white rounded-xl font-bold shadow-md shadow-brand-500/10"
                >
                  Save & Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DRAWER: Checkout Checkout payment options */}
      {showCheckout && (
        <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[32px] p-6 max-w-md w-full shadow-2xl relative animate-scale-up">
            <h3 class="text-base font-black text-slate-800 dark:text-white flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <Receipt className="w-5 h-5 text-brand-500" />
              <span>Checkout Order Payment</span>
            </h3>

            <div class="my-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl flex justify-between items-center text-xs font-bold">
              <span class="text-slate-500">Net Order Total:</span>
              <span class="text-xl font-black text-slate-800 dark:text-white">
                {currency} {netAmount.toFixed(2)}
              </span>
            </div>

            <form onSubmit={handleCheckoutSubmit} class="space-y-4 text-xs font-semibold text-slate-500">
              {/* Payment Methods selector */}
              <div>
                <label class="block mb-2 font-bold uppercase tracking-wider text-[10px] text-slate-400">Payment Option</label>
                <div class="grid grid-cols-3 gap-3">
                  {[
                    { id: 'cash', label: 'Cash', icon: DollarSign },
                    { id: 'card', label: 'Card', icon: CreditCard },
                    { id: 'qr', label: 'QR Pay', icon: QrCode }
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => setPaymentMethod(m.id)}
                        class={`p-3 rounded-xl border flex flex-col items-center justify-center space-y-1.5 font-bold transition-all
                          ${paymentMethod === m.id 
                            ? 'bg-brand-500 border-brand-500 text-white shadow-md shadow-brand-500/10' 
                            : 'border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300 hover:bg-slate-50'
                          }
                        `}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cash amount inputs */}
              {paymentMethod === 'cash' ? (
                <div class="space-y-3">
                  <div>
                    <label class="block mb-1.5 font-bold">Cash Received *</label>
                    <div class="relative">
                      <span class="absolute inset-y-0 left-0 pl-3 flex items-center font-bold text-slate-400">{currency}</span>
                      <input
                        type="text"
                        value={amountPaid}
                        onChange={(e) => setAmountPaid(e.target.value)}
                        placeholder="0.00"
                        class="w-full pl-9 pr-3 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white font-extrabold text-sm"
                        required
                        autoFocus
                      />
                    </div>
                  </div>
                  {/* Change calculated */}
                  {parseFloat(amountPaid) >= netAmount && (
                    <div class="flex justify-between items-center p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl text-emerald-800 dark:text-emerald-400">
                      <span>Change to Render:</span>
                      <span class="font-black text-sm">
                        {currency} {(parseFloat(amountPaid) - netAmount).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <label class="block mb-1.5 font-bold">Transaction Reference ID *</label>
                  <input
                    type="text"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="Enter Card/QR gateway reference ID"
                    class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white font-mono"
                    required
                  />
                </div>
              )}

              {/* Action buttons */}
              <div class="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCheckout(false)}
                  class="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold transition-colors"
                >
                  Modify Cart
                </button>
                <button
                  type="submit"
                  disabled={checkoutLoading || (paymentMethod === 'cash' && parseFloat(amountPaid) < netAmount)}
                  class="flex-1 py-3.5 bg-brand-500 hover:bg-brand-600 disabled:bg-slate-200 text-white rounded-xl font-bold shadow-lg shadow-brand-500/10 transition-all flex items-center justify-center space-x-2"
                >
                  {checkoutLoading ? (
                    <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>Complete Sale</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INJECTED AUTO PRINT AREA */}
      {activeReceiptSale && (
        <div class="print-only">
          <PrintReceipt 
            sale={activeReceiptSale} 
            onClose={() => setActiveReceiptSale(null)} 
          />
        </div>
      )}
    </div>
  );
};

export default POSBilling;
