import { ShoppingBag, ShieldCheck, Tag } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

async function getStoreData(sellerId: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/seller/store/${sellerId}`, {
      next: { revalidate: 60 }, // Revalidate every minute
    });
    
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    return null;
  }
}

export default async function PublicStorePage({ params }: { params: { sellerId: string } }) {
  const data = await getStoreData(params.sellerId);

  if (!data) {
    notFound();
  }

  const products = data.products || [];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Store Header */}
      <div className="bg-gradient-to-b from-blue-900/40 to-gray-950 border-b border-gray-800 pb-12 pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center h-20 w-20 bg-blue-600 rounded-full mb-4 shadow-xl shadow-blue-900/20">
            <ShoppingBag className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-2">Welcome to the Store</h1>
          <div className="flex items-center justify-center gap-2 text-gray-400">
            <ShieldCheck className="h-5 w-5 text-green-500" />
            <span>Protected by Safe-gebeya Escrow</span>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">All Products</h2>
          <span className="bg-gray-800 text-gray-300 py-1 px-3 rounded-full text-sm font-medium">
            {products.length} Items
          </span>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-24 bg-gray-900/50 rounded-3xl border border-gray-800 border-dashed">
            <Tag className="h-12 w-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-300">No products available</h3>
            <p className="text-gray-500 mt-2">This seller hasn't added any active products yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product: any) => (
              <div key={product.id} className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-gray-700 transition-all group">
                <div className="aspect-square bg-gray-800 relative">
                  {product.image_urls && product.image_urls.length > 0 ? (
                    <img 
                      src={product.image_urls[0]} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                      <Tag className="h-12 w-12" />
                    </div>
                  )}
                  <div className="absolute top-3 right-3 bg-gray-900/80 backdrop-blur px-2 py-1 rounded-md text-xs font-mono border border-gray-700">
                    #{product.item_code}
                  </div>
                </div>
                
                <div className="p-5">
                  <div className="text-xs text-blue-400 font-medium mb-1 uppercase tracking-wider">{product.category}</div>
                  <h3 className="font-bold text-lg mb-2 truncate text-gray-100">{product.name}</h3>
                  <p className="text-2xl font-bold text-white mb-4">
                    {product.price.toLocaleString()} <span className="text-sm font-medium text-gray-400">ETB</span>
                  </p>
                  
                  <Link 
                    href={`/product/${product.id}`}
                    className="block w-full bg-blue-600 hover:bg-blue-700 text-white text-center font-medium py-2.5 rounded-xl transition-colors"
                  >
                    Buy with Escrow
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
