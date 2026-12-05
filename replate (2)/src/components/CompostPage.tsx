import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Coins,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Sprout,
  Truck,
} from 'lucide-react';
import { useReplate } from '../context/ReplateContext';
import { COMPOST_ASSETS, COMPOST_PRODUCTS } from '../data/seedData';
import { formatINR } from '../lib/currency';
import { playCoinChime, playFanfare, playPop } from '../lib/gameAudio';
import { CompostOrder, CompostProduct } from '../types/replate';
import { FoodImage } from './FoodImage';

type CompostGameStage = 'READY' | 'STEP_1_FEED' | 'STEP_2_SPIN' | 'STEP_3_FERMENT' | 'HARVESTED';

interface ComicPanel {
  num: string;
  title: string;
  tag: string;
  speech: string;
  detail: string;
  image: string;
  alt: string;
  accent: string;
}

const COMIC_PANELS: ComicPanel[] = [
  {
    num: '01',
    title: 'Midnight Rescue Van',
    tag: 'HOTELS · WEDDINGS · STORES',
    speech: 'Hey Chef! Nothing goes to the bin tonight—load up the leftover sabzi, bread, and extra milk cans!',
    detail: 'REPLATE buys surplus food & milk from shops, hotels, weddings, and functions. Whatever still stays unsold after discount hours rides to our Compost Yard.',
    image: COMPOST_ASSETS.step1Collect,
    alt: 'Comic panel showing an eco van collecting unsold food crates and milk cans from a wedding hall kitchen',
    accent: '#F5B700',
  },
  {
    num: '02',
    title: 'Chop, Mix Greens & Browns',
    tag: '50% WET + 50% DRY',
    speech: 'Mamma-mia! Wet fruit peels & milk whey need dry autumn leaves & coco-peat so the pile stays sweet!',
    detail: 'Farmer Kisan shreds unsold food scraps (nitrogen-rich Greens) and layers them with dry leaves, sawdust, and cocopeat (carbon-rich Browns).',
    image: COMPOST_ASSETS.step2ChopMix,
    alt: 'Comic panel showing Farmer Kisan mixing vegetable peels and dry leaves inside a wooden compost bin',
    accent: '#16A34A',
  },
  {
    num: '03',
    title: '60°C Worm & Microbe Party',
    tag: 'DAYS 3 TO 21 · AERATION',
    speech: 'Turn the drum, splash some mist, and let my earthworm squad cook scraps into rich dark humus!',
    detail: 'Spinning the compost tumbler adds oxygen. Beneficial microbes heat the pile to 60°C naturally, neutralizing odors while worms digest organics.',
    image: COMPOST_ASSETS.step3WormsHeat,
    alt: 'Comic cross-section showing earthworms and glowing microbe sparkles turning food waste into dark soil',
    accent: '#C9462B',
  },
  {
    num: '04',
    title: 'Sifted & Bagged Black Gold',
    tag: 'BACK TO CITY GARDENS',
    speech: 'Woohoo! Fresh Black Gold organic fertilizer ready for your balcony tulsi, tomatoes & local farms!',
    detail: 'After 21 days, dark earthy compost is sun-sifted, packed into kraft pouches, and sold affordably—closing the zero-waste food loop.',
    image: COMPOST_ASSETS.step4Harvest,
    alt: 'Pixel art farmer holding a compost bag beside lush tomato and herb plants in terracotta pots',
    accent: '#1B7A43',
  },
];

