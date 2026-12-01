import {
  ArrowRight,
  Check,
  ClipboardList,
  Clock,
  CreditCard,
  Eye,
  Gift,
  Leaf,
  Lock,
  LogOut,
  MessageCircle,
  Minus,
  PackageCheck,
  Palette,
  Play,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import catalogData from "./new-catalog.json";
import catalogImageSizes from "./catalog-image-sizes.json";

const whatsappNumber = "393711883722";
const cartStorageKey = "adornabile-cart";
const localOrdersStorageKey = "adornabile-orders";
const lastOrderStorageKey = "adornabile-last-order";
const categories = ["Tutti", "Bouquet", "Bomboniere 3D", "Bomboniere in vetro", "Saponette, tart e scatoline", "Segnaposto", "Candele", "Natale"] as const;
const imageSizes: Record<string, number[]> = catalogImageSizes;

function catalogImageDimensions(src: string) {
  const [width, height] = imageSizes[src.slice(src.lastIndexOf("/") + 1)] ?? [];
  return { width, height };
}

const catalogCoverFiles: Partial<Record<string, string>> = {
  essenza: "essenza-01.jpg",
  "essenza-pura": "essenza-pura-01.jpg",
  "essenza-petit": "essenza-petit-01.jpg",
  "saponetta-cubo": "saponetta-cubo-01.jpg",
  "saponetta-ovale": "saponetta-ovale-01.jpg",
  rosa: "rosa-01.jpg",
};

type Category = (typeof categories)[number];
type AppView = "shop" | "checkout" | "payment" | "success" | "admin";

type PaletteOption = {
  id: string;
  label: string;
  title: string;
  description: string;
  image: string;
  accent: string;
};

type ProductOption = {
  id: string;
  label: string;
  priceCents: number;
};

type Product = {
  id: string;
  title: string;
  category: Exclude<Category, "Tutti">;
  price: string;
  description: string;
  detail: string;
  benefits: string[];
  variants: string;
  note: string;
  images: string[];
  cover: string;
  video?: string;
  accent: string;
  options: ProductOption[];
};

type CartItem = {
  id: string;
  productId: string;
  optionId: string;
  quantity: number;
  palette: string;
  premiumPackaging: boolean;
  dedicationType: string;
  dedication: string;
};

type CartLine = CartItem & {
  product: Product;
  option: ProductOption;
  lineTotalCents: number;
};

type CheckoutForm = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  deliveryNotes: string;
  dedication: string;
  topperTheme: string;
  premiumPackaging: boolean;
  dedicationType: string;
  deliveryMethod: string;
  palette: string;
};

type OrderItem = {
  productId: string;
  productTitle: string;
  optionId: string;
  optionLabel: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  palette?: string;
  premiumPackaging?: boolean;
  dedicationType?: string;
  dedication?: string;
};

type OrderRecord = {
  id: string;
  createdAt: string;
  items: OrderItem[];
  customer: CheckoutForm;
  subtotalCents: number;
  totalCents: number;
  status: string;
  paymentProvider: string;
  paymentUrl?: string;
  shippingNote: string;
};

type CheckoutResponse = {
  order: OrderRecord;
  checkoutUrl: string;
  provider: string;
  configured: boolean;
};

const emptyCheckoutForm: CheckoutForm = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  province: "",
  postalCode: "",
  country: "Italia",
  deliveryNotes: "",
  dedication: "",
  topperTheme: "",
  premiumPackaging: false,
  dedicationType: "nessuna",
  deliveryMethod: "spedizione",
  palette: "neutra",
};

const paletteOptions: PaletteOption[] = [
  {
    id: "neutra",
    label: "Neutra",
    title: "Palette neutra",
    description: "Avorio, cipria e botaniche naturali per una composizione luminosa e delicata.",
    image: "/assets/catalog/palette-neutra.jpeg",
    accent: "#d8c5ad",
  },
  {
    id: "rosa",
    label: "Rosa",
    title: "Palette rosa",
    description: "Toni romantici e morbidi, perfetti per cerimonie, regali e dettagli coordinati.",
    image: "/assets/catalog/palette-rosa.jpeg",
    accent: "#e7aab0",
  },
  {
    id: "salvia",
    label: "Verde salvia",
    title: "Palette verde salvia",
    description: "Una sfumatura botanica elegante, con fiori chiari e accenti salvia.",
    image: "/assets/catalog/palette-verde-salvia.jpeg",
    accent: "#9baa91",
  },
  {
    id: "azzurra",
    label: "Azzurra",
    title: "Palette azzurra",
    description: "Azzurro polvere e fiori chiari per una resa fresca, fine e personalizzabile.",
    image: "/assets/catalog/palette-azzurra.jpeg",
    accent: "#8eb9c5",
  },
];

const bioParagraphs: string[] = ["Adornabile nasce dal desiderio di dare valore al gesto di regalare, attraverso creazioni in cera profumata pensate per emozionare, decorare e restare nel tempo. Ogni creazione racconta una persona, un momento, un ricordo. Perché credo che le cose più belle siano quelle scelte con cura e capaci di continuare a parlare di noi anche dopo un’occasione speciale.","Sono Valeria e dietro ogni creazione Adornabile ci sono le mie mani. Scelgo colori, forme e fragranze, realizzo ogni elemento in cera e compongo ogni dettaglio cercando il giusto equilibrio tra eleganza e personalizzazione. Ogni progetto può essere adattato nella palette e nei dettagli per trasformarsi in qualcosa che parli davvero di chi lo sceglie o di chi lo riceverà. Dai bouquet alle bomboniere, il mio obiettivo rimane lo stesso: creare qualcosa di bello da regalare, ma soprattutto da conservare.","Valeria · Adornabile Handmade · Reggio Calabria"];
const faqItems: {question: string; answer: string}[] = [{"question":"Come posso ordinare un bouquet?","answer":"Puoi acquistarlo direttamente dal sito, scegliendo tra le opzioni della scheda. Prevedo 5 giorni lavorativi per prepararlo. Se hai una data vicina, puoi scrivermi su WhatsApp per sapere se ho un bouquet già pronto."},{"question":"Il bouquet sarà identico a quello in foto?","answer":"Ogni bouquet è un pezzo unico, composto a mano. Le foto sono esemplificative: alcuni fiori e piccoli dettagli possono cambiare, mantenendo lo stile del modello e la palette scelta."},{"question":"Posso personalizzare la palette o richiedere un modello diverso?","answer":"Sì, puoi scrivermi su WhatsApp per una palette diversa o per un modello su misura. Possiamo definire anche nastri e dettagli in base al regalo o all’evento. Per le bomboniere concordiamo sempre la personalizzazione e la conferma dell’ordine su WhatsApp."},{"question":"Quanto tempo prima devo ordinare le bomboniere?","answer":"Ti consiglio di scrivermi almeno 3 mesi prima dell’evento. La realizzazione richiede almeno 20 giorni lavorativi. Prima di confermare l’ordine, indicami su WhatsApp modello, quantità e data dell’evento, così posso confermarti i tempi."},{"question":"Come conservo un bouquet in cera?","answer":"Tienilo lontano dalle fonti di calore e dalla luce diretta del sole. Trovi anche il cartoncino con i consigli d’uso nella confezione."},{"question":"Quanto dura il profumo del bouquet?","answer":"La fragranza si attenua naturalmente nel tempo. Tenere il bouquet ogni tanto in uno spazio chiuso può aiutarti a percepirne il profumo più intensamente."},{"question":"Cosa include la confezione di un bouquet? Posso aggiungere una dedica?","answer":"L’imballaggio protettivo e il cartoncino con i consigli d’uso sono inclusi. La confezione Premium, con scatola rigida, costa 5 €. Puoi aggiungere una dedica in vinile sulla scatola a 5 € oppure su cartoncino rigido stampato a 3 €."},{"question":"Cosa include la confezione delle bomboniere?","answer":"Puoi scegliere la scatola Avorio o la scatola Rustica in carta kraft. La confezione è inclusa e comprende tag personalizzato, nastro di raso e tre confetti. Puoi aggiungere fiori decorativi a 0,30 € al pezzo o il nastro in chiffon a 0,50 € al pezzo."},{"question":"Quanto costa la spedizione?","answer":"La spedizione di uno o due bouquet costa 9 €, anche con la confezione Premium. Per tre bouquet costa 15 €. Per più di tre bouquet, scrivimi su WhatsApp per concordare il costo. Per le bomboniere, la spedizione viene comunicata nel preventivo."},{"question":"Posso ritirare il mio ordine a Reggio Calabria?","answer":"Sì, puoi ritirarlo a mano a Reggio Calabria dal lunedì al venerdì, in mattinata. Scrivimi su WhatsApp per concordare l’orario."}];

