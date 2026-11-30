import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Star } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useCart } from '@/features/cart/CartContext';
import { formatCurrency } from '@/lib/format';
import type { Product } from '@/types/models';
import { getProductById } from './productService';

export function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;
    if (!productId) return;

    getProductById(productId)
      .then((item) => {
        if (active) {
          setProduct(item);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  if (loading) return <Spinner label="Loading product details..." />;

  if (!product) {
    return (
      <div className="space-y-4 py-12 text-center">
        <h2 className="text-xl font-semibold text-slate-900">Product not found</h2>
        <Link to="/" className="text-sm font-medium text-indigo-600 hover:underline">
          Back to catalog
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to products</span>
      </Link>

      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:grid-cols-2 lg:p-8">
        <div className="aspect-4/3 overflow-hidden rounded-2xl bg-slate-100">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge tone="indigo">{product.category}</Badge>
              {outOfStock ? (
                <Badge tone="rose">Out of stock</Badge>
              ) : (
                <Badge tone="emerald">{product.stock} available</Badge>
              )}
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-slate-800">
                {product.rating.toFixed(1)}
              </span>
              <span>({product.reviewCount} reviews)</span>
            </div>

            <p className="text-3xl font-bold text-slate-900">
              {formatCurrency(product.price)}
            </p>

            <p className="leading-relaxed text-slate-600">{product.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-6">
            <div className="flex items-center rounded-lg border border-slate-300">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-2 text-slate-600 hover:bg-slate-100"
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span className="min-w-10 text-center text-sm font-medium">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                }
                className="px-3 py-2 text-slate-600 hover:bg-slate-100"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <Button
              size="lg"
              disabled={outOfStock}
              onClick={() => void addItem(product, quantity)}
              className="flex-1"
            >
              <ShoppingBag className="h-5 w-5" />
              <span>{outOfStock ? 'Out of stock' : 'Add to cart'}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
