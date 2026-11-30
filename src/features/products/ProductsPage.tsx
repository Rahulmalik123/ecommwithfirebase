import { useCallback, useEffect, useMemo, useState } from 'react';
import type { QueryDocumentSnapshot } from 'firebase/firestore';
import { PackageSearch, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { useCart } from '@/features/cart/CartContext';
import type { Product } from '@/types/models';
import { ProductCard } from './ProductCard';
import { ProductFilters, type SortOption } from './ProductFilters';
import { fetchProductsPage, PRODUCTS_PAGE_SIZE } from './productService';

const DEFAULT_CATEGORIES = ['All', 'Audio', 'Accessories', 'Wearables', 'Bags', 'Workspace'];

export function ProductsPage() {
  const { addItem } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');

  const loadFirstPage = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchProductsPage({
        pageSize: PRODUCTS_PAGE_SIZE,
        category: selectedCategory,
        sortBy,
      });
      setProducts(result.items);
      setLastDoc(result.lastDoc);
      setHasMore(result.hasMore);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load products from Firestore.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, sortBy]);

  useEffect(() => {
    void loadFirstPage();
  }, [loadFirstPage]);

  async function handleLoadMore() {
    if (!hasMore || !lastDoc || loadingMore) return;
    setLoadingMore(true);
    try {
      const result = await fetchProductsPage({
        pageSize: PRODUCTS_PAGE_SIZE,
        cursor: lastDoc,
        category: selectedCategory,
        sortBy,
      });
      setProducts((prev) => [...prev, ...result.items]);
      setLastDoc(result.lastDoc);
      setHasMore(result.hasMore);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load more products.';
      setError(message);
    } finally {
      setLoadingMore(false);
    }
  }

  const categories = useMemo(() => {
    const discovered = products.map((p) => p.category);
    const merged = Array.from(new Set([...DEFAULT_CATEGORIES.slice(1), ...discovered])).sort();
    return ['All', ...merged];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 px-6 py-10 text-white shadow-lg sm:px-10">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-xs">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Powered by Firebase Auth, Cloud Firestore &amp; Cloud Functions</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Curated tech &amp; workspace essentials
          </h1>
          <p className="mt-2 text-sm text-indigo-100 sm:text-base">
            Sign in with Google to sync your cart in real time across devices and place
            server-verified orders.
          </p>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <ProductFilters
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {loading ? (
        <Spinner label="Loading products from Firestore..." />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="h-6 w-6" />}
          title={products.length === 0 ? 'No products in Firestore yet' : 'No matching products'}
          description={
            products.length === 0
              ? 'Add active product documents to the Firestore "products" collection to display them here.'
              : 'Try clearing your search query or selecting a different category.'
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={(item) => void addItem(item, 1)}
              />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                size="lg"
                onClick={() => void handleLoadMore()}
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading more...' : 'Load More Products'}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
