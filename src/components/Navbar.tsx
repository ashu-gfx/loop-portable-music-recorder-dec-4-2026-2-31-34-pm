export type InfoSectionKey = 'products' | 'company' | 'faq' | 'support';

interface NavbarProps {
  cartCount: number;
  onOpenSection: (section: InfoSectionKey) => void;
  onAddToCart: () => void;
  onScrollTop: () => void;
}

export function Navbar({
  cartCount,
  onOpenSection,
  onAddToCart,
  onScrollTop,
}: NavbarProps) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 h-14 bg-[#E3E3E6]/92 border-b border-black/10 transition-colors"
    >
      <div className="h-full w-full flex items-stretch justify-between">
        {/* Left Navigation Group */}
        <nav
          aria-label="Primary Navigation"
          className="flex items-center gap-4 md:gap-9 pl-4 md:pl-10 pr-2"
        >
          <button
            type="button"
            onClick={() => onOpenSection('products')}
            className="text-[13px] font-medium text-[#18181B] hover:text-[#EE5550] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#18181B]"
          >
            Products
          </button>
          <button
            type="button"
            onClick={() => onOpenSection('company')}
            className="hidden sm:inline-flex text-[13px] font-medium text-[#18181B] hover:text-[#EE5550] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#18181B]"
          >
            Company
          </button>
          <button
            type="button"
            onClick={() => onOpenSection('faq')}
            className="hidden sm:inline-flex text-[13px] font-medium text-[#18181B] hover:text-[#EE5550] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#18181B]"
          >
            FAQ
          </button>
        </nav>

        {/* Center Brand Wordmark */}
        <div className="flex items-center justify-center px-2">
          <button
            type="button"
            onClick={onScrollTop}
            aria-label="LOOP Home"
            className="font-display text-[17px] md:text-[18px] font-bold tracking-[0.06em] text-[#111113] uppercase whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111113]"
          >
            LOOP
          </button>
        </div>

        {/* Right Group: Support + Flush Coral Add to Cart Block */}
        <div className="flex items-stretch gap-5 md:gap-9 shrink-0">
          <button
            type="button"
            onClick={() => onOpenSection('support')}
            className="hidden sm:inline-flex items-center text-[13px] font-medium text-[#18181B] hover:text-[#EE5550] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#18181B]"
          >
            Support
          </button>
          <button
            type="button"
            onClick={onAddToCart}
            className="h-full px-5 sm:px-7 md:px-14 bg-[#EE5550] hover:bg-[#DC433E] active:bg-[#C93934] text-white text-[13px] font-medium tracking-[0.01em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white"
          >
            {cartCount > 0 ? `Add to Cart (${cartCount})` : 'Add to Cart'}
          </button>
        </div>
      </div>
    </header>
  );
}
