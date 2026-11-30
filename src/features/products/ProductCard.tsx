import { Link } from 'react-router-dom';
import { ShoppingBag, Star } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/format';
import type { Product } from '@/types/models';

export function ProductCard({
  product,
  onAddToCart,
}: {
  product: Product;
  onAddToCart: (product: Product) => void;
}) {
  const outOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
      <Link
        to={`/products/${product.id}`}
        className="relative aspect-4/3 overflow-hidden bg-slate-100"
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge tone="indigo">{product.category}</Badge>
          {outOfStock && <Badge tone="rose">Out of stock</Badge>}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <Link
            to={`/products/${product.id}`}
            className="line-clamp-1 text-base font-semibold text-slate-900 hover:text-indigo-600"
          >
            {product.name}
          </Link>
        </div>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-slate-500">
          {product.description}
        </p>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium text-slate-700">{product.rating.toFixed(1)}</span>
          <span>({product.reviewCount})</span>
          <span className="ml-auto text-slate-400">
            {outOfStock ? 'Unavailable' : `${product.stock} in stock`}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-lg font-bold text-slate-900">
            {formatCurrency(product.price)}
          </span>
          <Button
            size="sm"
            disabled={outOfStock}
            onClick={() => onAddToCart(product)}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{outOfStock ? 'Sold out' : 'Add to cart'}</span>
          </Button>
        </div>
      </div>
    </article>
  );
}