const products: Product[] = catalogData.slice(0, 25).map((entry, index) => {
  const category: Product["category"] = index < 5 ? "Bouquet" : index < 8 ? "Bomboniere 3D" : index < 16 ? "Bomboniere in vetro" : index < 21 ? "Saponette, tart e scatoline" : index < 23 ? "Segnaposto" : "Candele";
  const slug = entry.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  const id = slug === "essenza-iniziale" ? "lettera-floreale" : slug;
  const options = id === "essenza-pura" ? [{ id: "media", label: "Media", priceCents: 4000 }, { id: "grande", label: "Grande", priceCents: 7000 }] : [{ id: "unica", label: "Unica", priceCents: id === "essenza" ? 4000 : id === "essenza-petit" ? 2500 : id === "lettera-floreale" ? 3500 : 0 }];
  const coverFile = catalogCoverFiles[id];
  const cover = coverFile ? `/assets/catalog-covers/${coverFile}` : entry.images[0];
  return { id, title: entry.name, category, price: entry.price, description: entry.description, detail: entry.title, benefits: ["Realizzato a mano", ...(category === "Bouquet" ? ["Cera profumata"] : ["Personalizzabile"])], variants: entry.colors || "Palette neutra, salvia, azzurra e rosa.", note: entry.price, images: entry.images, cover, accent: "#9baa91", options };
});

const isDirectPurchase = (product: Product) => ["essenza", "essenza-pura", "essenza-petit", "lettera-floreale"].includes(product.id);
const isBomboniera = (product: Product) => product.id === "essenza-petit" || product.category.startsWith("Bomboniere") || product.category === "Saponette, tart e scatoline";
function productSafetyNotice(product: Product): string | null {
  if (["essenza", "essenza-pura", "essenza-petit"].includes(product.id)) {
    return "Composizione decorativa con fiori in cera. Non accendere né sciogliere. Tenere lontano da fiamme, termosifoni e altre fonti di calore. Evitare il sole diretto per preservare la forma dei fiori. Tenere fuori dalla portata di bambini e animali domestici.";
  }
  if (product.category === "Candele" || product.category === "Bomboniere in vetro") {
    return "Per le candele con stoppino: rimuovere la confezione prima dell’accensione. Posizionare la candela su una superficie stabile e resistente al calore, lontano da correnti d’aria e materiali infiammabili. Non lasciare mai la candela accesa incustodita. Tenere lontano da bambini e animali domestici. Spegnere prima di lasciare la stanza.";
  }
  if (product.id.startsWith("saponetta-")) {
    return "Solo per uso decorativo. Non ingerire. Tenere fuori dalla portata di bambini e animali domestici.";
  }
  return null;
}
const whatsappMessage = (message: string) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