function MarioFarmerSprite({ jumping, happy }: { jumping: boolean; happy: boolean }) {
  return (
    <svg
      width="88"
      height="96"
      viewBox="0 0 88 96"
      fill="none"
      aria-label="Farmer Kisan pixel comic mascot"
      className={`transition-transform duration-200 ${
        jumping ? '-translate-y-8 scale-105' : happy ? '-translate-y-1' : 'translate-y-0'
      }`}
    >
      {/* Shadow on ground */}
      <ellipse cx="44" cy="91" rx={jumping ? 16 : 24} ry="4" fill="#112217" fillOpacity="0.25" />
      {/* Boots */}
      <rect x="24" y="76" width="16" height="12" rx="4" fill="#5C3A21" stroke="#112217" strokeWidth="2.5" />
      <rect x="48" y="76" width="16" height="12" rx="4" fill="#5C3A21" stroke="#112217" strokeWidth="2.5" />
      {/* Green Overalls */}
      <rect x="25" y="47" width="38" height="31" rx="8" fill="#1B7A43" stroke="#112217" strokeWidth="2.5" />
      {/* Yellow Shirt Sleeves */}
      <rect x="13" y="48" width="14" height="16" rx="6" fill="#F5B700" stroke="#112217" strokeWidth="2.5" />
      <rect x="61" y="48" width="14" height="16" rx="6" fill="#F5B700" stroke="#112217" strokeWidth="2.5" />
      {/* Hands */}
      <circle cx="18" cy="65" r="6" fill="#F4C79B" stroke="#112217" strokeWidth="2.5" />
      <circle cx="70" cy={jumping ? 46 : 65} r="6" fill="#F4C79B" stroke="#112217" strokeWidth="2.5" />
      {/* Overall Buttons */}
      <circle cx="33" cy="54" r="3" fill="#F5B700" stroke="#112217" strokeWidth="1.5" />
      <circle cx="55" cy="54" r="3" fill="#F5B700" stroke="#112217" strokeWidth="1.5" />
      {/* Pocket Sprout */}
      <path d="M44 69V61M44 64C41 60 38 60 37 63C40 65 42 65 44 64ZM44 63C47 59 50 59 51 62C48 64 46 64 44 63Z" stroke="#A7F3D0" strokeWidth="2" strokeLinecap="round" />
      {/* Head */}
      <circle cx="44" cy="33" r="16" fill="#F4C79B" stroke="#112217" strokeWidth="2.5" />
      {/* Eyes & Cheerful Mustache */}
      <circle cx="38" cy="31" r="2.2" fill="#112217" />
      <circle cx="50" cy="31" r="2.2" fill="#112217" />
      <path d="M35 37C38 35 41 36 44 37C47 36 50 35 53 37C52 40 48 41 44 39.5C40 41 36 40 35 37Z" fill="#2A1A10" />
      {happy && (
        <path d="M40 41.5C42 43.5 46 43.5 48 41.5" stroke="#C9462B" strokeWidth="2.2" strokeLinecap="round" />
      )}
      {/* Cap */}
      <path d="M26 26C26 15 34 10 44 10C54 10 62 15 62 26H26Z" fill="#16A34A" stroke="#112217" strokeWidth="2.5" />
      <path d="M24 26H68C70 26 70 30 65 30H24C22 30 22 26 24 26Z" fill="#C9462B" stroke="#112217" strokeWidth="2.5" />
      {/* Leaf Emblem */}
      <circle cx="44" cy="18" r="6" fill="#FFFFFF" stroke="#112217" strokeWidth="1.8" />
      <path d="M41 20C41 16.5 44 15 47 15C47 18.5 44.5 21 41 20Z" fill="#1B7A43" />
    </svg>
  );
}