function createWhatsAppLink(product?: Product, order?: OrderRecord) {
  const message = order
    ? `Ciao Adornabile, ho creato l'ordine ${order.id} dal sito e vorrei ricevere conferma.`
    : product
      ? `Ciao Adornabile, vorrei ordinare "${product.title}" dal catalogo online. Potete indicarmi disponibilità, colori e tempi di consegna?`
      : "Ciao Adornabile, vorrei effettuare un ordine dal catalogo online. Potete aiutarmi?";

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function formatCurrency(cents: number) {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("it-IT", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function resolveViewFromLocation(location: Location): AppView {
  const cleanHash = location.hash.replace("#", "").split("?")[0];

  if (cleanHash) {
    if (cleanHash === "checkout") return "checkout";
    if (cleanHash === "pagamento") return "payment";
    if (cleanHash === "ordine-completato") return "success";
    if (cleanHash === "admin") return "admin";

    return "shop";
  }

  const cleanPath = location.pathname.replace(/\/+$/, "");

  if (cleanPath === "/checkout") return "checkout";
  if (cleanPath === "/pagamento") return "payment";
  if (cleanPath === "/ordine-completato") return "success";
  if (cleanPath === "/admin") return "admin";

  return "shop";
}

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const rawValue = window.localStorage.getItem(key);
    return rawValue ? (JSON.parse(rawValue) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function findProduct(productId: string) {
  return products.find((product) => product.id === productId);
}

function findOption(product: Product, optionId: string) {
  return product.options.find((option) => option.id === optionId) ?? product.options[0];
}

function buildCartLines(cartItems: CartItem[]): CartLine[] {
  return cartItems.flatMap((item) => {
    const product = findProduct(item.productId);
    if (!product) return [];

    const option = findOption(product, item.optionId);
    const quantity = Math.max(1, item.quantity);

    return [
      {
        ...item,
        quantity,
        product,
        option,
        lineTotalCents: option.priceCents * quantity,
      },
    ];
  });
}

function getShippingNote(count: number) {
  return count > 3 ? "Da concordare su WhatsApp" : count === 3 ? "15 €" : "9 €";
}

function buildOrderItems(cartItems: CartItem[]): OrderItem[] {
  return buildCartLines(cartItems).map((line) => ({
    productId: line.product.id,
    productTitle: line.product.title,
    optionId: line.option.id,
    optionLabel: line.option.label,
    unitPriceCents: line.option.priceCents,
    quantity: line.quantity,
    lineTotalCents: line.lineTotalCents,
  }));
}

function createLocalOrder(cartItems: CartItem[], customer: CheckoutForm): OrderRecord {
  const orderItems = buildOrderItems(cartItems);
  const subtotalCents = orderItems.reduce((total, item) => total + item.lineTotalCents, 0);
  const orderId = `AD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  return {
    id: orderId,
    createdAt: new Date().toISOString(),
    items: orderItems,
    customer,
    subtotalCents,
    totalCents: subtotalCents,
    status: "Ordine salvato - pagamento da configurare",
    paymentProvider: "Pagamento locale",
    shippingNote: getShippingNote(orderItems.reduce((sum, item) => sum + item.quantity, 0)),
  };
}

function saveOrderLocally(order: OrderRecord) {
  const orders = readJsonStorage<OrderRecord[]>(localOrdersStorageKey, []);
  const nextOrders = [order, ...orders.filter((savedOrder) => savedOrder.id !== order.id)].slice(0, 100);
  writeJsonStorage(localOrdersStorageKey, nextOrders);
  writeJsonStorage(lastOrderStorageKey, order);
}

function findOrderFromHash() {
  const [, queryString] = window.location.hash.split("?");
  const orderId = new URLSearchParams(queryString ?? "").get("order");
  if (!orderId) return null;

  return readJsonStorage<OrderRecord[]>(localOrdersStorageKey, []).find((order) => order.id === orderId) ?? null;
}

export default function App() {
  const [view, setView] = useState<AppView>(() => resolveViewFromLocation(window.location));
  const [activeCategory, setActiveCategory] = useState<Category>("Tutti");
  const [query, setQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string>("");
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [selectedPaletteId, setSelectedPaletteId] = useState(paletteOptions[0].id);
  const [cartItems, setCartItems] = useState<CartItem[]>(() => readJsonStorage<CartItem[]>(cartStorageKey, []).map((item) => ({ ...item, id: item.id || crypto.randomUUID(), palette: item.palette || "neutra", premiumPackaging: item.premiumPackaging ?? false, dedicationType: item.dedicationType || "nessuna", dedication: item.dedication || "" })));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState<CheckoutForm>(emptyCheckoutForm);
  const [checkoutError, setCheckoutError] = useState("");
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<OrderRecord | null>(() =>
    readJsonStorage<OrderRecord | null>(lastOrderStorageKey, null),
  );
  const [adminLogin, setAdminLogin] = useState({ username: "", password: "" });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminOrders, setAdminOrders] = useState<OrderRecord[]>([]);
  const [adminError, setAdminError] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);

  const cartLines = useMemo(() => buildCartLines(cartItems), [cartItems]);
  const cartSubtotalCents = useMemo(
    () => cartLines.reduce((total, line) => total + line.lineTotalCents, 0),
    [cartLines],
  );
  const cartCount = useMemo(() => cartLines.reduce((total, line) => total + line.quantity, 0), [cartLines]);
  const shippingCents = checkoutForm.deliveryMethod === "ritiro" ? 0 : cartCount === 3 ? 1500 : 900;
  const extrasCents = cartLines.reduce((sum, line) => sum + line.quantity * ((line.premiumPackaging ? 500 : 0) + (line.dedicationType === "vinile" ? 500 : line.dedicationType === "cartoncino" ? 300 : 0)), 0);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory = activeCategory === "Tutti" || product.category === activeCategory || (activeCategory === "Bomboniere 3D" && product.id === "essenza-petit");
      const searchable = [
        product.title,
        product.category,
        product.price,
        product.description,
        product.detail,
        ...product.benefits,
        product.variants,
        product.note,
        ...product.options.map((option) => option.label),
      ]
        .join(" ")
        .toLowerCase();
      const matchesQuery = !normalizedQuery || searchable.includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query]);

  const selectedPalette = paletteOptions.find((palette) => palette.id === selectedPaletteId) ?? paletteOptions[0];
  const selectedOption = selectedProduct ? findOption(selectedProduct, selectedOptionId) : null;
  const visibleOrder = currentOrder ?? findOrderFromHash();

  useEffect(() => {
    const syncView = () => setView(resolveViewFromLocation(window.location));
    window.addEventListener("hashchange", syncView);
    window.addEventListener("popstate", syncView);

    return () => {
      window.removeEventListener("hashchange", syncView);
      window.removeEventListener("popstate", syncView);
    };
  }, []);

  useEffect(() => {
    writeJsonStorage(cartStorageKey, cartItems);
  }, [cartItems]);

  useEffect(() => {
    if (view !== "shop") window.scrollTo({ top: 0, behavior: "smooth" });
  }, [view]);

  useEffect(() => {
    if (!selectedProduct && !isCartOpen) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedProduct(null);
        setIsCartOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selectedProduct, isCartOpen]);

  function navigateTo(nextView: AppView) {
    const hashByView: Record<AppView, string> = {
      shop: "catalogo",
      checkout: "checkout",
      payment: "pagamento",
      success: "ordine-completato",
      admin: "admin",
    };

    window.location.hash = hashByView[nextView];
    setView(nextView);
  }

  function openProduct(product: Product) {
    setSelectedMediaIndex(0);
    setSelectedOptionId(product.options[0].id);
    setCheckoutForm((form) => ({ ...form, palette: "neutra", premiumPackaging: false, dedicationType: "nessuna", dedication: "" }));
    setSelectedProduct(product);
  }

  function addToCart(product: Product, optionId: string, quantity = 1) {
    setCartItems((items) => [...items, { id: crypto.randomUUID(), productId: product.id, optionId, quantity, palette: checkoutForm.palette, premiumPackaging: checkoutForm.premiumPackaging, dedicationType: checkoutForm.dedicationType, dedication: checkoutForm.dedication }]);
    setIsCartOpen(true);
  }

  function changeCartQuantity(id: string, delta: number) {
    setCartItems((items) =>
      items
        .map((item) =>
          item.id === id
            ? { ...item, quantity: Math.max(1, Math.min(99, item.quantity + delta)) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeCartItem(id: string) {
    setCartItems((items) => items.filter((item) => item.id !== id));
  }

  function updateCheckoutField<Key extends keyof CheckoutForm>(key: Key, value: CheckoutForm[Key]) {
    setCheckoutForm((form) => ({ ...form, [key]: value }));
  }

  async function handleCheckoutSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cartLines.length) return;

    setCheckoutError("");
    setIsSubmittingCheckout(true);

    const payload = {
      items: cartLines.map((line) => ({ productId: line.product.id, optionId: line.option.id, quantity: line.quantity, palette: line.palette, premiumPackaging: line.premiumPackaging, dedicationType: line.dedicationType, dedication: line.dedication })),
      customer: { ...checkoutForm, palette: "", premiumPackaging: false, dedicationType: "nessuna", dedication: "" },
    };

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error((await response.text()).slice(0, 180) || "Checkout non disponibile.");
      }

      const data = (await response.json()) as CheckoutResponse;
      if (!data.configured || !data.checkoutUrl.startsWith("https://")) throw new Error("Pagamento non disponibile");
      saveOrderLocally(data.order);
      setCurrentOrder(data.order);
      setCartItems([]);
      setIsCartOpen(false);

      if (data.checkoutUrl.startsWith("http")) {
        window.location.href = data.checkoutUrl;
      } else {
        window.location.href = data.checkoutUrl;
      }
    } catch {
      setCheckoutError("Pagamento non disponibile. Riprova o contattaci su WhatsApp; il carrello è stato conservato.");
    } finally {
      setIsSubmittingCheckout(false);
    }
  }

  async function loadAdminOrders(credentials = adminLogin) {
    setAdminLoading(true);
    setAdminError("");

    try {
      const response = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) throw new Error("Credenziali non valide o server non disponibile.");

      const data = (await response.json()) as { orders: OrderRecord[] };
      setAdminOrders(data.orders);
      setIsAdminAuthenticated(true);
    } catch {
      setAdminError("Accesso non riuscito. Controlla credenziali e server ecommerce.");
    } finally {
      setAdminLoading(false);
    }
  }

  function handleAdminSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadAdminOrders();
  }

  function logoutAdmin() {
    setIsAdminAuthenticated(false);
    setAdminOrders([]);
    setAdminLogin({ username: "", password: "" });
  }

  function renderShop() {
    return (
      <main id="top">
        <section className="hero" aria-label="Catalogo Adornabile">
          <picture>
            <source media="(max-width: 760px)" srcSet="/assets/new-catalog/Catalogo_2026_2027/essenza-pura-01.jpg" />
            <img className="hero-image" src="/assets/new-catalog/Catalogo_2026_2027/essenza-petit-01.jpg" alt="Bouquet in cera della collezione Adornabile" />
          </picture>
          <div className="hero-shade" />
          <div className="hero-content">
            <p className="eyebrow">Catalogo online</p>
            <h1>Adornabile Handmade</h1>
            <p>Bouquet in cera profumata per impreziosire la tua casa o il tuo evento</p>
            <div className="hero-actions">
              <a className="primary-link" href="#catalogo">
                <Sparkles size={19} aria-hidden="true" />
                Sfoglia i prodotti
              </a>
              <button className="secondary-link" type="button" onClick={() => setIsCartOpen(true)}>
                <ShoppingCart size={19} aria-hidden="true" />
                Apri carrello
              </button>
            </div>
          </div>
        </section>

        <section className="signal-strip" aria-label="Punti di forza">
          <div>
            <Leaf size={23} aria-hidden="true" />
            <span>Ispirazione botanica</span>
          </div>
          <div>
            <Palette size={23} aria-hidden="true" />
            <span>Palette personalizzabili</span>
          </div>
          <div>
            <PackageCheck size={23} aria-hidden="true" />
            <span>Checkout e ordine tracciato</span>
          </div>
        </section>

        <section className="catalog-section" id="catalogo">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Portfolio prodotti</p>
              <h2>Scegli il prodotto, aggiungilo al carrello e completa l'ordine online.</h2>
            </div>
            <p>
              Il checkout raccoglie i dati di spedizione e prepara il pagamento. Per dettagli su colori,
              quantità o richieste speciali puoi sempre scrivere ad Adornabile.
            </p>
          </div>

          <div className="catalog-tools" aria-label="Filtra catalogo">
            <label className="search-box">
              <Search size={19} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cerca prodotto, colore o occasione"
              />
            </label>

            <div className="category-tabs" role="tablist" aria-label="Categorie catalogo">
              {categories.map((category) => (
                <button
                  className={activeCategory === category ? "active" : ""}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === category}
                  key={category}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {activeCategory.startsWith("Bomboniere") || activeCategory === "Saponette, tart e scatoline" ? <p>Per le bomboniere servono almeno 20 giorni lavorativi. Scrivimi almeno 3 mesi prima dell'evento per concordare ordine e spedizione.</p> : null}
          {activeCategory === "Natale" && <div><p>Scopri la collezione di Natale nel catalogo Adornabile. Per disponibilità e foto dei pezzi pronti, scrivimi su WhatsApp.</p><a className="primary-link" href={whatsappMessage("Ciao, vorrei ricevere il catalogo di Natale.")} target="_blank" rel="noreferrer">Richiedi il catalogo di Natale su WhatsApp</a></div>}

          <div className="catalog-grid">
            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-media" data-product={product.id}>
                  <img
                    src={product.cover}
                    alt={product.title}
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <div className="product-info">
                  <span className="product-category">{product.category}</span>
                  <div className="product-title-row">
                    <div>
                      <h3>{product.title}</h3>
                      <p className="product-price">
                        <span>Prezzo</span>
                        <strong>{product.price}</strong>
                      </p>
                    </div>
                    <span className="swatch" style={{ backgroundColor: product.accent }} aria-hidden="true" />
                  </div>

                  <p className="product-description">{product.description}</p>

                  <ul className="product-benefits" aria-label={`Benefici di ${product.title}`}>
                    {product.benefits.slice(0, 2).map((benefit) => (
                      <li key={benefit}>
                        <Check size={15} aria-hidden="true" />
                        {benefit}
                      </li>
                    ))}
                  </ul>

                  <p className="product-card-note">{product.note}</p>

                  <div className="product-actions">
                    <button className="detail-button" type="button" onClick={() => openProduct(product)}>
                      <Eye size={18} aria-hidden="true" />
                      Scopri
                    </button>
                    {isDirectPurchase(product) && activeCategory !== "Bomboniere 3D" ? <button
                      className="order-link"
                      type="button"
                      onClick={() => openProduct(product)}
                    >
                      <ShoppingBag size={18} aria-hidden="true" />
                      Personalizza
                    </button> : <a className="order-link" href={createWhatsAppLink(product)} target="_blank" rel="noreferrer">Scrivimi su WhatsApp</a>}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredProducts.length === 0 && activeCategory !== "Natale" && (
            <div className="empty-state">
              <Sparkles size={24} aria-hidden="true" />
              <p>Nessun prodotto trovato con questi filtri.</p>
            </div>
          )}
        </section>

        <section className="palette-section" id="palette" aria-labelledby="palette-heading">
          <div className="palette-shell">
            <div className="palette-heading">
              <div>
                <p className="eyebrow">Palette</p>
                <h2 id="palette-heading">Quattro palette per immaginare subito la tua composizione.</h2>
              </div>
              <p>
                Ogni linea può essere coordinata nei colori della collezione, mantenendo lo stesso stile
                floreale artigianale.
              </p>
            </div>

            <div className="palette-card">
              <div className="palette-preview">
                <img src={selectedPalette.image} alt={`${selectedPalette.title} Adornabile`} />
              </div>

              <div className="palette-panel">
                <Palette size={28} aria-hidden="true" />
                <h3>{selectedPalette.title}</h3>
                <p>{selectedPalette.description}</p>

                <div className="palette-buttons" aria-label="Palette disponibili">
                  {paletteOptions.map((palette) => (
                    <button
                      className={selectedPalette.id === palette.id ? "active" : ""}
                      type="button"
                      aria-pressed={selectedPalette.id === palette.id}
                      onClick={() => setSelectedPaletteId(palette.id)}
                      key={palette.id}
                    >
                      <span className="palette-dot" style={{ backgroundColor: palette.accent }} aria-hidden="true" />
                      <span>{palette.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="atelier-section" id="atelier">
          <div>
            <p className="eyebrow">Su misura</p>
            <h2>Colori, grafica e dettagli possono seguire la tua occasione.</h2>
          </div>
          <div className="atelier-copy">
            <p>
              Le linee del catalogo includono bouquet e creazioni personalizzate. La palette può essere
              costruita su toni neutri, salvia, azzurro o rosa, con dettagli botanici coordinati.
            </p>
            <p>Hai in mente una palette diversa o un modello su misura? Scrivimi su WhatsApp e raccontami cosa desideri per il tuo regalo o il tuo evento.</p>
            <a className="modal-whatsapp-link" href="https://wa.me/393711883722" target="_blank" rel="noreferrer">Richiedi una personalizzazione su WhatsApp</a>
          </div>
        </section>

        <section className="catalog-section" id="chi-sono"><div className="section-heading"><div><p className="eyebrow">La storia</p><h2>Chi sono</h2></div><div>{bioParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div></div></section>
        <section className="catalog-section" id="faq"><div className="section-heading"><div><p className="eyebrow">Informazioni</p><h2>Domande frequenti</h2></div></div>{faqItems.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</section>
        <section className="order-section" id="ordini">
          <img src="/assets/catalog/essenza-pura-3.jpeg" alt="Bouquet profumato Essenza Pura" />
          <div>
            <p className="eyebrow">Checkout</p>
            <h2>Dati di spedizione raccolti prima del pagamento.</h2>
            <p>
              Scegli il bouquet e le opzioni nella scheda e acquista direttamente dal sito. La preparazione richiede 5 giorni lavorativi.
            </p>
            <p>Per le bomboniere scrivimi prima su WhatsApp indicando modello, quantità e data dell'evento. Servono almeno 20 giorni lavorativi; ti consiglio di contattarmi almeno 3 mesi prima.</p>
            <p><a href={whatsappMessage("Ciao, quali bouquet sono disponibili in pronta consegna?")} target="_blank" rel="noreferrer">Chiedi quali bouquet sono in pronta consegna</a></p>
            <button className="primary-link" type="button" onClick={() => setIsCartOpen(true)}>
              <ShoppingCart size={19} aria-hidden="true" />
              Vai al carrello
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>
    );
  }

  function renderCheckout() {
    return (
      <main className="commerce-page">
        <section className="commerce-shell">
          <button className="back-link" type="button" onClick={() => navigateTo("shop")}>
            <ArrowRight size={17} aria-hidden="true" />
            Torna al catalogo
          </button>

          <div className="commerce-heading">
            <p className="eyebrow">Checkout</p>
            <h1>Completa i dati di spedizione</h1>
            <p>Il pagamento viene aperto dopo la conferma dell'ordine.</p>
          </div>

          {cartLines.length > 0 ? (
            <div className="checkout-layout">
              <form className="checkout-form" onSubmit={handleCheckoutSubmit}>
                <div className="form-section">
                  <h2>Contatti</h2>
                  <div className="form-grid">
                    <label>
                      Nome e cognome
                      <input
                        required
                        value={checkoutForm.fullName}
                        onChange={(event) => updateCheckoutField("fullName", event.target.value)}
                        autoComplete="name"
                      />
                    </label>
                    <label>
                      Email
                      <input
                        required
                        type="email"
                        value={checkoutForm.email}
                        onChange={(event) => updateCheckoutField("email", event.target.value)}
                        autoComplete="email"
                      />
                    </label>
                    <label>
                      Telefono
                      <input
                        required
                        type="tel"
                        value={checkoutForm.phone}
                        onChange={(event) => updateCheckoutField("phone", event.target.value)}
                        autoComplete="tel"
                      />
                    </label>
                  </div>
                </div>

                <div className="form-section">
                  <h2>Spedizione</h2>
                  <label>Modalità di consegna
                    <select value={checkoutForm.deliveryMethod} onChange={(event) => updateCheckoutField("deliveryMethod", event.target.value)}>
                      <option value="spedizione">Spedizione</option>
                      <option value="ritiro">Ritiro a Reggio Calabria, lunedì-venerdì mattina</option>
                    </select>
                  </label>
                  {checkoutForm.deliveryMethod === "ritiro" && <p>Contattami su WhatsApp per concordare l'orario.</p>}
                  {checkoutForm.deliveryMethod === "spedizione" && <div className="form-grid">
                    <label className="span-2">
                      Indirizzo
                      <input
                        required
                        value={checkoutForm.address}
                        onChange={(event) => updateCheckoutField("address", event.target.value)}
                        autoComplete="street-address"
                      />
                    </label>
                    <label>
                      Città
                      <input
                        required
                        value={checkoutForm.city}
                        onChange={(event) => updateCheckoutField("city", event.target.value)}
                        autoComplete="address-level2"
                      />
                    </label>
                    <label>
                      Provincia
                      <input
                        required
                        value={checkoutForm.province}
                        onChange={(event) => updateCheckoutField("province", event.target.value)}
                        autoComplete="address-level1"
                      />
                    </label>
                    <label>
                      CAP
                      <input
                        required
                        value={checkoutForm.postalCode}
                        onChange={(event) => updateCheckoutField("postalCode", event.target.value)}
                        autoComplete="postal-code"
                      />
                    </label>
                    <label>
                      Paese
                      <input
                        required
                        value={checkoutForm.country}
                        onChange={(event) => updateCheckoutField("country", event.target.value)}
                        autoComplete="country-name"
                      />
                    </label>
                  </div>}
                  <label>
                    Note per consegna o disponibilità
                    <textarea
                      value={checkoutForm.deliveryNotes}
                      onChange={(event) => updateCheckoutField("deliveryNotes", event.target.value)}
                      rows={3}
                    />
                  </label>
                </div>

                <div className="form-section">
                  <h2>Richieste aggiuntive</h2>
                  <label>
                    Topper a tema (richiesta da concordare)
                    <input
                      value={checkoutForm.topperTheme}
                      onChange={(event) => updateCheckoutField("topperTheme", event.target.value)}
                      placeholder="Es. battesimo, laurea, compleanno"
                    />
                  </label>
                </div>

                {checkoutError && <p className="form-error">{checkoutError}</p>}

                {cartCount > 3 && <p>Per più di tre bouquet la spedizione va concordata su WhatsApp prima della conferma.</p>}
                {cartCount > 3 && <a className="modal-whatsapp-link" href={whatsappMessage("Ciao, vorrei concordare un ordine di più di tre bouquet e il costo della spedizione.")} target="_blank" rel="noreferrer">Concorda l'ordine su WhatsApp</a>}
                <button className="checkout-button" type="submit" disabled={isSubmittingCheckout || cartCount > 3}>
                  <CreditCard size={19} aria-hidden="true" />
                  {isSubmittingCheckout ? "Preparazione pagamento..." : "Vai al pagamento"}
                </button>
              </form>

              <aside className="summary-panel" aria-label="Riepilogo ordine">
                <h2>Riepilogo</h2>
                <div className="summary-items">
                  {cartLines.map((line) => (
                    <div className="summary-item" key={line.id}>
                      <img src={line.product.images[0]} alt="" />
                      <div>
                        <strong>{line.product.title}</strong>
                        <span>
                          {line.option.label} • Quantità {line.quantity}
                        </span>
                        <span>Palette {line.palette}{line.premiumPackaging ? " · Confezione Premium" : ""}{line.dedicationType !== "nessuna" ? ` · Dedica ${line.dedicationType}: ${line.dedication}` : ""}</span>
                      </div>
                      <b>{formatCurrency(line.lineTotalCents)}</b>
                    </div>
                  ))}
                </div>
                <div className="summary-totals">
                  <span>
                    Subtotale <strong>{formatCurrency(cartSubtotalCents)}</strong>
                  </span>
                  <span>
                    Spedizione <strong>{checkoutForm.deliveryMethod === "ritiro" ? "Ritiro a mano" : getShippingNote(cartCount)}</strong>
                  </span>
                  <span>Extra <strong>{formatCurrency(extrasCents)}</strong></span>
                  <span className="grand-total">
                    Totale <strong>{cartCount > 3 ? "Da concordare" : formatCurrency(cartSubtotalCents + shippingCents + extrasCents)}</strong>
                  </span>
                </div>
              </aside>
            </div>
          ) : (
            <div className="empty-commerce">
              <ShoppingCart size={30} aria-hidden="true" />
              <h2>Il carrello è vuoto</h2>
              <button className="primary-link" type="button" onClick={() => navigateTo("shop")}>
                Sfoglia catalogo
              </button>
            </div>
          )}
        </section>
      </main>
    );
  }

  function renderPayment() {
    return (
      <main className="commerce-page">
        <section className="payment-card">
          <CreditCard size={36} aria-hidden="true" />
          <p className="eyebrow">Pagamento</p>
          <h1>Ordine ricevuto</h1>
          <p>
            {visibleOrder
              ? `Abbiamo salvato l'ordine ${visibleOrder.id}. Il pagamento online sarà aperto appena Stripe sarà configurato sul server.`
              : "Il modulo di pagamento è pronto per Stripe Checkout e verrà attivato con la chiave del conto Stripe."}
          </p>

          {visibleOrder && (
            <div className="payment-summary">
              <span>
                Totale prodotti <strong>{formatCurrency(visibleOrder.totalCents)}</strong>
              </span>
              <span>
                Stato <strong>{visibleOrder.status}</strong>
              </span>
              <span>
                Spedizione <strong>{visibleOrder.shippingNote}</strong>
              </span>
            </div>
          )}

          <div className="payment-actions">
            <a className="primary-link" href={createWhatsAppLink(undefined, visibleOrder ?? undefined)} target="_blank" rel="noreferrer">
              <MessageCircle size={19} aria-hidden="true" />
              Conferma su WhatsApp
            </a>
            <button className="secondary-action" type="button" onClick={() => navigateTo("shop")}>
              Torna al catalogo
            </button>
          </div>
        </section>
      </main>
    );
  }

  function renderSuccess() {
    const order = visibleOrder;

    return (
      <main className="commerce-page">
        <section className="payment-card success">
          <ShieldCheck size={38} aria-hidden="true" />
          <p className="eyebrow">Ordine completato</p>
          <h1>Grazie per il tuo ordine</h1>
          <p>
            {order
              ? `Ordine ${order.id} registrato correttamente. Riceverai conferma sui dettagli di spedizione.`
              : "Il pagamento è stato completato e l'ordine è stato registrato."}
          </p>
          <button className="primary-link" type="button" onClick={() => navigateTo("shop")}>
            Torna al catalogo
          </button>
        </section>
      </main>
    );
  }

  function renderAdmin() {
    if (!isAdminAuthenticated) {
      return (
        <main className="commerce-page">
          <section className="admin-page narrow">
            <div className="commerce-heading">
              <p className="eyebrow">Area admin</p>
              <h1>Accesso ordini</h1>
              <p>Inserisci le credenziali per consultare gli ordini ricevuti.</p>
            </div>

            <form className="admin-login" onSubmit={handleAdminSubmit}>
              <label>
                Username
                <input
                  required
                  value={adminLogin.username}
                  onChange={(event) => setAdminLogin((login) => ({ ...login, username: event.target.value }))}
                  autoComplete="username"
                />
              </label>
              <label>
                Password
                <input
                  required
                  type="password"
                  value={adminLogin.password}
                  onChange={(event) => setAdminLogin((login) => ({ ...login, password: event.target.value }))}
                  autoComplete="current-password"
                />
              </label>
              {adminError && <p className="form-error">{adminError}</p>}
              <button className="checkout-button" type="submit" disabled={adminLoading}>
                <Lock size={18} aria-hidden="true" />
                {adminLoading ? "Accesso..." : "Entra"}
              </button>
            </form>
          </section>
        </main>
      );
    }

    return (
      <main className="commerce-page">
        <section className="admin-page">
          <div className="admin-toolbar">
            <div className="commerce-heading">
              <p className="eyebrow">Area admin</p>
              <h1>Ordini ricevuti</h1>
              <p>{adminOrders.length} ordini salvati.</p>
            </div>
            <div>
              <button className="secondary-action" type="button" onClick={() => void loadAdminOrders()}>
                <ClipboardList size={18} aria-hidden="true" />
                Aggiorna
              </button>
              <button className="secondary-action" type="button" onClick={logoutAdmin}>
                <LogOut size={18} aria-hidden="true" />
                Esci
              </button>
            </div>
          </div>

          {adminOrders.length > 0 ? (
            <div className="orders-list">
              {adminOrders.map((order) => (
                <article className="order-card" key={order.id}>
                  <div className="order-card-head">
                    <div>
                      <strong>{order.id}</strong>
                      <span>{formatDate(order.createdAt)}</span>
                    </div>
                    <span className="status-pill">{order.status}</span>
                  </div>

                  <div className="order-columns">
                    <div>
                      <h2>Cliente</h2>
                      <p>{order.customer.fullName}</p>
                      <p>{order.customer.email}</p>
                      <p>{order.customer.phone}</p>
                    </div>
                    <div>
                      <h2>Spedizione</h2>
                      <p>{order.customer.address}</p>
                      <p>
                        {order.customer.postalCode} {order.customer.city} ({order.customer.province})
                      </p>
                      <p>{order.customer.country}</p>
                    </div>
                    <div>
                      <h2>Pagamento</h2>
                      <p>{order.paymentProvider}</p>
                      <p>{order.shippingNote}</p>
                      <p>
                        <strong>{formatCurrency(order.totalCents)}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="order-lines">
                    {order.items.map((item, index) => (
                      <span key={`${order.id}-${index}`}>
                        {item.productTitle} • {item.optionLabel} • x{item.quantity} •{" "}
                        {formatCurrency(item.lineTotalCents)}{item.palette ? ` · Palette ${item.palette}` : ""}{item.premiumPackaging ? " · Confezione Premium" : ""}{item.dedicationType && item.dedicationType !== "nessuna" ? ` · Dedica ${item.dedicationType}: ${item.dedication}` : ""}
                      </span>
                    ))}
                  </div>

                  {(order.customer.premiumPackaging || order.customer.dedication || order.customer.topperTheme || order.customer.deliveryNotes) && (
                    <div className="order-notes">
                      {order.customer.premiumPackaging && <span>Confezione premium richiesta</span>}
                      {order.customer.dedication && <span>Dedica: {order.customer.dedication}</span>}
                      {order.customer.topperTheme && <span>Topper: {order.customer.topperTheme}</span>}
                      {order.customer.deliveryNotes && <span>Note: {order.customer.deliveryNotes}</span>}
                    </div>
                  )}
                  {order.customer.palette && <p>Palette: {order.customer.palette}</p>}
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-commerce">
              <ClipboardList size={30} aria-hidden="true" />
              <h2>Nessun ordine ancora registrato</h2>
            </div>
          )}
        </section>
      </main>
    );
  }

  return (
    <>
      <div className="announcement-bar">
        <span>Creazioni artigianali in cera profumata</span>
      </div>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="Adornabile home" onClick={() => setView("shop")}>
          <span className="brand-mark">A</span>
          <span>
            <strong>Adornabile</strong>
            <small>Catalogo</small>
          </span>
        </a>

        <nav className="main-nav" aria-label="Navigazione principale">
          <a href="#catalogo">Catalogo</a>
          <a href="#palette">Palette</a>
          <a href="#atelier">Personalizzazioni</a>
          <a href="#ordini">Ordini</a>
          <a href="#chi-sono">Chi sono</a>
          <a href="#faq">FAQ</a>
        </nav>

        <button className="header-order cart-button" type="button" onClick={() => setIsCartOpen(true)}>
          <ShoppingCart size={19} aria-hidden="true" />
          Carrello
          <span className="cart-count">{cartCount}</span>
        </button>
      </header>

      {view === "shop" && renderShop()}
      {view === "checkout" && renderCheckout()}
      {view === "payment" && renderPayment()}
      {view === "success" && renderSuccess()}
      {view === "admin" && renderAdmin()}

      <footer className="footer">
        <strong>Adornabile di Foti Maria Valeria · P. IVA IT03380100804 · REA RC-227927</strong>
        <span>Via Quarnaro I Tratto 5, 89135 Reggio Calabria · <a href="mailto:valeriafo@yahoo.it">valeriafo@yahoo.it</a></span>
        <a href={createWhatsAppLink()} target="_blank" rel="noreferrer">
          <Gift size={18} aria-hidden="true" />
          Richiedi informazioni
        </a>
      </footer>

      {isCartOpen && (
        <div className="cart-backdrop" onClick={() => setIsCartOpen(false)}>
          <aside className="cart-drawer" aria-label="Carrello" onClick={(event) => event.stopPropagation()}>
            <div className="cart-header">
              <div>
                <span>Carrello</span>
                <strong>{cartCount} prodotti</strong>
              </div>
              <button type="button" onClick={() => setIsCartOpen(false)} aria-label="Chiudi carrello" title="Chiudi">
                <X size={21} aria-hidden="true" />
              </button>
            </div>

            {cartLines.length > 0 ? (
              <>
                <div className="cart-items">
                  {cartLines.map((line) => (
                    <article className="cart-item" key={line.id}>
                      <img src={line.product.images[0]} alt="" />
                      <div>
                        <h3>{line.product.title}</h3>
                        <p>{line.option.label}</p>
                        <p>Palette {line.palette}{line.premiumPackaging ? " · Premium" : ""}{line.dedicationType !== "nessuna" ? ` · Dedica ${line.dedicationType}` : ""}</p>
                        <strong>{formatCurrency(line.lineTotalCents)}</strong>
                        <div className="quantity-control">
                          <button type="button" onClick={() => changeCartQuantity(line.id, -1)}>
                            <Minus size={15} aria-hidden="true" />
                          </button>
                          <span>{line.quantity}</span>
                          <button type="button" onClick={() => changeCartQuantity(line.id, 1)}>
                            <Plus size={15} aria-hidden="true" />
                          </button>
                          <button
                            className="remove-item"
                            type="button"
                            onClick={() => removeCartItem(line.id)}
                            aria-label={`Rimuovi ${line.product.title}`}
                            title="Rimuovi"
                          >
                            <Trash2 size={15} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="cart-summary">
                  <span>
                    Subtotale <strong>{formatCurrency(cartSubtotalCents)}</strong>
                  </span>
                  <span>
                    <Truck size={17} aria-hidden="true" />
                    {getShippingNote(cartCount)}
                  </span>
                  {cartCount > 3 && <a href={whatsappMessage("Ciao, vorrei concordare un ordine di più di tre bouquet e il costo della spedizione.")} target="_blank" rel="noreferrer">Concorda l'ordine su WhatsApp</a>}
                  <button
                    className="checkout-button"
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigateTo("checkout");
                    }}
                  >
                    <CreditCard size={18} aria-hidden="true" />
                    Procedi al checkout
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-cart">
                <ShoppingBag size={30} aria-hidden="true" />
                <p>Il carrello è vuoto.</p>
                <button type="button" onClick={() => setIsCartOpen(false)}>
                  Continua lo shopping
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {selectedProduct && selectedOption && (
        <div className="product-modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <section
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`product-modal-${selectedProduct.id}`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              type="button"
              autoFocus
              onClick={() => setSelectedProduct(null)}
              aria-label="Chiudi scheda prodotto"
              title="Chiudi"
            >
              <X size={22} aria-hidden="true" />
            </button>

            <div className="product-modal-gallery">
              {selectedProduct.video && selectedMediaIndex === selectedProduct.images.length ? (
                <video className="modal-main-image modal-main-video" controls playsInline preload="metadata">
                  <source src={selectedProduct.video} type="video/mp4" />
                  Il browser non supporta la riproduzione video.
                </video>
              ) : (
                <img
                  className="modal-main-image"
                  src={selectedProduct.images[selectedMediaIndex]}
                  {...catalogImageDimensions(selectedProduct.images[selectedMediaIndex])}
                  alt={selectedProduct.title}
                />
              )}
              {selectedProduct.images.length + (selectedProduct.video ? 1 : 0) > 1 && (
                <div className="modal-thumbnails" aria-label={`Foto e video di ${selectedProduct.title}`}>
                  {selectedProduct.images.map((image, index) => (
                    <button
                      className={selectedMediaIndex === index ? "active" : ""}
                      type="button"
                      onClick={() => setSelectedMediaIndex(index)}
                      aria-label={`Mostra foto ${index + 1} di ${selectedProduct.title}`}
                      key={image}
                    >
                      <img src={image} alt="" />
                    </button>
                  ))}
                  {selectedProduct.video && (
                    <button
                      className={selectedMediaIndex === selectedProduct.images.length ? "video-thumbnail active" : "video-thumbnail"}
                      type="button"
                      onClick={() => setSelectedMediaIndex(selectedProduct.images.length)}
                      aria-label={`Riproduci video della versione grande di ${selectedProduct.title}`}
                    >
                      <Play size={28} aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
              {selectedProduct.category === "Bouquet" && <p className="gallery-caption">Ogni bouquet è un pezzo unico, composto a mano. Le foto sono esemplificative: i fiori e i piccoli dettagli possono variare, mantenendo lo stile del modello e la palette scelta.</p>}
            </div>

            <div className="product-modal-content">
              <p className="modal-kicker">{selectedProduct.category} • Creazione artigianale profumata</p>
              <h2 id={`product-modal-${selectedProduct.id}`}>{selectedProduct.title}</h2>
              <p className="modal-intro">{selectedProduct.description}</p>
              {productSafetyNotice(selectedProduct) && <section aria-label="Avvertenze di sicurezza"><strong>Avvertenze di sicurezza</strong><p>{productSafetyNotice(selectedProduct)}</p></section>}

              <ul className="modal-benefits" aria-label={`Punti di forza di ${selectedProduct.title}`}>
                {selectedProduct.benefits.map((benefit) => (
                  <li key={benefit}>
                    <Check size={17} aria-hidden="true" />
                    {benefit}
                  </li>
                ))}
              </ul>

              <div className="modal-purchase-info">
                <div>
                  <span>Prezzo</span>
                  <strong>{isDirectPurchase(selectedProduct) ? formatCurrency(selectedOption.priceCents) : selectedProduct.price}</strong>
                </div>
                {selectedProduct.category === "Bouquet" && <div><span>Preparazione</span><strong>5 giorni lavorativi</strong></div>}
              </div>

              {selectedProduct.options.length > 1 && (
                <div className="variant-options" aria-label="Varianti prodotto">
                  <span>Formato</span>
                  <div>
                    {selectedProduct.options.map((option) => (
                      <button
                        className={selectedOption.id === option.id ? "active" : ""}
                        type="button"
                        key={option.id}
                        onClick={() => setSelectedOptionId(option.id)}
                      >
                        {option.label}
                        <strong>{formatCurrency(option.priceCents)}</strong>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedProduct.category === "Bouquet" && <p>Imballaggio standard incluso. Confezione Premium 5 €; dedica su cartoncino 3 € o in vinile 5 €.</p>}
              {isDirectPurchase(selectedProduct) && activeCategory !== "Bomboniere 3D" && <div className="modal-addons">
                <label>Palette <select value={checkoutForm.palette} onChange={(event) => updateCheckoutField("palette", event.target.value)}><option value="neutra">Neutra</option><option value="rosa">Rosa</option><option value="salvia">Verde salvia</option><option value="azzurra">Azzurra</option></select></label>
                <label><input type="checkbox" checked={checkoutForm.premiumPackaging} onChange={(event) => updateCheckoutField("premiumPackaging", event.target.checked)} /> Confezione Premium: 5 €</label>
                <label>Dedica <select value={checkoutForm.dedicationType} onChange={(event) => updateCheckoutField("dedicationType", event.target.value)}><option value="nessuna">Nessuna</option><option value="cartoncino">Cartoncino: 3 €</option><option value="vinile">Vinile: 5 €</option></select></label>
                {checkoutForm.dedicationType !== "nessuna" && <label>Testo della dedica <textarea value={checkoutForm.dedication} maxLength={600} onChange={(event) => updateCheckoutField("dedication", event.target.value)} /></label>}
              </div>}
              {isBomboniera(selectedProduct) && <p>Per le bomboniere servono almeno 20 giorni lavorativi. Contattami almeno 3 mesi prima dell'evento per concordare dettagli e spedizione.</p>}
              {(selectedProduct.id === "essenza-petit" || selectedProduct.category.startsWith("Bomboniere")) && <p>Confezione Avorio o Rustica inclusa con tag, nastro di raso e tre confetti. Fiori decorativi +0,30 € al pezzo; nastro in chiffon +0,50 € al pezzo.</p>}

              {isDirectPurchase(selectedProduct) && activeCategory !== "Bomboniere 3D" && <button
                className="modal-order-link"
                type="button"
                disabled={checkoutForm.dedicationType !== "nessuna" && !checkoutForm.dedication.trim()}
                onClick={() => {
                  addToCart(selectedProduct, selectedOption.id);
                  setSelectedProduct(null);
                }}
              >
                <ShoppingCart size={20} aria-hidden="true" />
                Aggiungi al carrello
              </button>}

              {isBomboniera(selectedProduct) && <a className="modal-whatsapp-link" href={createWhatsAppLink(selectedProduct)} target="_blank" rel="noreferrer">Scrivimi su WhatsApp per le bomboniere</a>}

              <a className="modal-whatsapp-link" href={createWhatsAppLink(selectedProduct)} target="_blank" rel="noreferrer">
                <MessageCircle size={18} aria-hidden="true" />
                Domanda su WhatsApp
              </a>

              <p className="modal-detail">{selectedProduct.detail}</p>

              <dl className="modal-specs">
                <div>
                  <dt>Varianti e personalizzazioni</dt>
                  <dd>{selectedProduct.variants}</dd>
                </div>
                <div>
                  <dt>Dettagli d'ordine</dt>
                  <dd>{selectedProduct.note}</dd>
                </div>
              </dl>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