export function CompostPage({ onExploreFood }: { onExploreFood: () => void }) {
  const {
    soundMuted,
    compostGameWon,
    compostPromoCode,
    compostOrders,
    claimCompostGameReward,
    placeCompostOrder,
    userProfile,
  } = useReplate();

  // Comic strip active focus
  const [activePanelIdx, setActivePanelIdx] = useState(0);

  // Interactive Mario-Farmer Compost Game state
  const [gameStage, setGameStage] = useState<CompostGameStage>('READY');
  const [fedItems, setFedItems] = useState<string[]>([]);
  const [spinCount, setSpinCount] = useState(0);
  const [wormsBoost, setWormsBoost] = useState(0);
  const [farmerJumping, setFarmerJumping] = useState(false);
  const [gameMessage, setGameMessage] = useState(
    'Press Start to help Farmer Kisan turn leftover wedding & store scraps into Black Gold compost!'
  );
  const [harvestRewardInfo, setHarvestRewardInfo] = useState<{
    pointsAdded: number;
    promoCode: string;
    firstWin: boolean;
  } | null>(null);

  // Compost Shop cart & checkout state
  const [cart, setCart] = useState<Record<string, number>>({ cmp_kitchen_5kg: 1 });
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('delivery');
  const [address, setAddress] = useState(userProfile?.neighborhood || 'Bandra West, Mumbai');
  const [usePromo, setUsePromo] = useState(true);
  const [latestOrder, setLatestOrder] = useState<CompostOrder | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);

  const triggerFarmerJump = () => {
    setFarmerJumping(true);
    setTimeout(() => setFarmerJumping(false), 260);
  };

  const startGame = () => {
    playPop(soundMuted);
    setGameStage('STEP_1_FEED');
    setFedItems([]);
    setSpinCount(0);
    setWormsBoost(0);
    setHarvestRewardInfo(null);
    setGameMessage('Step 1: Toss 3 leftover ingredients (food, extra milk curds & dry leaves) into the bin!');
    triggerFarmerJump();
  };

  const handleTossIngredient = (itemId: string, label: string) => {
    if (gameStage !== 'STEP_1_FEED' || fedItems.includes(itemId)) return;
    playCoinChime(soundMuted);
    triggerFarmerJump();
    const next = [...fedItems, itemId];
    setFedItems(next);
    if (next.length >= 3) {
      setGameStage('STEP_2_SPIN');
      setGameMessage('Awesome! Now jump & crank the compost drum 3 times to pump fresh oxygen!');
    } else {
      setGameMessage(`Added ${label}! Toss ${3 - next.length} more item${3 - next.length === 1 ? '' : 's'} into the bin.`);
    }
  };

  const handleSpinDrum = () => {
    if (gameStage !== 'STEP_2_SPIN') return;
    playCoinChime(soundMuted);
    triggerFarmerJump();
    const next = spinCount + 1;
    setSpinCount(next);
    if (next >= 3) {
      setGameStage('STEP_3_FERMENT');
      setGameMessage('Drum aerated! Now unleash Earthworms & Mist to heat the pile to 60°C!');
    } else {
      setGameMessage(`Crank ${next}/3 complete! Oxygen rising (${Math.round((next / 3) * 100)}%)!`);
    }
  };

  const handleWormBoost = () => {
    if (gameStage !== 'STEP_3_FERMENT') return;
    playCoinChime(soundMuted);
    triggerFarmerJump();
    const next = wormsBoost + 1;
    setWormsBoost(next);
    if (next >= 2) {
      playFanfare(soundMuted);
      const reward = claimCompostGameReward();
      setHarvestRewardInfo(reward);
      setGameStage('HARVESTED');
      setGameMessage(
        reward.firstWin
          ? 'BLACK GOLD HARVESTED! You won +50 Eco XP & ₹20 off Compost (BLACKGOLD20)!'
          : 'Fresh batch harvested! Farmer Kisan bagged another 10 kg of Black Gold!'
      );
    } else {
      setGameMessage('Earthworms working hard! Pile warming to 60°C—tap Mist & Boost once more!');
    }
  };

  const addToCart = (id: string) => {
    playPop(soundMuted);
    setCart((prev) => ({ ...prev, [id]: Math.min(10, (prev[id] || 0) + 1) }));
    setCartError(null);
  };

  const updateCartQty = (id: string, delta: number) => {
    playPop(soundMuted);
    setCart((prev) => {
      const nextQty = (prev[id] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: Math.min(10, nextQty) };
    });
  };

  const cartItems = COMPOST_PRODUCTS.map((product) => ({
    product,
    qty: cart[product.id] || 0,
  })).filter((it) => it.qty > 0);

  const subtotal = cartItems.reduce((acc, it) => acc + it.product.price * it.qty, 0);
  const totalScrapsDiverted = cartItems.reduce(
    (acc, it) => acc + it.product.scrapsDivertedKg * it.qty,
    0
  );
  const canApplyPromo = Boolean(compostPromoCode) && usePromo && subtotal > 0;
  const discount = canApplyPromo ? Math.min(20, subtotal) : 0;
  const grandTotal = Math.max(0, subtotal - discount);

  const handleCheckoutCompost = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      setCartError('Add at least one compost bag or vermi-tonic to order.');
      return;
    }
    if (fulfillment === 'delivery' && address.trim().length < 5) {
      setCartError('Enter a delivery street or neighborhood.');
      return;
    }
    const order = placeCompostOrder(cartItems, fulfillment, address, canApplyPromo);
    playFanfare(soundMuted);
    setLatestOrder(order);
    setCart({});
    setCartError(null);
  };

  const binFillPercent =
    gameStage === 'READY'
      ? 0
      : gameStage === 'STEP_1_FEED'
        ? Math.round((fedItems.length / 3) * 35)
        : gameStage === 'STEP_2_SPIN'
          ? 35 + Math.round((spinCount / 3) * 30)
          : gameStage === 'STEP_3_FERMENT'
            ? 65 + Math.round((wormsBoost / 2) * 35)
            : 100;

  return (
    <div className="bg-gradient-to-b from-[#D4F2FC] via-[#EAF7E4] to-[#E3F1DD] min-h-screen pb-16">
      {/* Retro Comic World Banner */}
      <section className="border-b-[3px] border-[#112217] bg-gradient-to-b from-[#BCE9FA] to-[#DBF5D2] pt-8 pb-10 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Comic Headline & Circular Loop Explainer */}
            <div className="lg:col-span-6 bg-white border-[3px] border-[#112217] shadow-[6px_6px_0_#112217] rounded-3xl p-7 sm:p-9 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-lg bg-[#F5B700] border-2 border-[#112217] text-xs font-extrabold text-[#112217] -rotate-1">
                    WORLD 1-1 · COMPOST YARD
                  </span>
                  <span className="text-xs font-extrabold text-[#1B7A43] font-mono-num">
                    0% LANDFILL GUARANTEE
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#112217] leading-[1.05] text-balance">
                  What happens to the food still left with us?
                </h1>

                <p className="text-sm sm:text-base text-[#112217]/80 leading-relaxed">
                  First, REPLATE buys extra food and milk from stores, big hotels, weddings, and functions—paying kitchens fairly and selling fresh boxes super cheap. And whatever <strong>still stays unsold</strong>? Meet <strong>Farmer Kisan</strong>—he turns every leftover peel, loaf, and milk scrap into rich organic compost we sell back to gardens!
                </p>
              </div>

              {/* 3-Step Circular Chain */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t-2 border-dashed border-[#112217]/20">
                <div className="p-3 rounded-xl bg-[#F2F7F1] border-2 border-[#112217]">
                  <p className="font-mono-num text-[11px] font-extrabold text-[#1B7A43]">STEP 1</p>
                  <p className="font-display text-sm font-extrabold text-[#112217] mt-0.5">
                    Buy Surplus & Milk
                  </p>
                  <p className="text-[11px] text-[#112217]/70 mt-0.5">
                    Pay hotels, weddings & shops a fair rescue price
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FFF6D6] border-2 border-[#112217]">
                  <p className="font-mono-num text-[11px] font-extrabold text-[#C9462B]">STEP 2</p>
                  <p className="font-display text-sm font-extrabold text-[#112217] mt-0.5">
                    Sell Fresh & Cheap
                  </p>
                  <p className="text-[11px] text-[#112217]/70 mt-0.5">
                    Neighbors grab untouched boxes at 75–85% off
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#DDF4DF] border-2 border-[#112217]">
                  <p className="font-mono-num text-[11px] font-extrabold text-[#1B7A43]">STEP 3</p>
                  <p className="font-display text-sm font-extrabold text-[#112217] mt-0.5">
                    Compost & Sell Soil
                  </p>
                  <p className="text-[11px] text-[#112217]/70 mt-0.5">
                    Unsold scraps become Black Gold fertilizer
                  </p>
                </div>
              </div>
            </div>

            {/* Right Comic Mascot Hero Art */}
            <div className="lg:col-span-6 relative rounded-3xl overflow-hidden border-[3px] border-[#112217] shadow-[6px_6px_0_#112217] min-h-[320px]">
              <FoodImage
                src={COMPOST_ASSETS.farmerHero}
                alt="Farmer Kisan smiling beside his wooden compost tumbler and vegetable baskets"
                className="w-full h-full object-cover lg:h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#112217]/90 via-transparent to-transparent" />
              <div className="absolute top-4 left-4 bg-white border-2 border-[#112217] rounded-2xl px-4 py-2.5 shadow-[3px_3px_0_#112217] max-w-xs">
                <p className="text-xs font-extrabold text-[#112217]">
                  &ldquo;Nothing goes to waste on my farm! Let’s turn leftovers into Black Gold!&rdquo;
                </p>
              </div>
              <div className="absolute bottom-4 inset-x-4 flex flex-wrap items-center justify-between gap-3 text-white">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#F5B700] text-[#112217] border-2 border-[#112217] text-[11px] font-extrabold">
                    COMPOST HERO
                  </span>
                  <p className="font-display text-xl font-extrabold mt-1">
                    Farmer Kisan’s Zero-Waste Yard
                  </p>
                </div>
                <a
                  href="#compost-game"
                  onClick={() => playPop(soundMuted)}
                  className="px-4 py-2.5 rounded-xl bg-[#16A34A] text-white text-xs font-extrabold border-2 border-[#112217] shadow-[3px_3px_0_#F5B700] hover:-translate-y-0.5 transition-all whitespace-nowrap"
                >
                  Play Compost Game ↓
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 pt-12">
        {/* SECTION 2: 4-PANEL COMIC BOOK STORYBOOK */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-lg bg-[#1B7A43] text-white border-2 border-[#112217] text-xs font-extrabold -rotate-1 mb-2">
                COMIC ISSUE #01
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#112217]">
                Farmer Kisan’s 4-Step Compost Comic
              </h2>
              <p className="text-sm font-medium text-[#112217]/75 mt-1">
                Tap any comic panel to read Farmer Kisan’s step-by-step recipe from leftover food to garden soil.
              </p>
            </div>
            <button
              type="button"
              onClick={onExploreFood}
              className="px-4 py-2 rounded-xl bg-white text-xs font-extrabold text-[#112217] game-btn flex items-center gap-1.5 cursor-pointer"
            >
              <span>Shop Fresh Food Deals First</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {COMIC_PANELS.map((panel, idx) => {
              const selected = activePanelIdx === idx;
              return (
                <button
                  key={panel.num}
                  type="button"
                  onClick={() => {
                    playPop(soundMuted);
                    setActivePanelIdx(idx);
                  }}
                  className={`text-left bg-white rounded-3xl overflow-hidden border-[3px] border-[#112217] transition-all flex flex-col justify-between cursor-pointer ${
                    selected
                      ? 'shadow-[7px_7px_0_#1B7A43] -translate-y-1'
                      : 'shadow-[4px_4px_0_#112217] hover:-translate-y-0.5'
                  }`}
                >
                  <div>
                    <div className="relative aspect-[4/3] border-b-[3px] border-[#112217] overflow-hidden bg-[#EAF7E4]">
                      <FoodImage
                        src={panel.image}
                        alt={panel.alt}
                        className="w-full h-full object-cover"
                      />
                      <span
                        className="absolute top-3 left-3 px-2.5 py-1 rounded-lg border-2 border-[#112217] font-mono-num text-xs font-extrabold text-[#112217]"
                        style={{ backgroundColor: panel.accent, color: panel.accent === '#F5B700' ? '#112217' : '#FFFFFF' }}
                      >
                        STEP {panel.num}
                      </span>
                    </div>

                    <div className="p-4 space-y-2.5">
                      <p className="text-[11px] font-mono-num font-extrabold text-[#1B7A43]">
                        {panel.tag}
                      </p>
                      <h3 className="font-display text-lg font-extrabold text-[#112217]">
                        {panel.title}
                      </h3>

                      {/* Speech Bubble */}
                      <div className="p-3 rounded-2xl bg-[#F2F7F1] border-2 border-[#112217] text-xs font-bold text-[#112217] relative">
                        &ldquo;{panel.speech}&rdquo;
                      </div>

                      <p className="text-xs text-[#112217]/75 leading-relaxed">
                        {panel.detail}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: INTERACTIVE MARIO-STYLE COMPOST MAKER MINI-GAME */}
        <section id="compost-game" className="scroll-mt-20">
          <div className="rounded-3xl border-[3px] border-[#112217] shadow-[8px_8px_0_#112217] overflow-hidden bg-gradient-to-b from-[#9EDEFB] via-[#CFEFFB] to-[#D9F4D1]">
            {/* Game Arcade HUD Top Bar */}
            <div className="bg-[#112217] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b-[3px] border-[#112217]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-2.5 py-1 rounded-lg bg-[#F5B700] text-[#112217] font-mono-num text-xs font-extrabold">
                  WORLD 1-4
                </span>
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                    Farmer Kisan’s Compost Maker
                  </h2>
                  <p className="text-xs text-white/75">
                    Play all 4 steps to make Black Gold & unlock ₹20 off compost + 50 XP!
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 font-mono-num text-xs font-bold">
                <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/20">
                  COMPOST METER: <span className="text-[#F5B700]">{binFillPercent}%</span>
                </div>
                {compostGameWon && (
                  <div className="px-3 py-1.5 rounded-xl bg-[#16A34A] text-white flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5" />
                    <span>{compostPromoCode ? `CODE: ${compostPromoCode}` : 'BADGE EARNED'}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Game World Arena */}
            <div className="p-6 sm:p-8 space-y-6">
              {/* Sky clouds & interactive stage */}
              <div className="relative rounded-2xl border-[3px] border-[#112217] bg-gradient-to-b from-[#B4E7FE] to-[#DCF5D8] pt-8 px-4 sm:px-8 pb-0 overflow-hidden">
                {/* Decorative pixel-style clouds */}
                <div className="flex justify-between px-4 opacity-85 pointer-events-none">
                  <div className="w-20 h-7 bg-white border-2 border-[#112217] rounded-full" />
                  <div className="w-28 h-8 bg-white border-2 border-[#112217] rounded-full hidden sm:block" />
                  <div className="w-16 h-6 bg-white border-2 border-[#112217] rounded-full" />
                </div>

                {/* Main Arena Floor Row: Mario Farmer + Compost Tumbler + Harvest Crate */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end pt-6 pb-4">
                  {/* Mario-style Farmer Sprite */}
                  <div className="md:col-span-4 flex flex-col items-center">
                    <div className="mb-2 px-3 py-1.5 rounded-xl bg-white border-2 border-[#112217] text-xs font-bold text-[#112217] text-center shadow-[2px_2px_0_#112217] max-w-[230px]">
                      {gameStage === 'READY' && 'Tap Start to jump in!'}
                      {gameStage === 'STEP_1_FEED' && 'Toss scraps & dry leaves!'}
                      {gameStage === 'STEP_2_SPIN' && 'Jump & spin that tumbler!'}
                      {gameStage === 'STEP_3_FERMENT' && 'Wake up the earthworms!'}
                      {gameStage === 'HARVESTED' && 'Wahoo! Black Gold ready!'}
                    </div>
                    <MarioFarmerSprite jumping={farmerJumping} happy={gameStage === 'HARVESTED'} />
                  </div>

                  {/* Central Interactive Compost Tumbler */}
                  <div className="md:col-span-4 flex flex-col items-center space-y-3">
                    <div
                      className={`w-full max-w-[240px] rounded-2xl border-[3px] border-[#112217] p-4 text-center shadow-[4px_4px_0_#112217] transition-transform duration-200 ${
                        spinCount > 0 && gameStage === 'STEP_2_SPIN' ? 'rotate-2' : ''
                      } ${
                        gameStage === 'HARVESTED'
                          ? 'bg-[#3F2A1D] text-white'
                          : 'bg-[#C97B3A] text-white'
                      }`}
                    >
                      <p className="font-mono-num text-[11px] font-extrabold uppercase tracking-wider text-[#FFF6D6]">
                        {gameStage === 'READY' && 'EMPTY TUMBLER'}
                        {gameStage === 'STEP_1_FEED' && `SCRAPS: ${fedItems.length}/3`}
                        {gameStage === 'STEP_2_SPIN' && `OXYGEN SPINS: ${spinCount}/3`}
                        {gameStage === 'STEP_3_FERMENT' && `HEAT 60°C: ${wormsBoost}/2`}
                        {gameStage === 'HARVESTED' && '100% BLACK GOLD!'}
                      </p>

                      {/* Visual Fill Bar */}
                      <div className="mt-2 h-5 rounded-lg bg-[#112217]/55 border-2 border-[#112217] overflow-hidden p-0.5">
                        <div
                          className="h-full rounded-sm transition-all duration-300"
                          style={{
                            width: `${binFillPercent}%`,
                            backgroundColor:
                              gameStage === 'HARVESTED'
                                ? '#F5B700'
                                : gameStage === 'STEP_3_FERMENT'
                                  ? '#EA580C'
                                  : '#22C55E',
                          }}
                        />
                      </div>

                      <p className="text-xs font-bold mt-2 text-white">
                        {gameStage === 'HARVESTED'
                          ? 'Rich Dark Organic Humus'
                          : gameStage === 'STEP_3_FERMENT'
                            ? 'Microbes & Worms Active'
                            : 'Rotating Wood Drum'}
                      </p>
                    </div>
                  </div>

                  {/* Harvest Output Crate */}
                  <div className="md:col-span-4 flex flex-col items-center">
                    <div
                      className={`px-5 py-4 rounded-2xl border-[3px] border-[#112217] text-center shadow-[4px_4px_0_#112217] transition-all ${
                        gameStage === 'HARVESTED'
                          ? 'bg-[#F5B700] text-[#112217] scale-105'
                          : 'bg-white/80 text-[#112217]/70'
                      }`}
                    >
                      <Sprout className="w-8 h-8 mx-auto text-[#1B7A43]" />
                      <p className="font-display text-sm font-extrabold mt-1">
                        {gameStage === 'HARVESTED' ? '10 kg Bagged!' : 'Harvest Crate'}
                      </p>
                      <p className="font-mono-num text-[11px] font-bold">
                        {gameStage === 'HARVESTED' ? 'PROMO: BLACKGOLD20' : 'Waiting for batch'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Mario-style Grass + Brick Soil Ground Strip */}
                <div className="-mx-4 sm:-mx-8">
                  <div className="h-4 bg-[#16A34A] border-t-[3px] border-[#112217]" />
                  <div
                    className="h-7 bg-[#8B5A2B] border-t-2 border-[#112217]"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(90deg, rgba(17,34,23,0.22) 0px, rgba(17,34,23,0.22) 2px, transparent 2px, transparent 36px)',
                    }}
                  />
                </div>
              </div>

              {/* Action Controls Below Stage */}
              <div className="bg-white rounded-2xl border-[3px] border-[#112217] p-5 shadow-[4px_4px_0_#112217] space-y-4">
                <p className="text-sm font-bold text-[#112217]">{gameMessage}</p>

                {gameStage === 'READY' && (
                  <button
                    type="button"
                    onClick={startGame}
                    className="px-6 py-3 rounded-xl bg-[#1B7A43] text-white text-sm font-extrabold game-btn cursor-pointer"
                  >
                    Start Making Compost!
                  </button>
                )}

                {gameStage === 'STEP_1_FEED' && (
                  <div className="flex flex-wrap gap-3">
                    {[
                      { id: 'veggies', label: 'Wedding Sabzi & Peels (Green)' },
                      { id: 'milk', label: 'Unsold Milk Curds & Bread (Green)' },
                      { id: 'leaves', label: 'Dry Autumn Leaves & Coir (Brown)' },
                    ].map((ing) => {
                      const done = fedItems.includes(ing.id);
                      return (
                        <button
                          key={ing.id}
                          type="button"
                          disabled={done}
                          onClick={() => handleTossIngredient(ing.id, ing.label)}
                          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold game-btn cursor-pointer ${
                            done
                              ? 'bg-[#E1EFE0] text-[#1B7A43] opacity-70 cursor-default'
                              : 'bg-[#F5B700] text-[#112217] hover:bg-[#FFD23F]'
                          }`}
                        >
                          {done ? `✓ ${ing.label}` : `+ Toss ${ing.label}`}
                        </button>
                      );
                    })}
                  </div>
                )}

                {gameStage === 'STEP_2_SPIN' && (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleSpinDrum}
                      className="px-6 py-3 rounded-xl bg-[#1B7A43] text-white text-sm font-extrabold game-btn cursor-pointer"
                    >
                      Jump & Crank Drum! ({spinCount}/3)
                    </button>
                  </div>
                )}

                {gameStage === 'STEP_3_FERMENT' && (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleWormBoost}
                      className="px-6 py-3 rounded-xl bg-[#C9462B] text-white text-sm font-extrabold game-btn cursor-pointer"
                    >
                      Unleash Earthworms & Mist! ({wormsBoost}/2)
                    </button>
                  </div>
                )}

                {gameStage === 'HARVESTED' && (
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#1B7A43]">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>
                        {harvestRewardInfo?.firstWin
                          ? `Reward Unlocked: +${harvestRewardInfo.pointsAdded} XP & Code ${harvestRewardInfo.promoCode} (₹20 Off Compost!)`
                          : 'Batch complete! Scroll down to apply your promo in the Compost Shop.'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={startGame}
                      className="px-4 py-2 rounded-xl bg-[#F2F7F1] text-[#112217] text-xs font-extrabold game-btn flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Play Again</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: BLACK GOLD COMPOST STOREFRONT */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-lg bg-[#F5B700] border-2 border-[#112217] text-xs font-extrabold text-[#112217] -rotate-1 mb-2">
                CIRCULAR FARM SHOP
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#112217]">
                Buy Black Gold Organic Compost
              </h2>
              <p className="text-sm font-medium text-[#112217]/75 mt-1">
                Every pouch you buy funds food rescues from weddings, hotels & grocery stores—zero waste, rich plants!
              </p>
            </div>
            {compostPromoCode && (
              <div className="px-3.5 py-2 rounded-xl bg-[#DDF4DF] border-2 border-[#112217] text-xs font-extrabold text-[#1B7A43] font-mono-num">
                ACTIVE CODE: {compostPromoCode} (-₹20)
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* 4 Product Cards */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {COMPOST_PRODUCTS.map((item) => {
                const qty = cart[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className="bg-white border-[3px] border-[#112217] shadow-[5px_5px_0_#112217] rounded-3xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[4/3] bg-[#F2F7F1] border-b-[3px] border-[#112217]">
                        <FoodImage
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#F5B700] border-2 border-[#112217] text-[11px] font-extrabold text-[#112217]">
                          {item.badge}
                        </span>
                        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-[#1B7A43] border-2 border-[#112217] font-mono-num text-[11px] font-extrabold text-white">
                          Made from {item.scrapsDivertedKg} kg scraps
                        </span>
                      </div>

                      <div className="p-5 space-y-2">
                        <p className="font-mono-num text-xs font-extrabold text-[#1B7A43]">
                          {item.weightLabel}
                        </p>
                        <h3 className="font-display text-xl font-extrabold text-[#112217]">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#112217]/75 leading-relaxed">
                          {item.description}
                        </p>
                        <p className="text-[11px] font-semibold text-[#112217]/65 pt-1">
                          Ideal for: {item.idealFor}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-4 border-t-2 border-dashed border-[#112217]/15 flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2 font-mono-num">
                        <span className="text-xl font-extrabold text-[#1B7A43]">
                          {formatINR(item.price)}
                        </span>
                        <span className="text-xs text-[#112217]/45 line-through">
                          {formatINR(item.originalPrice)}
                        </span>
                      </div>

                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => addToCart(item.id)}
                          className="px-4 py-2 rounded-xl bg-[#1B7A43] text-white text-xs font-extrabold game-btn cursor-pointer"
                        >
                          Add to Bag
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 bg-[#F2F7F1] border-2 border-[#112217] rounded-xl px-2 py-1">
                          <button
                            type="button"
                            aria-label={`Remove one ${item.name}`}
                            onClick={() => updateCartQty(item.id, -1)}
                            className="p-1 text-[#112217] hover:text-[#C9462B] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-mono-num text-xs font-extrabold min-w-[18px] text-center">
                            {qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Add one more ${item.name}`}
                            onClick={() => updateCartQty(item.id, 1)}
                            className="p-1 text-[#112217] hover:text-[#1B7A43] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Compost Cart & Order Summary */}
            <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              <div className="bg-white border-[3px] border-[#112217] shadow-[6px_6px_0_#112217] rounded-3xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b-2 border-dashed border-[#112217]/15 pb-3">
                  <h3 className="font-display text-xl font-extrabold text-[#112217] flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-[#1B7A43]" />
                    <span>Your Compost Bag</span>
                  </h3>
                  <span className="font-mono-num text-xs font-extrabold text-[#1B7A43]">
                    {cartItems.reduce((a, b) => a + b.qty, 0)} items
                  </span>
                </div>

                {cartItems.length === 0 ? (
                  <p className="text-xs text-[#112217]/70 py-4 text-center">
                    Pick a pouch of Farmer Kisan’s Black Gold on the left to support zero-waste kitchens!
                  </p>
                ) : (
                  <form onSubmit={handleCheckoutCompost} className="space-y-4">
                    <div className="space-y-2.5">
                      {cartItems.map(({ product, qty }) => (
                        <div
                          key={product.id}
                          className="flex items-center justify-between gap-2 text-xs font-medium"
                        >
                          <span className="text-[#112217] font-bold truncate">
                            {qty} × {product.name}
                          </span>
                          <span className="font-mono-num font-extrabold text-[#112217] shrink-0">
                            {formatINR(product.price * qty)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {compostPromoCode && (
                      <label className="flex items-center justify-between p-3 rounded-xl bg-[#DDF4DF] border-2 border-[#112217] text-xs font-bold cursor-pointer">
                        <span className="flex items-center gap-1.5 text-[#112217]">
                          <Sparkles className="w-4 h-4 text-[#1B7A43]" />
                          <span>Apply {compostPromoCode} (-₹20)</span>
                        </span>
                        <input
                          type="checkbox"
                          checked={usePromo}
                          onChange={(e) => setUsePromo(e.target.checked)}
                          className="accent-[#1B7A43]"
                        />
                      </label>
                    )}

                    {/* Fulfillment Mode */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setFulfillment('delivery')}
                        className={`py-2 px-3 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
                          fulfillment === 'delivery'
                            ? 'bg-[#1B7A43] border-[#112217] text-white'
                            : 'bg-[#F2F7F1] border-[#112217]/25 text-[#112217]'
                        }`}
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Delivery</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFulfillment('pickup')}
                        className={`py-2 px-3 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
                          fulfillment === 'pickup'
                            ? 'bg-[#1B7A43] border-[#112217] text-white'
                            : 'bg-[#F2F7F1] border-[#112217]/25 text-[#112217]'
                        }`}
                      >
                        <Package className="w-3.5 h-3.5" />
                        <span>Yard Pickup</span>
                      </button>
                    </div>

                    {fulfillment === 'delivery' && (
                      <div>
                        <label className="text-xs font-bold text-[#112217]/75 block mb-1">
                          Garden / Home Address
                        </label>
                        <input
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="e.g. 14 Pali Hill, Bandra West"
                          className="w-full px-3 py-2 rounded-xl bg-[#F2F7F1] border-2 border-[#112217] text-xs font-medium"
                        />
                      </div>
                    )}

                    <div className="pt-3 border-t-2 border-dashed border-[#112217]/15 space-y-1 text-xs">
                      <div className="flex justify-between text-[#112217]/70">
                        <span>Food Scraps Diverted</span>
                        <span className="font-mono-num font-bold text-[#1B7A43]">
                          {totalScrapsDiverted} kg
                        </span>
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between text-[#1B7A43] font-bold">
                          <span>Game Promo ({compostPromoCode})</span>
                          <span className="font-mono-num">-{formatINR(discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-base font-extrabold text-[#112217] pt-1">
                        <span>Total</span>
                        <span className="font-mono-num">{formatINR(grandTotal)}</span>
                      </div>
                    </div>

                    {cartError && (
                      <p className="text-xs font-bold text-[#C9462B]">{cartError}</p>
                    )}

                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#F5B700] text-[#112217] text-sm font-extrabold game-btn cursor-pointer"
                    >
                      Order Black Gold (+30 XP)
                    </button>
                  </form>
                )}

                {latestOrder && (
                  <div className="p-4 rounded-2xl bg-[#DDF4DF] border-2 border-[#112217] space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-extrabold text-[#1B7A43]">
                      <span>ORDER CONFIRMED!</span>
                      <span className="font-mono-num">{latestOrder.orderCode}</span>
                    </div>
                    <p className="text-xs font-bold text-[#112217]">
                      Farmer Kisan is packing your compost ({latestOrder.scrapsDivertedKg} kg food waste diverted) + 30 Eco XP added!
                    </p>
                  </div>
                )}
              </div>

              {compostOrders.length > 0 && (
                <div className="bg-white border-[3px] border-[#112217] rounded-3xl p-5 space-y-3 shadow-[4px_4px_0_#112217]">
                  <h4 className="font-display text-sm font-extrabold text-[#112217]">
                    Recent Compost Orders
                  </h4>
                  <div className="space-y-2">
                    {compostOrders.slice(0, 3).map((ord) => (
                      <div
                        key={ord.id}
                        className="p-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-mono-num font-extrabold text-[#1B7A43]">{ord.orderCode}</p>
                          <p className="text-[#112217]/75 truncate max-w-[165px]">
                            {ord.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                          </p>
                        </div>
                        <span className="font-mono-num font-extrabold text-[#112217]">
                          {formatINR(ord.total)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
